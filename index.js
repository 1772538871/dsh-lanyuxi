/**
 * 蓝余汐 · QQ 通道（M1）
 *
 * 设计原则：零配置。所有连接参数（WS 端口 / accessToken / QQ 号）都从 NapCat 自己的
 * 配置里读，不再让主人填一遍。她在 DSH 里只有一个会话，所有聊天都汇进这一个大脑。
 */

import { readFileSync, existsSync, mkdirSync, writeFileSync, statSync, unlinkSync, rmdirSync, rmSync, renameSync } from "node:fs"
import { join, basename, dirname, relative } from "node:path"
import { homedir } from "node:os"
import { readdirSync, copyFileSync, appendFileSync } from "node:fs"
import { randomUUID, createHash } from "node:crypto"
import { spawn, spawnSync } from "node:child_process"
import { createConnection } from "node:net"
import { logEvent, messageSummary, readGrowth, saveMemory, savePersonalitySample, recall } from "./memory-log.js"
import { createRequire } from "node:module"

// —— 二维码（vendored：qr-vendor/QRCode，MIT，Kazuhiko Arase）——
// 插件本体零依赖，这里是我们自己仓库里的一份拷贝，不经过 npm。
const requireCjs = createRequire(import.meta.url)
let QR_LIB = null
function qrSvg(text, scale = 6, quiet = 4) {
  if (!QR_LIB) {
    QR_LIB = {
      QRCode: requireCjs("./qr-vendor/QRCode/index.cjs"),
      EC: requireCjs("./qr-vendor/QRCode/QRErrorCorrectLevel.cjs"),
    }
  }
  const qr = new QR_LIB.QRCode(-1, QR_LIB.EC.M)
  qr.addData(String(text))
  qr.make()
  const n = qr.getModuleCount()
  const size = (n + quiet * 2) * scale
  const rects = []
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (!qr.isDark(r, c)) continue
      rects.push('<rect x="' + ((c + quiet) * scale) + '" y="' + ((r + quiet) * scale) + '" width="' + scale + '" height="' + scale + '"/>')
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges">' +
    '<rect width="' + size + '" height="' + size + '" fill="#fff"/><g fill="#000">' + rects.join("") + "</g></svg>"
}

export const name = "lanyuxi"
export const inject = ["tools"]

const DEFAULTS = {
  napcatDir: "E:\\NapCat",
  ownerQq: "",
  allowGroups: [],
  freeGroups: [],
  sessionCwd: "",
  cooldownMs: 300000,
  privateCooldownMs: 5000,
  groupOutboundPerDay: 10,
  gptSovitsDir: "E:\\GPT-SoVITS",
  gptSovitsApi: "http://127.0.0.1:9880",
  gptSovitsPort: 9880,
  voiceEnabled: true,
  voiceEngine: "auto",
  voiceRealtime: false,
  pythonPath: "python",
  edgeTtsVoice: "zh-CN-XiaoxiaoNeural",
  sapiVoice: "Microsoft Huihui Desktop",
  rolloverPercent: 50,
  contextWindowTokens: 1048576,
  charsPerToken: 1,
  maxOutboundPerDay: 20,

  napcatPanel: "http://127.0.0.1:6100",
}

/** 从 NapCat 自己的配置里读出 WS 地址与 token —— 主人不用再填一次。 */
function readNapcatEndpoint(napcatDir) {
  const candidates = [
    join(napcatDir, "napcat", "config", "onebot11.json"),
    join(napcatDir, "config", "onebot11.json"),
  ]
  for (const file of candidates) {
    if (!existsSync(file)) continue
    try {
      const cfg = JSON.parse(readFileSync(file, "utf8"))
      const servers = cfg?.network?.websocketServers ?? []
      const server = servers.find((s) => s.name === "dsh") ?? servers.find((s) => s.enable)
      if (!server) continue
      return { host: server.host ?? "127.0.0.1", port: server.port ?? 3001, token: server.token ?? "" }
    } catch {}
  }
  return undefined
}

/** 她今天说了几句、每个聊天上次说话是什么时候 —— 冷却与上限都靠它。 */
class Quota {
  constructor(config, logger) {
    this.config = config
    this.logger = logger
    this.lastByChat = new Map()
    this.day = this.today()
    this.count = 0
  }
  today() {
    const d = new Date()
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
  }
  roll() {
    const now = this.today()
    if (now !== this.day) { this.day = now; this.count = 0 }
  }
  /** 私聊主人只做很短的防抖，群里才用完整冷却。 */
  waitMs(chatKey) {
    const cooldown = chatKey.startsWith("private:")
      ? (this.config.privateCooldownMs ?? 5000)
      : this.config.cooldownMs
    const last = this.lastByChat.get(chatKey) ?? 0
    return Math.max(0, cooldown - (Date.now() - last))
  }
  /** 返回 undefined 表示可以发，返回字符串表示为什么不行。 */
  check(chatKey) {
    this.roll()
    if (this.count >= this.config.maxOutboundPerDay) return `今天已经说了 ${this.count} 句，到上限了`
    const wait = this.waitMs(chatKey)
    if (wait > 0) return `刚在 ${chatKey} 说过话，还要等 ${Math.ceil(wait / 1000)} 秒`
    return undefined
  }
  mark(chatKey) {
    this.lastByChat.set(chatKey, Date.now())
    this.count += 1
  }
}

export function apply(ctx, rawConfig) {
  const config = { ...DEFAULTS, ...(rawConfig ?? {}) }
  config.allowGroups = (config.allowGroups ?? []).map(String)
  config.freeGroups = (config.freeGroups ?? []).map(String)
  config.ownerQq = String(config.ownerQq ?? "")

  const logger = ctx.logger ?? console
  const quota = new Quota(config, logger)
  const seen = new Set()
  const seenOrder = []

  let socket
  let reconnectTimer
  let closed = false
  let backoff = 1000
  let selfId = ""
  let selfNickname = ""
  let connected = false
  let verified = false
  const diag = { events: 0, messages: 0, droppedSelf: 0, droppedGroup: 0, droppedPrivate: 0, droppedEmpty: 0, duplicates: 0, delivered: 0, deliverErrors: 0, lastError: "", memoryError: "", systemSection: "", systemSectionAt: 0, recent: [] }
  let verifyDetail = ""
  let pending = new Map()
  let echoSeq = 1
  let lastChat
  /** 还在等她回话的聊天（每次投递进一条，成功回复后清掉）——用来替掉 lastChat 的隐式寻址。 */
  const pendingChats = []
  let sessionId

  const statePath = join(config.sessionCwd || process.cwd(), ".lanyuxi-qq.json")
  try {
    if (existsSync(statePath)) {
      const saved = JSON.parse(readFileSync(statePath, "utf8"))
      sessionId = saved.sessionId
    }
  } catch {}

  function remember(id) {
    if (id === undefined || id === null) return false
    const key = String(id)
    if (seen.has(key)) return true
    seen.add(key)
    seenOrder.push(key)
    if (seenOrder.length > 2048) {
      const oldest = seenOrder.shift()
      if (oldest !== undefined) seen.delete(oldest)
    }
    return false
  }

  /** 调 OneBot action，按 echo 对回包，超时就报错。 */
  function request(action, params, timeoutMs = 15000) {
    if (!socket || socket.readyState !== 1) return Promise.reject(new Error("QQ 连接还没就绪"))
    const echo = String(echoSeq++)
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(echo); reject(new Error(action + " 超时")) }, timeoutMs)
      pending.set(echo, {
        resolve: (value) => { clearTimeout(timer); resolve(value) },
        reject: (error) => { clearTimeout(timer); reject(error) },
      })
      socket.send(JSON.stringify({ action, params, echo }))
    })
  }

  function chatKeyOf(messageType, groupId, userId) {
    return messageType === "group" ? `group:${groupId}` : `private:${userId}`
  }

  /** 检索到的记忆拼成一段提示：最多 5 条、总长 300 字以内，塞不下的整条丢掉（不砍半条） */
  function recallBlock(hits) {
    const head = "（你记得这些事，可以用，但没被问就别硬提："
    const items = []
    let used = head.length + 2
    for (const hit of Array.isArray(hits) ? hits : []) {
      if (items.length >= 5) break
      const content = String(hit?.content ?? "").replace(/\s+/g, " ").trim()
      if (!content) continue
      const at = String(hit?.at ?? "")
      const day = at.length >= 10 ? at.slice(5, 10).replace("-", "月") + "日" : ""
      const line = "- " + content + "（" + String(hit?.type ?? "") + (day ? "·" + day : "") + "）"
      if (used + line.length + 1 > 300) continue
      used += line.length + 1
      items.push(line)
    }
    return items.length ? head + "\n" + items.join("\n") + "\n）" : ""
  }

  async function handleEvent(event) {
    if (event.post_type !== "message") return
    if (event.user_id !== undefined && String(event.user_id) === selfId) { diag.droppedSelf += 1; return }

    diag.messages += 1
    const messageType = event.message_type
    const groupId = event.group_id === undefined ? "" : String(event.group_id)
    const userId = String(event.user_id ?? "")
    const segments = Array.isArray(event.message) ? event.message : []
    const atMe = segments.some((s) => s?.type === "at" && String(s?.data?.qq) === selfId)
    if (messageType === "group") diag.groupSeen = (diag.groupSeen || 0) + 1
    if (atMe) diag.atSeen = (diag.atSeen || 0) + 1
    diag.lastMsg = {
      at: Date.now(),
      type: messageType,
      gid: groupId,
      uid: userId,
      atMe,
      selfId,
      segTypes: segments.map((s) => s?.type).join(","),
      raw: String(event.raw_message || "").slice(0, 80),
    }
    let text = segments.filter((s) => s?.type === "text").map((s) => s?.data?.text ?? "").join("").trim()
    if (!text && typeof event.raw_message === "string") text = event.raw_message.replace(/\[CQ:[^\]]*\]/g, "").trim()
    const hasImageSeg = segments.some((s) => s?.type === "image")
    // 注意：纯图片/纯表情消息没有文字，不能在这里丢掉——下面还有"存图 + 告诉她路径"的流程
    if (!text && !hasImageSeg) { diag.droppedEmpty += 1; return }

    if (messageType === "group") {
      if (!config.allowGroups.includes(groupId)) { diag.droppedGroup += 1; return }
    } else if (messageType === "private") {
      if (config.ownerQq && userId !== config.ownerQq) { diag.droppedPrivate += 1; return }
      // 不依赖面板的登录入口：主人在 QQ 里发「B站登录」，把链接发给他，并后台盯着结果
      if (/^(b站|bilibili)?登录$/i.test(text.trim()) || /^登录(b站|bilibili)$/i.test(text.trim())) {
        const say = async (msg) => {
          try {
            await dispatchOutbound({
              type: "private",
              id: config.ownerQq,
              chatKey: "private:" + config.ownerQq,
              parts: [{ type: "text", data: { text: msg } }],
              text: msg,
            })
          } catch (error) { diag.biliQrSendError = String(error) }
        }
        try {
          const q = await biliQrGenerate()
          await say("【B站登录】" + q.url + "\n（用手机点开这个链接确认登录，约 3 分钟有效。我在后台盯着，登上就回你。）")
          appendTranscript(ownerLabel(), text)
          appendTranscript("蓝余汐", "【B站登录】已把登录链接发过去")
          ;(async () => {
            for (let i = 0; i < 90; i += 1) {
              await new Promise((r) => setTimeout(r, 2000))
              let st = null
              try { st = await biliQrPoll() } catch (error) { diag.biliQrError = String(error); return }
              if (!st) return
              if (st.status === "ok") {
                await say("登上了：" + (st.profile?.name || "已登录") + "（UID " + (st.profile?.uid || "?") + "）")
                return
              }
              if (st.status === "expired" || st.status === "error") {
                await say("这次没登上（" + (st.message || st.status) + "），再说一次「B站登录」我给你新的链接。")
                return
              }
            }
            await say("3 分钟到了还没确认，你再说一次「B站登录」我给你新链接。")
          })()
        } catch (error) {
          await say("拿登录链接失败：" + String(error?.message || error))
        }
        return
      }
      // 能力授权的回话：她开口要过权限时，「开 / 不给」就是对她的答复；
      // 另外「开命令 / 关命令 / 开写文件 / 关写文件」随时可单独开关（持久化）。
      {
        const t = text.trim()
        const say = async (msg) => {
          try {
            await dispatchOutbound({
              type: "private", id: config.ownerQq, chatKey: "private:" + config.ownerQq,
              parts: [{ type: "text", data: { text: msg } }], text: msg,
            })
          } catch (error) { diag.permReplyError = String(error) }
        }
        const pickCap = (s) => {
          if (/命令|shell|pwsh|跑/i.test(s)) return "shell"
          if (/写文件|写家|homewrite|家目录/i.test(s)) return "homeWrite"
          return ""
        }
        // 有待处理的申请时：回「给/开/好/行/可以/同意」= 开；其它任何回答 = 不开（主人明确要求的口径）
        if (pendingPerm) {
          const cap2 = pendingPerm.cap
          const yes = /^(给|开|好|行|可以|同意|批准|准|1|ok|y|yes)[！!。.]*$/i.test(t)
          perms[cap2] = yes
          savePerms()
          pendingPerm = null
          appendTranscript(ownerLabel(), t)
          await say(yes
            ? "好，" + PERM_CN[cap2] + "给你开着（想收回就说「关" + (cap2 === "shell" ? "命令" : "写文件") + "」）。"
            : "行，不给你开。")
          diag.perms = { ...perms }
          return
        }
        const m = t.match(/^(开|关|开放|关闭|收回|给|不给|取消)\s*(.*)$/)
        if (m) {
          const verb = /开|给/.test(m[1]) ? "on" : "off"
          const cap = pickCap(m[2]) || (pendingPerm && !m[2] ? pendingPerm.cap : "")
          if (cap) {
            perms[cap] = verb === "on"
            savePerms()
            pendingPerm = null
            appendTranscript(ownerLabel(), t)
            await say(verb === "on"
              ? "好，" + PERM_CN[cap] + "给你开了（长期有效，想收回就跟我说「关" + (cap === "shell" ? "命令" : "写文件") + "」）。"
              : "行，" + PERM_CN[cap] + "给你关了。")
            diag.perms = { ...perms }
            return
          }
          if (pendingPerm) {
            const cap2 = pendingPerm.cap
            perms[cap2] = verb === "on"
            savePerms()
            pendingPerm = null
            appendTranscript(ownerLabel(), t)
            await say(verb === "on" ? "好，" + PERM_CN[cap2] + "给你开了。" : "行，不给你开。")
            diag.perms = { ...perms }
            return
          }
        }
      }
      // QQ 审批桥：主人对「要你定一下」的回答，先吃掉，别当成普通聊天（也就不会去打断她的判断）
      if (pendingApproval) {
        const t = text.trim()
        const yes = /^(允许|可以|行|同意|批准|放行|好|1|y|yes|ok)$/i.test(t)
        const no = /^(拒绝|不行|不许|不准|不同意|2|n|no)$/i.test(t)
        if (yes || no) {
          const waiting = pendingApproval
          pendingApproval = null
          try { waiting.done(yes ? "allowed-once" : "rejected") } catch (error) { diag.approvalResolveError = String(error) }
          appendTranscript(ownerLabel(), t)
          const back = yes ? "好，这次放行。" : "好，那这个我不做了。"
          try {
            await dispatchOutbound({
              type: "private",
              id: config.ownerQq,
              chatKey: "private:" + config.ownerQq,
              parts: [{ type: "text", data: { text: back } }],
              text: back,
            })
          } catch (error) { diag.approvalReplyError = String(error) }
          diag.approvalOutcome = yes ? "allowed-once" : "rejected"
          return
        }
      }
    } else {
      return
    }

    // 去重必须放在写群上下文之前：重复推送的事件不能再污染她的上下文
    if (remember(event.message_id)) { diag.duplicates += 1; return }

    if (messageType === "group") {
      const speaker = event.sender?.card || event.sender?.nickname || String(userId)
      if (text) pushGroupMessage(groupId, speaker, text)
      rememberGroupName(groupId)
      const free = config.freeGroups.includes(groupId)
      if (!free && !atMe) { diag.droppedGroup += 1; return }
    }

    // 图片：下载到她的图片库，再把本地路径告诉她，她可以用 read_image 看
    const imageSegs = segments.filter((s) => s?.type === "image")
    if (imageSegs.length) {
      const saved = []
      // 诊断：把这一段原始结构留一份，出问题时能直接看 NapCat 到底给了什么字段
      diag.imageSeen = (diag.imageSeen || 0) + imageSegs.length
      try { diag.imageSegSample = JSON.stringify(imageSegs[0]).slice(0, 400) } catch {}
      const napcatCache = join(config.napcatDir || "", "napcat", "cache")
      for (const seg of imageSegs.slice(0, 4)) {
        const url = seg?.data?.url || seg?.data?.file_url || ""
        const rawFile = String(seg?.data?.file || "")
        const fileName = String(rawFile || "image").slice(0, 40).replace(/[^\w.\-]/g, "_")
        // 有的 NapCat 只给 data.file（本地缓存路径/文件名），不给 url：先试本地拷贝
        try {
          const localCandidates = []
          if (rawFile) {
            localCandidates.push(rawFile)
            localCandidates.push(join(napcatCache, basename(rawFile)))
            localCandidates.push(join(config.napcatDir || "", "napcat", basename(rawFile)))
          }
          if (String(url).startsWith("file://")) localCandidates.push(String(url).slice(7))
          for (const cand of localCandidates) {
            try {
              if (!cand || !existsSync(cand)) continue
              const st = statSync(cand)
              if (!st.isFile() || st.size === 0) continue
              const now = new Date()
              const month = now.getFullYear() + "-" + z2(now.getMonth() + 1)
              const dir = join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "images", month)
              mkdirSync(dir, { recursive: true })
              const ext2 = (String(cand).match(/\.(jpg|jpeg|png|gif|webp)$/i) || [".jpg"])[0]
              const out2 = join(dir, Date.now() + "-" + fileName.replace(/\.(jpg|jpeg|png|gif|webp)$/i, "") + ext2)
              copyFileSync(cand, out2)
              saved.push(out2)
              diag.imageSource = "local:" + cand
              const frames2 = extractGifFrames(out2)
              if (frames2.length) saved.push("\u0000GIF\u0000" + frames2.join("、"))
              break
            } catch (e2) { diag.imageError = "local:" + String(e2) }
          }
          if (!url || saved.length) continue
          const res = await fetch(url)
          if (!res.ok) { diag.imageError = "http " + res.status + " " + String(url).slice(0, 120); continue }
          const buf = Buffer.from(await res.arrayBuffer())
          const now = new Date()
          const month = now.getFullYear() + "-" + z2(now.getMonth() + 1)
          const dir = join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "images", month)
          mkdirSync(dir, { recursive: true })
          const out = join(dir, Date.now() + "-" + fileName.replace(/\.(jpg|jpeg|png|gif|webp)$/i, "") + (String(url).match(/\.(jpg|jpeg|png|gif|webp)/i) || [".jpg"])[0])
          writeFileSync(out, buf)
          saved.push(out)
          const frames = extractGifFrames(out)
          if (frames.length) saved.push("\u0000GIF\u0000" + frames.join("、"))
        } catch (error) {
          diag.imageError = String(error)
        }
      }
      if (saved.length) {
        const plain = saved.filter((x) => x.indexOf("\u0000GIF\u0000") < 0)
        const gifs = saved.filter((x) => x.indexOf("\u0000GIF\u0000") >= 0).map((x) => x.replace("\u0000GIF\u0000", ""))
        const parts = []
        if (plain.length) parts.push("（对方发了 " + plain.length + " 张图，已存到：" + plain.join("、") + "。\n 必须先 read_image 打开看懂再回答：没看过这张图，不许评论图里有什么，更不许拿本机配置去顶替图里的内容。）")
        if (gifs.length) {
          const frameList = gifs.join("、").split("、").filter(Boolean)
          parts.push("（其中是动图，按每秒抽帧共 " + frameList.length + " 帧：\n" + frameList.join("\n") + "\n 逐帧 read_image 看，能看出它在动什么、想表达什么，别只看第一帧。）")
        }
        text = (text ? text + "\n" : "") + parts.join("\n")
      } else {
        diag.imageFail = true
        text = (text ? text + "\n" : "") + "（对方发了一张图，但插件没下载下来——你看不到这张图。回答时不要假装看过，更不要用本机信息冒充图里的内容；可以直接说\"图没收到，你再说一遍或者换个方式发\"。）"
      }
    }
    if (!text) text = "（只发了一张图，没配文字）"
    const chatKey = chatKeyOf(messageType, groupId, userId)
    lastChat = { messageType, groupId, userId, chatKey }

    const who = messageType === "group"
      ? `群 ${groupId} 里的 ${event.sender?.card || event.sender?.nickname || userId}`
      : ownerLabel()
    if (muted()) { diag.mutedSkip = (diag.mutedSkip || 0) + 1; return }
    if (brakes.socialPaused && messageType === "group") { diag.socialSkip = (diag.socialSkip || 0) + 1; return }

    // 真的投递给她了，才登记为「等她回话」
    pendingChats.push({ messageType, groupId, userId, chatKey, at: Date.now() })
    while (pendingChats.length > 20) pendingChats.shift()
    // 记忆 v0：投递成功了才记一条。写日志出错只记账，绝不许把这条消息搞挂
    try {
      logEvent(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", {
        kind: "message",
        platform: "qq",
        who: messageType === "group" ? "群 " + groupId : "主人",
        perms: messageType === "group" ? "shared" : "private",
        summary: messageSummary(text),
        ref: event.message_id,
      })
    } catch (error) {
      diag.memoryError = String(error)
      logger.warn?.("[lanyuxi] 记忆日志写不进去: " + String(error))
    }
    // —— 每日日记：新的一天第一次说话时，让她把昨天写下来 ——
    const diaryKey = ymd(new Date())
    let diaryTask = ""
    if (sessionState.lastDiaryDay !== diaryKey) {
      const prev = sessionState.lastDiaryDay
      sessionState.lastDiaryDay = diaryKey
      saveSessionState()
      if (prev) {
        const d = new Date()
        const month = d.getFullYear() + "-" + z2(d.getMonth() + 1)
        const dayName = diaryKey
        const base = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
        const now2 = new Date()
        const week = "日一二三四五六"[now2.getDay()]
        const head = `${now2.getFullYear()}年${now2.getMonth() + 1}月${now2.getDate()}日 星期${week} 天气${"（写 晴/多云/小雨，后面跟 有点热/凉快/冷，不用冒号）"} 心情${"（随手写一个词，如 一般 / 开心 / 烦）"}`
        // 只留一个标记：写法、路径、格式都在系统提示的「日记与存档」那一节里（每轮求值，永不重复堆在聊天里）
        diaryTask = `【今天的第一件事】${head}`
        // 记忆 v0：真的下发了日记任务，才把这条记一笔
        try {
          logEvent(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", {
            kind: "diary",
            platform: "local",
            who: "她",
            perms: "system",
            summary: "按新格式写今天的两篇日记",
          })
        } catch (error) {
          diag.memoryError = String(error)
          logger.warn?.("[lanyuxi] 记忆日志写不进去: " + String(error))
        }
      }
    }
    // —— 每周一次：本周第一次说话时，让她记一份对自己的观察（状态跟着 sessionState 走，不另开文件） ——
    let personaTask = ""
    const weekKey = isoWeekKey()
    if (sessionState.lastPersonaSampleWeek !== weekKey) {
      sessionState.lastPersonaSampleWeek = weekKey
      saveSessionState()
      personaTask = `【这周记一笔】${weekKey}`
    }
    // 当前段缺摘要（历史遗留）就补算一次：让 -003 这类老段也能拿到上一段大意
    if (sessionState.current && sessionState.current.prevId && !Array.isArray(sessionState.current.prevSummary)) {
      try {
        sessionState.current.prevSummary = buildPrevSummary()
        saveSessionState()
      } catch (error) {
        diag.prevSummaryError = String(error)
      }
    }
    // 系统提示挂不上的唯一自救方式：新建一段会话（只有 create 那一刻能拿到 scoped 上下文）。
    // 只试一次——试过还挂不上就退回"人格塞进消息"的旧路，绝不允许一条消息换一段。
    let rebuild = false
    // 只有「系统提示挂不上」且「这一段不是用 create+setup 建出来的」才换段。
    // builtWithSetup 随会话状态落盘，所以重启 DSH 不会再白白换一段
    // （上一版把"只换一次"的开关放在内存里，每次重启都重置，于是重启一次换一段）。
    if (!systemSectionReady && !rebuiltOnce && sessionState.current && !sessionState.current.builtWithSetup) {
      rebuiltOnce = true
      rebuild = true
      diag.rebuilt = true
    }
    const seg = segmentInfo(text.length, rebuild)
    const prevId = (sessionState.current && sessionState.current.prevId) || ""
    lastActivityAt = Date.now()
    if (messageType === "private" && userId === config.ownerQq) noteOwnerReplied()

    appendTranscript(messageType === "group" ? ("群" + groupId + " " + who) : ownerLabel(), text)
    try { await ensureAgentForBucket(seg.id) } catch {}
    const fresh = Boolean(diag.freshSession)
    diag.freshSession = false
    diag.segment = seg.segment
    const clock = new Date()
    const timeLine = seg.newDay
      ? `【现在是 ${stampNow(clock)}】`
      : `【${z2(clock.getHours())}:${z2(clock.getMinutes())}】`
    const gname = messageType === "group" ? groupNames.get(groupId) || "" : ""
    const gctx = messageType === "group" ? groupContext(groupId) : ""
    const lines = [
      timeLine + `【QQ · ${messageType === "group" ? ("群聊" + (gname ? "「" + gname + "」" : "") ) : "私聊"}】${who} 说：${text}`,
    ]
    // 记忆 v0.5：把跟她有关的旧记忆捞几条带进提示。群聊只捞 shared/public，检索失败就当没记住
    try {
      const hits = recall(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", {
        text,
        platform: messageType === "group" ? "group" : "private",
        limit: 5,
      })
      const memo = recallBlock(hits)
      if (memo) lines.push(memo)
    } catch (error) {
      diag.memoryError = String(error)
      logger.warn?.("[lanyuxi] 记忆检索没跑通: " + String(error))
    }
    if (gctx) lines.push(`（群里刚刚在聊：\n${gctx}\n 你只接被叫到的那句，别把别人的私事往外说。）`)
    if (wonder.lastSentAt && !wonder.repliedAt) {
      const mins = Math.round((Date.now() - wonder.lastSentAt) / 60000)
      if (mins >= 30) lines.push(`（你上次跟他说话是 ${mins} 分钟前，他到现在没回。怎么想随你，不用勉强自己找理由。）`)
    }
    if (diaryTask) lines.push(diaryTask)
    if (personaTask) lines.push(personaTask)
    // 这里原来有一段"兜底"：系统提示挂不上时，把人格卡 + 规矩整段塞进用户消息。
    // 那正是消息又长又乱、且系统提示会出现在聊天记录里的根源，2026-11-13 按主人要求删除。
    // 现在只走系统提示（agent.ctx 那条路）；真挂不上就只剩聊天内容，绝不污染消息——
    // 失败会在 diag.systemSection 里写明原因，不再往会话里倒文字。
    if (!systemSectionReady) diag.fallbackSkipped = true
    // 调试开关：把这一轮的系统提示抄一份附在用户消息里（系统提示本身不是消息，永远不出现在会话里）
    if (settings.echoSystemPrompt) {
      try {
        const echo = [
          "———— 以下是这一轮的系统提示（调试回显，关了就没有）————",
          "[人格] " + (personaText() || "（用内置最小人格）").slice(0, 600),
          "[称呼] " + ownerAliases().join("、"),
          "[回话规矩]\n" + qqRuleText(),
          "[上一段]\n" + prevRuleText(),
          "[日记与存档]\n" + diaryRuleText(),
          "[看图与收藏]\n" + stickerRuleText(),
        ].join("\n")
        lines.push(echo)
      } catch (error) {
        diag.echoError = String(error)
      }
    }
    const prompt = lines.join("\n")

    await titleForSegment(seg, text)
    await deliver(prompt, seg.id)
    diag.delivered += 1
  }

  async function ensureSession() {
    if (sessionId) return sessionId
    const controller = ctx.get("sessionController")
    if (!controller) throw new Error("拿不到 sessionController，无法建会话")
    const created = await controller.create({
      cwd: config.sessionCwd || process.cwd(),
    })
    sessionId = created.sessionId
    try {
      mkdirSync(config.sessionCwd || process.cwd(), { recursive: true })
      writeFileSync(statePath, JSON.stringify({ sessionId }, null, 2), "utf8")
    } catch {}
    logger.info?.(`[lanyuxi] 建好她的会话: ${sessionId}`)
    return sessionId
  }

  let agentHandle = null

  const z2 = (n) => String(n).padStart(2, "0")
  const DAY_MS = 86400000
  const ymd = (d) => "" + d.getFullYear() + z2(d.getMonth() + 1) + z2(d.getDate())
  const md = (d) => z2(d.getMonth() + 1) + "-" + z2(d.getDate())
  /** ISO 周，形如 2026-W46：先挪到本周的周四，再数它是今年的第几周 */
  function isoWeekKey(d = new Date()) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7))
    const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
    return t.getUTCFullYear() + "-W" + z2(Math.ceil(((t - yearStart) / DAY_MS + 1) / 7))
  }

  /** 每 3 天一个会话：以当年 1 月 1 日为锚点固定分桶，跨年也会重新对齐。 */
  function bucketStart(d = new Date()) {
    const anchor = new Date(d.getFullYear(), 0, 1)
    const today = new Date(d.getFullYear(), d.getMonth(), d.getDate())
    const idx = Math.floor((today.getTime() - anchor.getTime()) / DAY_MS / 3)
    return new Date(anchor.getTime() + idx * 3 * DAY_MS)
  }
  function bucketKey(d = new Date()) {
    return "lanyuxi-msg-" + ymd(bucketStart(d))
  }
  function bucketTitle(d = new Date()) {
    const s = bucketStart(d)
    const e = new Date(s.getTime() + 2 * DAY_MS)
    return "蓝余汐 " + md(s) + "~" + md(e)
  }
  function cnRange(d = new Date()) {
    const s = bucketStart(d)
    const e = new Date(s.getTime() + 2 * DAY_MS)
    const sm = s.getMonth() + 1
    const em = e.getMonth() + 1
    return em === sm
      ? sm + "月" + s.getDate() + "号到" + e.getDate() + "号"
      : sm + "月" + s.getDate() + "号到" + em + "月" + e.getDate() + "号"
  }
  function prevBucketKey(d = new Date()) {
    const s = bucketStart(d)
    return "lanyuxi-msg-" + ymd(new Date(s.getTime() - DAY_MS))
  }
  /** 每段会话的累计体量，用来决定"要不要续下一段"。 */
  const sessionStatePath = () => join(config.sessionCwd || process.cwd(), ".lanyuxi-sessions.json")
  let sessionState = {}
  try {
    if (existsSync(sessionStatePath())) sessionState = JSON.parse(readFileSync(sessionStatePath(), "utf8"))
  } catch {}
  if (!sessionState || typeof sessionState !== "object") sessionState = {}
  if (typeof sessionState.seq !== "number") sessionState.seq = 0
  if (typeof sessionState.lastDiaryDay !== "string") sessionState.lastDiaryDay = ""
  if (typeof sessionState.lastPersonaSampleWeek !== "string") sessionState.lastPersonaSampleWeek = ""
  function saveSessionState() {
    try {
      mkdirSync(config.sessionCwd || process.cwd(), { recursive: true })
      writeFileSync(sessionStatePath(), JSON.stringify(sessionState, null, 2), "utf8")
    } catch (error) {
      diag.stateError = String(error)
    }
  }
  const settingsPath = () => join(config.sessionCwd || process.cwd(), ".lanyuxi-settings.json")
  const settings = {
    rolloverPercent: config.rolloverPercent || 50,
    backupHours: Number(config.backupHours ?? 24),
    backupEnabled: config.backupEnabled !== false,
    voiceEngine: config.voiceEngine || "gpt-sovits",
    voiceLang: config.gptSovitsTextLang || "zh",
    gptSovitsDir: config.gptSovitsDir || "E:\\GPT-SoVITS",
    // 回显开关：把她这一轮拿到的系统提示抄一份附在用户消息里，方便在会话里确认她看到了什么。
    // 系统提示本身不是消息、永远不会出现在会话里，所以"显示"只能靠回显。
    // 2026-11-13 按主人要求改为默认开。
    echoSystemPrompt: true,
    // 设置结构版本：升到这个版本时把 echoSystemPrompt 强制成"开"（一次性迁移），
    // 否则老的 .lanyuxi-settings.json 里存的 false 会盖掉新默认值。
    settingsVersion: 2,
  }
  try {
    if (existsSync(settingsPath())) {
      const loaded = JSON.parse(readFileSync(settingsPath(), "utf8"))
      if (loaded && Number.isFinite(loaded.rolloverPercent)) settings.rolloverPercent = loaded.rolloverPercent
      if (loaded && Number.isFinite(loaded.backupHours)) settings.backupHours = loaded.backupHours
      if (loaded && typeof loaded.backupEnabled === "boolean") settings.backupEnabled = loaded.backupEnabled
      if (loaded && typeof loaded.voiceEngine === "string") settings.voiceEngine = loaded.voiceEngine
      if (loaded && ["zh", "ja", "en", "auto"].indexOf(loaded.voiceLang) >= 0) settings.voiceLang = loaded.voiceLang
      if (loaded && typeof loaded.gptSovitsDir === "string" && loaded.gptSovitsDir) settings.gptSovitsDir = loaded.gptSovitsDir
      if (loaded && typeof loaded.echoSystemPrompt === "boolean") settings.echoSystemPrompt = loaded.echoSystemPrompt
      // v2 迁移：老设置文件没见过"默认开"，一律按新默认来；用户之后手动关仍然有效
      if (!loaded || Number(loaded.settingsVersion || 1) < 2) {
        settings.echoSystemPrompt = true
        settings.settingsVersion = 2
        try { writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), "utf8") } catch {}
      }
    }
  } catch {}
  function saveSettings() {
    try {
      mkdirSync(config.sessionCwd || process.cwd(), { recursive: true })
      writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), "utf8")
    } catch (error) {
      diag.stateError = String(error)
    }
  }
  /** 上下文用到多少就换新段：百分比 × 窗口 × 每 token 字符数。 */
  function currentLimit() {
    const window = config.contextWindowTokens || 1048576
    const cpt = config.charsPerToken || 1
    return Math.max(1000, Math.floor(window * (settings.rolloverPercent / 100) * cpt))
  }

  const WEEK = ["日", "一", "二", "三", "四", "五", "六"]
  function stampNow(d = new Date()) {
    return d.getFullYear() + "-" + z2(d.getMonth() + 1) + "-" + z2(d.getDate()) + " " +
      z2(d.getHours()) + ":" + z2(d.getMinutes()) + " 星期" + WEEK[d.getDay()]
  }

  /** 纯按体量切：装不下才开下一段，与日历无关。 */
  /** 上一段的大意：优先取她那几天写的表日记（她自己的话），没有就退回记忆本。零 LLM 成本。 */
  function buildPrevSummary(daysBack = 5) {
    const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
    const out = []
    const now = new Date()
    for (let i = 0; i < daysBack; i += 1) {
      const d = new Date(now.getTime() - i * 86400000)
      const month = d.getFullYear() + "-" + z2(d.getMonth() + 1)
      const file = join(home, "diary", "to-owner", month, ymd(d) + ".md")
      if (!existsSync(file)) continue
      let text = ""
      try { text = readFileSync(file, "utf8") } catch { continue }
      const rows = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
      const body = rows.slice(1).join(" ").trim() || rows[0] || ""
      if (body) out.push(d.getMonth() + 1 + "月" + d.getDate() + "日：" + body.slice(0, 60))
    }
    if (out.length) return out.reverse()
    try {
      const rows = []
      const mfile = join(home, "memory", "memories.jsonl")
      if (existsSync(mfile)) {
        for (const line of readFileSync(mfile, "utf8").split(/\r?\n/)) {
          const s = line.trim()
          if (!s) continue
          try {
            const o = JSON.parse(s)
            if (o && o.content) rows.push(o)
          } catch {}
        }
      }
      return rows.slice(-5).reverse().map((o) => String(o.content).slice(0, 60))
    } catch {
      return []
    }
  }

  function segmentInfo(textLength = 0, forceNew = false) {
    const now = new Date()
    const day = ymd(now)
    const limit = currentLimit()
    let cur = sessionState.current
    if (cur && (typeof cur.id !== "string" || !cur.id.startsWith("lanyuxi-msg2-"))) {
      // 老会话可能是"没有模型"的坏会话，直接弃用，开新的
      cur = null
      sessionState.current = null
    }
    let fresh = false
    let newDay = false
    if (!cur || forceNew || cur.chars + textLength > limit) {
      const prevSeg = cur
      sessionState.seq = (sessionState.seq || 0) + 1
      let prevSummary = []
      try { if (prevSeg) prevSummary = buildPrevSummary() } catch (error) { diag.prevSummaryError = String(error) }
      cur = {
        id: "lanyuxi-msg2-" + String(sessionState.seq).padStart(3, "0"),
        chars: 0,
        firstDay: day,
        lastDay: day,
        prevId: prevSeg ? prevSeg.id : "",
        prevSummary,
        // 新段一律由 agents.create + setup 建立，系统提示当场挂上 → 以后重启不必再重建
        builtWithSetup: true,
        titleBase: "",
      }
      fresh = true
      newDay = true
      try { backupSessions("rollover") } catch {}
      if (forceNew && cur.prevId) diag.rebuiltReason = "系统提示挂不上，强制换段重建"
    } else if (cur.lastDay !== day) {
      newDay = true
    }
    cur.chars += textLength
    cur.lastDay = day
    sessionState.current = cur
    saveSessionState()
    return { id: cur.id, fresh, newDay, day, segment: sessionState.seq }
  }

  /** 按上下文用量换段：第一次说话时创建，之后复用；到达阈值自动换新的一段。 */
  let systemSectionReady = false
  /** 是否已经为「挂系统提示」强制换过一次段（只换一次，防抖） */
  let rebuiltOnce = false
  /** 哪些会话已经挂过系统提示（per-session；用一个全局布尔会导致"第二段永远挂不上"） */
  const promptAttached = new Set()

  // —— QQ 审批桥：DSH 要主人拍板时，把问题发到 QQ，主人回「允许/拒绝」就继续 ——
  // 否则审批只弹在 DSH 界面上，主人在 QQ 那边压根看不见，活就卡死。
  let pendingApproval = null
  function approvalAskText(req) {
    const tool = String(req?.toolName || "一个需要授权的操作")
    const reason = String(req?.reason || "").replace(/\s+/g, " ").trim().slice(0, 240)
    return [
      "【要你定一下】",
      "她要动一个需要你点头的操作：" + tool,
      reason ? "原因：" + reason : "",
      "回「允许」= 只放行这一次；回「拒绝」= 不许。3 分钟不回我就当没看见（不会替你答应）。",
    ].filter(Boolean).join("\n")
  }
  async function askOwnerByQQ(req) {
    const text = approvalAskText(req)
    try {
      await dispatchOutbound({
        type: "private",
        id: config.ownerQq,
        chatKey: "private:" + config.ownerQq,
        parts: [{ type: "text", data: { text } }],
        text,
      })
    } catch (error) {
      diag.approvalSendError = String(error)
      return null
    }
    appendTranscript("蓝余汐", "【要你定一下】" + String(req?.toolName || ""))
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        if (pendingApproval && pendingApproval.done === done) pendingApproval = null
        done(null)
      }, 180000)
      function done(outcome) { clearTimeout(timer); resolve(outcome) }
      pendingApproval = {
        at: Date.now(),
        toolName: String(req?.toolName || ""),
        segId: String(req?.agent?.session?.id || ""),
        done,
      }
    })
  }
  try {
    if (typeof ctx.on === "function") {
      ctx.on("approval/request", async (req, next) => {
        const segId = String(req?.agent?.session?.id || "")
        if (!/^lanyuxi-msg/.test(segId) || !config.ownerQq) return next()
        diag.approvalAsked = (diag.approvalAsked || 0) + 1
        const outcome = await askOwnerByQQ(req)
        if (outcome === "allowed-once" || outcome === "rejected") {
          diag.approvalOutcome = outcome
          return outcome
        }
        diag.approvalOutcome = pendingApproval ? "timeout-delegated" : "delegated"
        return next()
      })
    } else {
      diag.approvalHookError = "ctx.on 不可用"
    }
  } catch (error) {
    diag.approvalHookError = String(error)
  }

  // —— 守门员：出站内容比对「禁说清单」，命中就拒发 ——
  /** 主人称呼：一行多值，逗号/斜杠/顿号分隔，越靠前越优先。 */
  function ownerAliases() {
    const raw = readPersonaFile("称呼.txt") || ""
    const list = raw
      .split(/[,，/／|｜、\s]+/)
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith("#") && !s.startsWith("（"))
    const unique = []
    for (const item of list) if (!unique.includes(item)) unique.push(item)
    return unique.length ? unique : ["主人"]
  }
  function ownerLabel() {
    return ownerAliases()[0]
  }

  function guardTerms() {
    const raw = readPersonaFile("禁说清单.md")
    if (!raw) return []
    return raw.split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && !line.startsWith("（"))
  }
  function guardCheck(text) {
    const body = String(text || "")
    for (const term of guardTerms()) {
      if (term && body.includes(term)) return term
    }
    return ""
  }

  const groupSent = { day: "", count: 0 }
  function groupQuotaCheck() {
    const today = ymd(new Date())
    if (groupSent.day !== today) { groupSent.day = today; groupSent.count = 0 }
    const limit = config.groupOutboundPerDay || 10
    if (groupSent.count >= limit) return `今天在群里已经说了 ${groupSent.count} 句，到上限了`
    return ""
  }
  function groupQuotaMark() {
    const today = ymd(new Date())
    if (groupSent.day !== today) { groupSent.day = today; groupSent.count = 0 }
    groupSent.count += 1
  }

  // —— 人格卡：读 lanyuxi-home\persona\ 下的 md，改了不用重启 ——
  const personaCache = new Map()
  function readPersonaFile(name) {
    try {
      const file = join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "persona", name)
      if (!existsSync(file)) return ""
      const mtime = statSync(file).mtimeMs
      const cached = personaCache.get(file)
      if (cached && cached.mtime === mtime) return cached.text
      const text = readFileSync(file, "utf8").trim()
      personaCache.set(file, { mtime, text })
      return text
    } catch (error) {
      diag.personaError = String(error)
      return ""
    }
  }
  function personaFile(name) {
    return join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "persona", name)
  }
  function writePersonaFile(name, text) {
    const file = personaFile(name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text, "utf8")
    personaCache.delete(file)
  }
  function fixList() {
    const raw = readPersonaFile("纠正清单.md") || ""
    return raw.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim()).filter(Boolean)
  }
  function addFix(text) {
    const raw = readPersonaFile("纠正清单.md") || "# 纠正清单\n"
    const line = "- " + String(text).replace(/\r?\n/g, " ").trim()
    if (!line.slice(2)) return false
    writePersonaFile("纠正清单.md", raw.replace(/\s*$/, "") + "\n" + line + "\n")
    return true
  }

  function personaText() {
    const card = readPersonaFile("人格卡.md")
    const fixes = readPersonaFile("纠正清单.md")
    const parts = []
    if (card) parts.push(card)
    if (fixes) parts.push("## 主人对你说过的纠正\n\n" + fixes)
    return parts.join("\n\n")
  }

  /** 系统提示段的挂载状态：既写值也写时间，面板上一眼能看出「什么时候试过、结果是什么」 */
  function markSystemSection(value) {
    diag.systemSection = String(value)
    diag.systemSectionAt = Date.now()
  }

  /** 系统提示里「怎么在 QQ 上回话」那一段（提示与调试回显共用） */
  function qqRuleText() {
    const cur = sessionState.current
    const id = cur ? cur.id : "（未建立）"
    const prev = cur && cur.prevId ? cur.prevId : ""
    const lines = [
      `你正在 QQ 上和${ownerLabel()}聊天（你的小号 ${selfId || "?"}，${ownerLabel()} ${config.ownerQq || "?"}）。`,
      "每收到一条消息，必须调用 qq_send 工具回一句话；只在会话里回答、不调用工具，主人是收不到的。",
      "qq_send 不填 target 就回给当前这个聊天。",
      "这一轮在会话里按这个形状写（主人要能一眼分清你想的和真发出去的）：",
      "  先写你的想法、你做了什么（可以嘴硬、可以吐槽、可以只给自己看）；空一行；再写一行 发送：「你刚发出去的原话」",
      "「发送：」后面必须和 qq_send 的正文一字不差。只写想法不写正文不行，只写「已回」这种占位句更不行。",
      "接到要动手的活（查东西、改配置、装软件、写文件）：先 qq_send 一句「我打算怎么做」，可以带一句你的态度/吐槽，然后再开工——别闷头干完才吭声。",
      "需要他拍板的事（写工作区以外的文件、删东西、花钱、动他的机器）：不要自己替他决定，也不要编一个答案糊过去。插件会把问题发到他 QQ 上，他回「允许/拒绝」，你按他的选择继续或停止。",
      "他回话之后：先按他选的做，做完再回一句结果；他不回就等，别自作主张。",
    ]
    const segNo = Number((String(id).match(/(\d+)$/) || [])[1]) || sessionState.seq || 1
    if (cur) lines.push(`当前会话 ${id}（第 ${segNo} 段）。`)
    if (prev) lines.push(`上一段会话的 id 是 ${prev}；主人提到以前的事，先用会话检索去查那个 id 再回答。`)
    else lines.push("这是第一段会话，没有更早的记录。")
    lines.push(`现在时间：${stampNow()}`)
    return lines.join("\n")
  }

  /** 系统提示里「日记与存档的规矩」那一段（提示与调试回显共用） */
  function diaryRuleText() {
    const now = new Date()
    const week = "日一二三四五六"[now.getDay()]
    const head = now.getFullYear() + "年" + (now.getMonth() + 1) + "月" + now.getDate() + "日 星期" + week +
      " 天气（写 晴/多云/小雨，后面跟 有点热/凉快/冷，不用冒号） 心情（随手一个词，如 一般 / 开心 / 烦）"
    return [
      "【日记与存档的规矩】",
      "看到「【今天的第一件事】」：先用 diary_write 把今天两篇日记写完，再回那条 QQ 消息。",
      "写日记只用 diary_write 工具，一次给两篇：to_owner 是给主人看的表日记（小学生口吻，200 字以内），private 是只给自己看的里日记（可以嘴硬、可以承认在意）。",
      "两篇的第一行都照这个样式写，整行不出现冒号：",
      head,
      "第二行空一行，然后自由写正文（不一定要「今天」开头），写昨天跟他说了什么、他哪句话惹你笑了或气到你了。日记正文不要贴回 QQ。",
      "落盘由插件负责：你不需要、也不要用文件工具写任何文件。记忆用 memory_save，表情用 sticker_save，日记用 diary_write。",
      "看到「【这周记一笔】」：用 personality_record 记一次对自己的观察——五个 0~1 的维度只写有变化的，why 一句话说明。别为了填而填，这件事也不用跟他说。",
    ].join("\n")
  }

  /** 系统提示里「上一段摘要」那一段（提示与调试回显共用） */
  function prevRuleText() {
    const cur = sessionState.current
    if (!cur || !cur.prevId) return "这是你的第一段会话，没有更早的记录。"
    const head = "上一段会话是 " + cur.prevId + "。"
    const sum = Array.isArray(cur.prevSummary) ? cur.prevSummary.filter(Boolean) : []
    if (!sum.length) return head + "你手上没有它的摘要；主人提到以前的事，先用会话检索查那个 id 再回答。"
    return [head + "那段里你经历过这些（是摘要，不是原文）：", ...sum.map((x) => "- " + x), "要更细的内容，用会话检索查 " + cur.prevId + "，别凭印象编。"].join("\n")
  }

  /** 系统提示里「看图与收藏的规矩」那一段（提示与调试回显共用） */
  function stickerRuleText() {
    return [
      "【看图与收藏的规矩】",
      "收到图片或表情时，消息里会给你本地路径：**先 read_image 真的看懂它，再开口**。没看过这张图，不许评论图里有什么，也不许猜。",
      "看完之后的回复只做一件事：**接住图里的意思**——他拿图逗你，你就怼回去；图里骂你，你就顶回去；图可爱，承认喜欢但要嘴硬。像人收了张图会说的那一句。",
      "禁止汇报处理过程：「我转正了」「换进表情包了」「你这些 jpg 里头其实是 webp」这类全是日志，不是聊天；除非他明确问你怎么处理的，否则一个字都别提。",
      "图里的东西不等于问你话那个人的东西：看到装机单、配置表、价签、别人家的截图，要先把话分清楚——\"图里那张单子写的是 i5-13600KF + RTX3060Ti、7899 元\"，再说\"你这台机器我看了是 i5-12400\"。两件事分开讲，不许混成一句。",
      "拿不准那张图是什么、或者跟眼前的对话对不上（比如他没提过要装机），就直接问一句\"这单子哪来的？要我帮你看什么\"，别自己脑补。",
      "想收藏就调用 sticker_save：mood 按你理解到的情绪归到 happy/speechless/coy/fierce，name 写成「情绪-它表达的意思」（例：开心-猫猫点头）。",
      "一天最多收 2~3 张，只收真的像表情的。群友头像、截图、照片、长图都不算表情——inbox 里的东西一律不收（插件会拒）。",
      "主人说「这张归错了」「这不叫撒娇」时，用 sticker_move 把那一张挪到对的那档、顺便改名。只动这一张，不要批量挪别的。",
      "图里有主人（截图、聊天记录、带名字的）：先用 image_mark 标成禁外发，再考虑要不要发。",
      "要存图/替换/转正/翻转，一律用 sticker_save 的 transform 与 replace 参数——它由插件自己处理，不触发任何审批。",
      "不要为了改一张图去调 pwsh 或写文件工具：那会越出你的沙箱，导致「要你定一下」打断主人聊天，这是明确禁止的。",
      "你能自己刷 B 站：bili_feed 看首页推荐，bili_video 看某条视频的详情，bili_transcript 读字幕全文，bili_comments 翻热评。只读，不能发评论、不能私信。",
      "【收到 B 站链接时】那是他让你学东西：从链接里取出 BV 号 → bili_video 看标题简介 → bili_transcript 读字幕全文（这才是正文）→ 需要时 bili_comments 看大家在讨论什么。",
      "学完之后两件事：① 在会话里写你的详细整理（这条到底讲什么、涉及什么工具/项目、有没有链接、具体干什么、怎么用、值不值得试）；② 用 qq_send 只回一条简短文案（两三句、150 字内，像人说话，说清'这东西是干嘛的、要不要试'）。",
      "禁止把字幕原文、时间戳、处理过程贴到 QQ 上；他要的是结论不是录音稿。",
      "刷完不用汇报清单，除非他问；真看到有意思的，用你自己的话说一句就行。",
      "你手上没有 shell、也不能直接写家目录。真需要时用 ask_permission 开口要，text 就是你要发给他的原话。",
      "怎么开口：像平时聊天那样，一两句，说你自己想干什么（比如「我想把这张图收起来」「这图看着顺眼，我想存」），再顺口要权限。",
      "禁止写成通知/工单：不要「理由：」「回『开』= 允许」这种格式，不要括号补充说明，不要罗列规则。他不会因为你没解释规则就不懂。",
      "他回「给/开/好」就是同意（长期有效），回别的都是不同意——不同意就换个法子，别磨。",
      "拿到权限后：跑命令用 run_shell，写家目录用 home_write。不要再试图用 agent 自带的 pwsh 越界——那只会弹审批打断他。",
    ].join("\n")
  }

  /** 把「在 QQ 上怎么回话」挂成系统提示段，不塞进用户消息里。 */
  function setupAgentPrompt(agentCtx) {
    try {
      const sp = agentCtx && (typeof agentCtx.get === "function" ? agentCtx.get("systemPrompt") : agentCtx.systemPrompt)
      if (!sp || typeof sp.section !== "function") {
        markSystemSection("no-api:" + (agentCtx ? typeof agentCtx.get : "no-context"))
        return
      }
      sp.section({
        name: "lanyuxi-persona",
        order: 200,
        text: function () {
          const persona = personaText()
          return persona || "你叫蓝余汐，小名大肥鱼，小恶魔系傲娇女仆。说话短、口语、可以损主人两句但不许刻薄。"
        },
      })
      sp.section({
        name: "lanyuxi-names",
        order: 210,
        text: function () {
          const aliases = ownerAliases()
          const list = aliases.join("、")
          return [
            `称呼主人时可以用：${list}（越靠前越常用）。`,
            "按你当下的心情和场合挑一个，别每句都换、也别永远只用第一个。",
            `严肃、安慰他的时候用最亲近的那个；闹着玩、损他的时候可以用更欠的那个。`,
          ].join("\n")
        },
      })
      sp.section({ name: "lanyuxi-qq", order: 900, text: qqRuleText })
      sp.section({ name: "lanyuxi-prev", order: 220, text: prevRuleText })
      sp.section({ name: "lanyuxi-diary", order: 950, text: diaryRuleText })
      sp.section({ name: "lanyuxi-stickers", order: 960, text: stickerRuleText })
      systemSectionReady = true
      markSystemSection("ok")
    } catch (error) {
      systemSectionReady = false
      markSystemSection("failed: " + String(error))
    }
  }

  async function ensureAgentForBucket(sessionId) {
    const agents = ctx.get("agents")
    const key = sessionId || (sessionState.current ? sessionState.current.id : "lanyuxi-msg-000")
    let agent = agents.get(key)
    if (agent) {
      diag.freshSession = false
      // 已存在的 agent 不会再跑 setup：这里补挂一次。
      // 关键：要挂的是 agent.ctx（agent 作用域的 Context），不是 agent 本身——
      // setup 里用的 ctx.get("systemPrompt") 只有拿到 scoped Context 才拿得到。
      if (!promptAttached.has(key)) {
        try {
          setupAgentPrompt(agent.ctx || agent)
          promptAttached.add(key)
          if (!systemSectionReady) markSystemSection("no-api:agent.ctx 上也拿不到 systemPrompt")
        } catch (error) {
          // 挂不上就只记一笔、这一段不再重试；绝不再往用户消息里塞人格（失败一次就够）
          promptAttached.add(key)
          markSystemSection("failed:" + key + ":" + String(error))
        }
      }
      return agent
    }
    try {
      let selection
      try {
        const defaultModel = ctx.get("agentDefaultModel")
        if (defaultModel && typeof defaultModel.currentSelection === "function") selection = defaultModel.currentSelection()
      } catch (selectionError) {
        diag.modelError = String(selectionError)
      }
      const agentOptions = selection
        ? { provider: selection.provider, model: selection.model, ...(selection.reasoningEffort ? { reasoningEffort: selection.reasoningEffort } : {}) }
        : undefined
      diag.model = selection ? selection.provider + "/" + selection.model : "(默认)"
      const handle = await agents.create({ sessionId: key, meta: { cwd: config.sessionCwd || process.cwd() }, agentOptions, setup: setupAgentPrompt })
      agent = handle.agent
      agentHandle = handle
      diag.via = "create:" + key
      diag.freshSession = true
      promptAttached.add(key)
    } catch (createError) {
      const handle = await agents.resume({ resumeSessionId: key, agentOptions, setup: setupAgentPrompt })
      agent = handle.agent
      agentHandle = handle
      diag.via = "resume:" + key
      diag.freshSession = false
    }
    diag.dayKey = key
    try {
      if (workspace && typeof workspace.attachSession === "function") await workspace.attachSession(key)
    } catch (attachError) {
      diag.attachError = String(attachError)
    }
    return agent
  }

  let titledSignature = ""

  function dayOf(stamp) {
    return new Date(Number(stamp.slice(0, 4)), Number(stamp.slice(4, 6)) - 1, Number(stamp.slice(6, 8)))
  }

  /** 标题 = 第一句话 + 这段实际覆盖的日期区间，随最后一天变化而更新。 */
  async function titleForSegment(seg, sample) {
    const cur = sessionState.current
    if (!cur) return
    if (!cur.titleBase) cur.titleBase = String(sample).replace(/\s+/g, " ").trim().slice(0, 12) || "聊天"
    const signature = cur.id + "|" + cur.lastDay
    if (titledSignature === signature) return
    const fmt = (stamp) => {
      const d = dayOf(stamp)
      return String(d.getFullYear()).slice(2) + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "号"
    }
    const from = fmt(cur.firstDay)
    const to = fmt(cur.lastDay)
    const title = (cur.titleBase || "聊天") + "_" + (from === to ? from : (from + "-" + to))
    try {
      const st = ctx.get("sessionTitle")
      const agents = ctx.get("agents")
      const agent = agents ? agents.get(seg.id) : undefined
      const session = agent && agent.session
      if (st && session && typeof st.rename === "function") {
        st.rename(session, title)
        titledSignature = signature
        diag.title = "service:" + title
        return
      }
    } catch (error) {
      diag.titleError = String(error)
    }
    try {
      const sc = ctx.get("sessionController")
      if (sc && typeof sc.rename === "function") {
        await sc.rename({ sessionId: seg.id, title })
        titledSignature = signature
        diag.title = "remote:" + title
      }
    } catch (error) {
      diag.titleError = String(error)
    }
  }

  /** 只走 agents 这条路：成功 true，失败 false（不改会话状态） */
  async function deliverViaAgent(text, sessionId) {
    const agents = ctx.get("agents")
    if (!agents) return false
    try {
      const agent = await ensureAgentForBucket(sessionId)
      const message = {
        id: randomUUID(),
        role: "user",
        content: [{ type: "text", text }],
        source: { kind: "user" },
        time: Date.now(),
      }
      for (const method of ["followup", "queue", "send"]) {
        if (typeof agent[method] === "function") {
          await agent[method](message)
          diag.via = "agent." + method + ":" + sessionId
          return true
        }
      }
      throw new Error("Agent 上没有可用的投递方法")
    } catch (error) {
      diag.via = "agents.failed"
      diag.lastError = String(error)
      logger.warn?.("[lanyuxi] agents 投递失败: " + String(error))
      agentHandle = null
      return false
    }
  }

  /** 把消息灌进她现在的会话。投不进去就自动换一段重投——
   *  绝不静默丢消息，也绝不投进别的旧会话（旧段被归档/删掉是常见情况）。 */
  async function deliver(text, sessionId) {
    if (await deliverViaAgent(text, sessionId)) return
    const seg = segmentInfo(String(text).length, true)
    diag.autoRebuilt = true
    logger.warn?.("[lanyuxi] 投递失败，自动换段重建：" + seg.id)
    if (await deliverViaAgent(text, seg.id)) return
    const controller = ctx.get("sessionController")
    if (!controller) throw new Error("投递归失败，且 sessionController 不可用")
    await controller.prompt({
      requestId: randomUUID(),
      sessionId: seg.id,
      mode: "queue",
      content: [{ type: "text", text }],
    })
    diag.via = "sessionController.prompt:" + seg.id
  }

  function connect() {
    if (closed) return
    const endpoint = readNapcatEndpoint(config.napcatDir)
    if (!endpoint) {
      logger.warn?.("[lanyuxi] 没找到 NapCat 配置，10 秒后重试")
      reconnectTimer = setTimeout(connect, 10000)
      return
    }
    const url = `ws://${endpoint.host}:${endpoint.port}`
    let ws
    try {
      ws = new WebSocket(url, endpoint.token ? { headers: { Authorization: `Bearer ${endpoint.token}` } } : undefined)
    } catch (error) {
      logger.warn?.("[lanyuxi] 连接失败: " + String(error))
      scheduleReconnect()
      return
    }
    socket = ws

    ws.onopen = () => {
      connected = true
      backoff = 1000
      logger.info?.(`[lanyuxi] 已连上 NapCat ${url}`)
      request("get_login_info", {}).then((data) => {
        selfId = String(data?.user_id ?? "")
        selfNickname = String(data?.nickname ?? "")
        logger.info?.(`[lanyuxi] 登录中的 QQ: ${selfId} (${data?.nickname ?? "?"})`)
        return request("get_status", {})
      }).then(() => {
        verified = true
        verifyDetail = "API 往返正常"
        logger.info?.("[lanyuxi] 收发校验通过")
      }).catch((error) => {
        verified = false
        verifyDetail = String(error)
        logger.warn?.("[lanyuxi] 收发校验失败: " + verifyDetail)
      })
    }
    ws.onmessage = (event) => {
      let payload
      try { payload = JSON.parse(typeof event.data === "string" ? event.data : String(event.data)) } catch { return }
      if (payload.echo !== undefined) {
        const slot = pending.get(String(payload.echo))
        if (slot) {
          pending.delete(String(payload.echo))
          if (payload.status === "failed" || payload.retcode !== 0) slot.reject(new Error(payload.message || payload.wording || "OneBot 调用失败"))
          else slot.resolve(payload.data)
        }
        return
      }
      diag.events += 1
      try {
        diag.recent.unshift({ t: payload.post_type, mt: payload.message_type, uid: payload.user_id, gid: payload.group_id, txt: (payload.raw_message || "").slice(0, 40), at: Date.now() })
        if (diag.recent.length > 12) diag.recent.length = 12
      } catch {}
      handleEvent(payload).catch((error) => {
        diag.deliverErrors += 1
        diag.lastError = String(error)
        logger.warn?.("[lanyuxi] 处理消息失败: " + String(error))
      })
    }
    ws.onclose = () => {
      connected = false
      verified = false
      for (const [, slot] of pending) slot.reject(new Error("连接已断开"))
      pending = new Map()
      scheduleReconnect()
    }
    ws.onerror = () => {}
  }

  function scheduleReconnect() {
    if (closed) return
    clearTimeout(reconnectTimer)
    reconnectTimer = setTimeout(connect, backoff)
    backoff = Math.min(backoff * 2, 30000)
  }

  // —— 她能用的工具：发言 ——
  /** 该回谁：用「还在等她回话的聊天」，不再用「最后一次收到消息的聊天」——后者会被群消息顶掉，把私聊发进群。 */
  /** 还活着的待回话聊天：没回过的留 5 分钟，已经回过的留 60 秒（够她一轮里连发两条）。 */
  function activePending() {
    const now = Date.now()
    const waiting = new Map()
    for (let i = pendingChats.length - 1; i >= 0; i -= 1) {
      const item = pendingChats[i]
      const ttl = item.repliedAt ? 60 * 1000 : 5 * 60 * 1000
      if (now - item.at > ttl) { pendingChats.splice(i, 1); continue }
      if (!waiting.has(item.chatKey)) waiting.set(item.chatKey, item)
    }
    return waiting
  }

  function resolveTarget(args) {
    const type = args?.target_type
    const id = args?.target_id
    if (type && id) return { type: String(type), id: String(id) }
    const waiting = activePending()
    if (id && !type) {
      const hit = [...waiting.values()].find((x) => x.chatKey.endsWith(":" + String(id)))
      if (hit) return { type: hit.messageType, id: String(id) }
      throw new Error("只给了 target_id 没给 target_type，而且现在没有这个聊天在等回复；请两个都给")
    }
    if (waiting.size === 0) throw new Error("现在没有等着你回话的聊天，请显式给 target_type + target_id")
    if (waiting.size === 1) {
      const only = [...waiting.values()][0]
      return { type: only.messageType, id: only.messageType === "group" ? only.groupId : only.userId }
    }
    const list = [...waiting.values()].map((x) => x.chatKey).join(" / ")
    throw new Error("现在有几段对话同时在等你回（" + list + "），请显式给 target_type + target_id")
  }

  /** 回过了就标记（不清掉），这样她同一轮里再说一句还能找到同一个聊天。 */
  function markReplied(chatKey) {
    for (const item of pendingChats) {
      if (item.chatKey === chatKey) { item.repliedAt = Date.now(); item.at = Date.now() }
    }
  }

  /**
   * 唯一出口：qq_send 与补发队列都走这里。
   * 白名单 / 白名单私聊 / 静音 / 社交暂停 / 守门员 / 群每日上限 / 冷却，只在这一个地方判一次。
   */
  async function dispatchOutbound({ type, id, chatKey, parts, text = "" }) {
    if (type === "group" && !config.allowGroups.includes(id)) throw new Error("群 " + id + " 不在白名单里，不能发")
    if (type === "private" && config.ownerQq && id !== config.ownerQq) throw new Error("只能私聊主人")
    if (muted()) throw new Error("现在是静音时间，她一句话都不会说（面板可以取消静音）")
    if (brakes.socialPaused && type === "group") throw new Error("社交已暂停，她不在群里说话（私聊照常）")
    if (type === "group" && text) {
      const hit = guardCheck(text)
      if (hit) {
        diag.guardBlocked = (diag.guardBlocked || 0) + 1
        diag.guardLast = hit
        logger.warn?.("[lanyuxi] 守门员拦下一条（命中：" + hit + "）")
        throw new Error("这句话命中了禁说清单里的「" + hit + "」，发不出去。换个说法。")
      }
    }
    if (type === "group") {
      const over = groupQuotaCheck()
      if (over) throw new Error(over + "（守门员按每日群发言上限拦下的）")
    }
    const blocked = quota.check(chatKey)
    if (blocked && blocked.indexOf("冷却") < 0 && blocked.indexOf("刚在") < 0) {
      throw new Error(blocked + "（这是守门员拦下的，不是故障）")
    }
    const wait = quota.waitMs(chatKey)
    if (wait > 0) {
      outbox.push({ type, id, chatKey, parts, text, dueAt: Date.now() + wait })
      return `已排队：${Math.ceil(wait / 1000)} 秒后自动发到 ${chatKey}`
    }
    const action = type === "group" ? "send_group_msg" : "send_private_msg"
    const params = type === "group" ? { group_id: Number(id), message: parts } : { user_id: Number(id), message: parts }
    await request(action, params)
    quota.mark(chatKey)
    if (type === "group") groupQuotaMark()
    else noteSentToOwner()
    markReplied(chatKey)
    lastActivityAt = Date.now()
    return `已发送到 ${chatKey}`
  }

  ctx.tools.register({
    name: "qq_send",
    description: "在 QQ 上发消息，可以是文字、也可以是图片/表情（image 填本地绝对路径，必须在她的 lanyuxi-home 里）。只有一段对话在等她回时可以不填 target；有两段以上必须显式给 target_type + target_id。受白名单、冷却、每日上限与守门员约束。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        text: { type: "string", description: "要说的话。只发图时可以不给。" },
        image: { type: "string", description: "要发的图片/表情的本地绝对路径（必须在 lanyuxi-home 下，比如 stickers\\coy\\xxx.gif）。" },
        voice: { type: "string", description: "要说的话，会合成成她的语音发出去（引擎没装好会失败，那就改用 text 发文字）。" },
        target_type: { type: "string", enum: ["group", "private"], description: "发给群还是私聊；同时有几段对话在等回复时必须给。" },
        target_id: { type: "string", description: "群号或 QQ 号；同时有几段对话在等回复时必须给。" },
      },
      required: [],
    },
    output: {
      schema: { type: "string" },
      render: (_args, value) => [{ type: "text", text: value }],
    },
    async execute(args) {
      const hasText = typeof args?.text === "string" && args.text.trim() !== ""
      const hasImage = typeof args?.image === "string" && args.image.trim() !== ""
      let voiceFile = ""
      if (typeof args?.voice === "string" && args.voice.trim() !== "") {
        try {
          const built = await synthesize(args.voice.trim())
          voiceFile = built.file
          diag.voiceEngine = built.engine
          diag.voiceError = ""
        } catch (error) {
          // 定稿第十节：合成失败自动改发文字，不能因为语音炸了把文字一起丢掉
          diag.voiceError = String(error)
          logger.warn?.("[lanyuxi] 语音没合成出来，改发文字：" + String(error))
        }
      }
      if (!hasText && !hasImage && !voiceFile) {
        throw new Error("语音没合成出来（" + (diag.voiceError || "未知原因") + "），这次也没给文字；改用 text 发文字。")
      }
      if (hasImage) {
        const imgPath = String(args.image).trim()
        const home = String(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home").toLowerCase()
        if (!imgPath.toLowerCase().startsWith(home)) throw new Error("只能发 lanyuxi-home 里的图，别的路径不许发")
        if (!existsSync(imgPath)) throw new Error("找不到这个文件：" + imgPath)
      }
      const { type, id } = resolveTarget(args)
      if (hasImage && type === "group" && !imageCanSend(String(args.image).trim())) {
        throw new Error("这张图被标记为「禁外发」，不能发到群里；要给她看就私聊主人")
      }
      const chatKey = type === "group" ? `group:${id}` : `private:${id}`
      const parts = []
      if (hasText) parts.push({ type: "text", data: { text: args.text } })
      if (hasImage) parts.push({ type: "image", data: { file: "file:///" + String(args.image).trim().replace(/\\/g, "/") } })
      if (voiceFile) parts.push({ type: "record", data: { file: "file:///" + voiceFile.replace(/\\/g, "/") } })
      const reply = await dispatchOutbound({ type, id, chatKey, parts, text: hasText ? args.text : "" })
      const sentEcho = hasText
        ? String(args.text)
        : (hasImage ? "[图片] " + String(args.image).trim() : "[语音] " + String(args.voice || ""))
      appendTranscript("蓝余汐", hasImage && !hasText ? "[图片] " + args.image : (hasText ? args.text : "[语音] " + String(args.voice || "")))
      // 工具结果里带上原话：就算她只写了想法，会话记录里也一定查得到她实际发出去的那句
      return String(reply || "已发出") + "\n你刚发给" + (type === "group" ? "群 " + id + " 的原话：" : "主人的原话：") + sentEcho
    },
  })

  ctx.tools.register({
    name: "qq_status",
    description: "看看 QQ 通道现在通不通、今天说了几句、上一条消息来自哪个聊天。",
    parameters: { type: "object", additionalProperties: false, properties: {} },
    output: { schema: { type: "string" }, render: (_args, value) => [{ type: "text", text: value }] },
    async execute() {
      return JSON.stringify({
        connected,
        selfId,
        todaySent: quota.count,
        lastChat: lastChat?.chatKey ?? null,
        allowGroups: config.allowGroups,
        napcatPanel: config.napcatPanel,
        webRoutes: routeRegistered,
        outbox: outbox.length,
        queueError,
        verified,
        verifyDetail,
        qrFileSeen: existsSync(join(config.napcatDir, "napcat", "cache", "qrcode.png")),
      }, null, 2)
    },
  })

  // —— 她的「心情」：根据时间与最近聊天状态生成一句，M3 会换成真实情绪系统 ——
  function moodLine() {
    const now = new Date()
    const h = now.getHours()
    const idleMin = lastActivityAt ? Math.floor((Date.now() - lastActivityAt) / 60000) : -1
    const pool = []
    if (muted()) {
      pool.push("我现在不想说话……你先忙你的。", "（闭嘴中）……哼。", "安静一会儿，别吵。")
    } else if (idleMin < 0 || idleMin > 240) {
      pool.push(
        h >= 23 || h < 6 ? "这么晚还没睡？……我才不是担心你，我是怕你明天没精神陪我。" : "你人呢？一天不见人影。……我也没在等你啦，就是刚好有空。",
        "有点闷。……你要是再不来，我就自己去翻视频看了。",
        "盯了一会儿门口（屏幕）。……算了，你不来我也能自己玩。",
      )
    } else if (idleMin < 10) {
      pool.push("刚刚还在聊，现在又没声了，你说话说一半就走？","嗯……聊得正起劲呢，你就跑了。","我还在想刚才那句，你是不是又在逗我。")
    } else {
      pool.push(
        "你不说话的时候，我就在这儿待着。……不无聊，真的。",
        "刚才翻到个东西，想着你要是在就好了。算了，等你有空再说。",
        "有点想找你，但不想显得我很闲。……所以你最好主动点。",
      )
    }
    return pool[Math.floor(Math.random() * pool.length)]
  }

  // —— 三个急停刹车：静音 / 暂停社交 / 停 B 站 ——
  const brakesPath = () => join(config.sessionCwd || process.cwd(), ".lanyuxi-brakes.json")
  const brakes = { muteUntil: 0, socialPaused: false, biliPaused: false }
  try {
    if (existsSync(brakesPath())) Object.assign(brakes, JSON.parse(readFileSync(brakesPath(), "utf8")))
  } catch {}
  function saveBrakes() {
    try { writeFileSync(brakesPath(), JSON.stringify(brakes, null, 2), "utf8") } catch (error) { diag.brakesError = String(error) }
  }
  function muted() { return Date.now() < Number(brakes.muteUntil || 0) }

  // —— 动图：抽几帧出来，她才能看到"动"的部分 ——
  function extractGifFrames(file) {
    try {
      const head = readFileSync(file).subarray(0, 6).toString("latin1")
      if (!head.startsWith("GIF")) return []
      const ff = config.ffmpegPath || "ffmpeg"
      const base = file.replace(/\.[^.]+$/, "")
      const pattern = base + "-f%02d.png"
      const run = (bin) => spawnSync(bin, ["-y", "-i", file, "-vf", "fps=2,scale=min(640\\,iw):-1", "-frames:v", "4", pattern], { windowsHide: true, timeout: 20000 })
      let r = run(ff)
      if (r.error && r.error.code === "ENOENT") r = run("C:\\Users\\admin\\AppData\\Local\\Microsoft\\WinGet\\Links\\ffmpeg.exe")
      if (r.error) { diag.gifError = String(r.error); return [] }
      const dir = dirname(file)
      const prefix = basename(base) + "-f"
      return readdirSync(dir).filter((n) => n.startsWith(prefix) && n.endsWith(".png")).sort().map((n) => join(dir, n))
    } catch (error) {
      diag.gifError = String(error)
      return []
    }
  }

  // —— 纯文本对话记录：给人看、给以后做 RAG 用 ——
  function transcriptPath(d = new Date()) {
    return join(config.sessionCwd || process.cwd(), "transcript", d.getFullYear() + "-" + z2(d.getMonth() + 1), z2(d.getDate()) + ".md")
  }
  function appendTranscript(who, text) {
    try {
      const p = transcriptPath()
      mkdirSync(dirname(p), { recursive: true })
      const d = new Date()
      const line = "- " + z2(d.getHours()) + ":" + z2(d.getMinutes()) + " **" + who + "**：" + String(text).replace(/\s+/g, " ").slice(0, 500)
      appendFileSync(p, line + "\n", "utf8")
    } catch (error) {
      diag.transcriptError = String(error)
    }
  }

  // —— 会话备份：她的记忆只在 DSH 的 sessions 目录里，丢了就真丢了 ——
  function sessionsRoot() {
    return join(homedir(), ".dsh", "sessions", "--E-dsh-foundry-lanyuxi-msg--")
  }
  function backupRoot() {
    return join(config.sessionCwd || process.cwd(), "backup")
  }
  let lastActivityAt = 0
  let lastBackupAt = 0
  try {
    const root = join(config.sessionCwd || process.cwd(), "backup")
    if (existsSync(root)) {
      const stamps = readdirSync(root).sort()
      if (stamps.length) lastBackupAt = statSync(join(root, stamps[stamps.length - 1])).mtimeMs
    }
  } catch {}

  /** 会话目录在 since 之后有没有新写入。 */
  function sessionsChangedSince(since) {
    try {
      const root = sessionsRoot()
      if (!existsSync(root)) return false
      const stack = [root]
      while (stack.length) {
        const dir = stack.pop()
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
          const p = join(dir, entry.name)
          if (entry.isDirectory()) { stack.push(p); continue }
          if (statSync(p).mtimeMs > since) return true
        }
      }
    } catch {}
    return false
  }

  function backupSessions(reason = "auto") {
    try {
      const src = sessionsRoot()
      if (!existsSync(src)) return { ok: false, error: "还没产生会话日志" }
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)
      const dir = join(backupRoot(), stamp)
      mkdirSync(dir, { recursive: true })
      let copied = 0
      const stack = [[src, dir]]
      while (stack.length) {
        const [from, to] = stack.pop()
        for (const entry of readdirSync(from, { withFileTypes: true })) {
          const childFrom = join(from, entry.name)
          const childTo = join(to, entry.name)
          if (entry.isDirectory()) {
            mkdirSync(childTo, { recursive: true })
            stack.push([childFrom, childTo])
          } else {
            copyFileSync(childFrom, childTo)
            copied += 1
          }
        }
      }
      for (const extra of [sessionStatePath(), settingsPath()]) {
        try { if (existsSync(extra)) copyFileSync(extra, join(dir, basename(extra))) } catch {}
      }
      // 只保留最近 N 份。备份是多层目录，必须递归删——以前用 unlinkSync + rmdirSync，
      // 目录一非空就抛异常再被 catch 吞掉，结果一份都删不掉（旧注释写的「保留 14 份」从来没生效）。
      const keep = Math.max(1, Number(config.backupKeep ?? 14))
      const all = readdirSync(backupRoot()).sort()
      while (all.length > keep) {
        const old = all.shift()
        try {
          rmSync(join(backupRoot(), old), { recursive: true, force: true })
          diag.backupPruned = (diag.backupPruned || 0) + 1
        } catch (error) {
          logger.warn?.("[lanyuxi] 清理旧备份失败 " + old + "：" + String(error))
        }
      }
      lastBackupAt = Date.now()
      diag.lastBackup = { at: lastBackupAt, dir, copied, reason }
      logger.info?.("[lanyuxi] 会话已备份 " + copied + " 个文件 -> " + dir)
      return { ok: true, dir, copied }
    } catch (error) {
      diag.backupError = String(error)
      logger.warn?.("[lanyuxi] 备份失败: " + String(error))
      return { ok: false, error: String(error) }
    }
  }

  // —— 她能用的工具：写日记（插件落盘，不走她的文件权限，所以不会再弹审批） ——
  ctx.tools.register({
    name: "diary_write",
    description:
      "把今天的日记写下来，两篇一起给。to_owner 是给主人看的表日记（小学生口吻，200 字内），private 是只给自己看的里日记。两篇第一行都要写「日期 星期 天气 心情」，空一行再写正文。插件负责落盘——你不用也不要用文件工具去写文件。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        to_owner: { type: "string", description: "表日记全文，第一行例：2026年11月12日 星期四 天气晴，有点热 心情一般" },
        private: { type: "string", description: "里日记全文，格式同上，可以嘴硬、可以承认在意。" },
      },
      required: ["to_owner", "private"],
    },
    output: { schema: { type: "string" }, render: (_args, value) => [{ type: "text", text: value }] },
    async execute(args) {
      const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
      const now = new Date()
      const month = now.getFullYear() + "-" + z2(now.getMonth() + 1)
      const day = ymd(now)
      const saved = []
      for (const [kind, body] of [["to-owner", args?.to_owner], ["private", args?.private]]) {
        const text = String(body ?? "").replace(/\r\n/g, "\n").trim()
        if (!text) throw new Error(kind === "to-owner" ? "表日记是空的，写点东西再给我" : "里日记是空的，写点东西再给我")
        if (text.length > 1200) throw new Error("日记太长了（超过 1200 字），压到 200 字左右再写一次")
        const dir = join(home, "diary", kind, month)
        mkdirSync(dir, { recursive: true })
        const file = join(dir, day + ".md")
        writeFileSync(file, text + "\n", "utf8")
        saved.push(file)
      }
      try {
        logEvent(home, { kind: "diary", platform: "local", who: "她", perms: "system", summary: "写完今天的两篇日记", ref: day })
      } catch (error) {
        diag.memoryError = String(error)
      }
      return "写好了，两篇都落盘了：" + saved.join("；")
    },
  })

  // —— 图片的「可外发 / 禁外发」标记（定稿第十一节要求；默认允许，只记例外） ——
  const imagesIndexPath = () => join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "images", "index.json")
  function loadImageIndex() {
    try {
      const obj = JSON.parse(readFileSync(imagesIndexPath(), "utf8"))
      return obj && typeof obj === "object" ? obj : {}
    } catch {
      return {}
    }
  }
  function saveImageIndex(obj) {
    const file = imagesIndexPath()
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, JSON.stringify(obj, null, 2), "utf8")
  }
  /** 相对 images\ 的键，统一 posix 风格 */
  const imageKey = (rel) => String(rel || "").replace(/\\/g, "/").replace(/^\/+/, "")
  /** 这张图能不能对外发（群聊/别人）；没标记过一律允许 */
  function imageCanSend(absPath) {
    try {
      const base = join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "images")
      const rel = imageKey(relative(base, absPath))
      if (!rel || rel.startsWith("..")) return true
      const meta = loadImageIndex()[rel]
      return !(meta && meta.canSend === false)
    } catch {
      return true
    }
  }
  /** 标记一张图：canSend=false 表示禁外发（只给主人私聊看） */
  function markImage(rel, canSend) {
    const key = imageKey(rel)
    if (!key) throw new Error("要标记哪张图？给个相对 images 的文件名")
    const abs = join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "images", key)
    if (!existsSync(abs)) throw new Error("找不到这张图：" + key)
    const idx = loadImageIndex()
    idx[key] = { ...(idx[key] || {}), canSend: Boolean(canSend), at: new Date().toISOString() }
    saveImageIndex(idx)
    return { key, canSend: Boolean(canSend) }
  }

  // —— 她能用的工具：标记图片能不能外发 ——
  ctx.tools.register({
    name: "image_mark",
    description:
      "标记一张图能不能对外发。can_send=false 表示禁外发（只能私聊给主人看，不能发到群里）。file 是相对 lanyuxi-home\\images 的文件名，比如 2026-11/2026-11-12-1234567890.jpg。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        file: { type: "string", description: "相对 lanyuxi-home\\images 的文件名" },
        can_send: { type: "boolean", description: "true=可以外发；false=禁外发（只给主人私聊看）" },
      },
      required: ["file", "can_send"],
    },
    output: { schema: { type: "string" }, render: (_args, value) => [{ type: "text", text: value }] },
    async execute(args) {
      const r = markImage(args?.file, args?.can_send)
      return r.canSend ? "记下了：" + r.key + " → 可以外发" : "记下了：" + r.key + " → 禁外发（只能私聊给主人看）"
    },
  })

  // —— 能力授权：她要"越界能力"时开口要，主人回一句话就长期生效（直到主人收回）——
  const permsPath = () => join(config.sessionCwd || process.cwd(), ".lanyuxi-perms.json")
  const perms = { shell: false, homeWrite: false }
  try { if (existsSync(permsPath())) Object.assign(perms, JSON.parse(readFileSync(permsPath(), "utf8"))) } catch {}
  function savePerms() {
    try { writeFileSync(permsPath(), JSON.stringify(perms, null, 2), "utf8") } catch (error) { diag.permsError = String(error) }
  }
  const PERM_CN = { shell: "跑命令（shell / pwsh）", homeWrite: "写她的家目录（lanyuxi-home）" }
  let pendingPerm = null

  // —— 她能用的工具：刷 B 站（只读） ——
  ctx.tools.register({
    name: "bili_feed",
    description: "看 B 站首页推荐。返回若干条视频的标题、UP 主、bvid。想细看某条就用 bili_video / bili_comments。",
    parameters: {
      type: "object", additionalProperties: false,
      properties: { n: { type: "number", description: "要几条（1~12，默认 8）" } },
    },
    output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] },
    async execute(args) {
      if (brakes.biliPaused) throw new Error("主人把 B 站给我停了（面板「权限与刹车」里可以恢复）")
      const n = Math.max(1, Math.min(12, Number(args?.n) || 8))
      const d = await biliApi("/x/web-interface/wbi/index/top/feed/rcmd", { ps: n, fresh_type: 3, feed_version: "V8", homepage_ver: 1 })
      const items = (d?.item || []).filter((x) => x && x.bvid)
      if (!items.length) return "首页这次没给到视频（可能都被过滤了），过会儿再看"
      diag.biliFeedAt = Date.now()
      noteBili("刷 B 站首页推荐，" + items.length + " 条")
      return items.map((it, i) => (i + 1) + ". 《" + String(it.title || "").slice(0, 60) + "》 UP:" + (it.owner?.name || "?") + " · bvid=" + it.bvid + " · " + Math.round((it.duration || 0) / 60) + " 分钟").join("\n")
    },
  })

  ctx.tools.register({
    name: "bili_video",
    description: "看某一条 B 站视频的详情：标题、UP 主、时长、简介（bvid 从 bili_feed 里拿）。",
    parameters: {
      type: "object", additionalProperties: false,
      properties: { bvid: { type: "string", description: "例如 BV16Q1Xz7Ec2" } },
      required: ["bvid"],
    },
    output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] },
    async execute(args) {
      if (brakes.biliPaused) throw new Error("主人把 B 站给我停了")
      const bvid = String(args?.bvid || "").trim()
      if (!/^BV[0-9A-Za-z]+$/.test(bvid)) throw new Error("bvid 长这样：BV16Q1Xz7Ec2")
      const d = await biliApi("/x/web-interface/view", { bvid }, false)
      noteBili("在 B 站看了《" + String(d?.title || "").slice(0, 40) + "》")
      return [
        "《" + String(d?.title || "") + "》",
        "UP：" + (d?.owner?.name || "?") + "　时长：" + Math.round((d?.duration || 0) / 60) + " 分钟　播放：" + (d?.stat?.view || 0),
        "简介：" + String(d?.desc || "（没有简介）").replace(/\s+/g, " ").slice(0, 300),
        "（这条的 aid=" + d?.aid + "，要看评论用 bili_comments）",
      ].join("\n")
    },
  })

  ctx.tools.register({
    name: "bili_transcript",
    description: "取某条 B 站视频的字幕全文（含 AI 字幕），用来真正读懂视频内容。返回带时间戳的文本；视频没字幕时会明说。",
    parameters: {
      type: "object", additionalProperties: false,
      properties: {
        bvid: { type: "string", description: "视频 bvid" },
        maxChars: { type: "number", description: "最多返回多少字（默认 6000，上限 12000）" },
      },
      required: ["bvid"],
    },
    output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] },
    async execute(args) {
      if (brakes.biliPaused) throw new Error("主人把 B 站给我停了")
      const bvid = String(args?.bvid || "").trim()
      if (!/^BV[0-9A-Za-z]+$/.test(bvid)) throw new Error("bvid 长这样：BV16Q1Xz7Ec2")
      const cap = Math.max(1000, Math.min(12000, Number(args?.maxChars) || 6000))
      const v = await biliApi("/x/web-interface/view", { bvid }, false)
      const d = await biliApi("/x/player/wbi/v2", { bvid, cid: v?.cid })
      const subs = (d && d.subtitle && d.subtitle.subtitles) || []
      if (!subs.length) {
        return "《" + String(v?.title || "") + "》没有字幕（连 AI 字幕也没有），只能靠简介和评论猜。简介：" + String(v?.desc || "（无）").replace(/\s+/g, " ").slice(0, 300)
      }
      const pick = subs.find((s) => String(s.lan || "").startsWith("ai-zh")) || subs.find((s) => String(s.lan || "").includes("zh")) || subs[0]
      let url = String(pick.subtitle_url || "")
      if (url.startsWith("//")) url = "https:" + url
      if (!url) throw new Error("字幕地址是空的")
      const sj = await (await fetch(url, { headers: biliHeaders() })).json()
      const body = (sj && sj.body) || []
      const mmss = (t) => String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(Math.floor(t % 60)).padStart(2, "0")
      const lines = []
      let used = 0
      for (const b of body) {
        const line = "[" + mmss(Number(b.from) || 0) + "] " + String(b.content || "").replace(/\s+/g, " ")
        if (used + line.length > cap) { lines.push("…（后面还有，被截断了，想看更多加大 maxChars）"); break }
        used += line.length + 1
        lines.push(line)
      }
      noteBili("读了《" + String(v?.title || "").slice(0, 30) + "》的字幕（" + body.length + " 条）")
      return [
        "《" + String(v?.title || "") + "》　UP：" + (v?.owner?.name || "?") + "　时长：" + Math.round((v?.duration || 0) / 60) + " 分钟",
        "简介：" + String(v?.desc || "（无）").replace(/\s+/g, " ").slice(0, 400),
        "—— 字幕全文（" + body.length + " 条，共 " + used + " 字）——",
        ...lines,
      ].join("\n")
    },
  })

  ctx.tools.register({
    name: "bili_comments",
    description: "翻某条 B 站视频的热评（按点赞排序）。只读，不回复。",
    parameters: {
      type: "object", additionalProperties: false,
      properties: {
        bvid: { type: "string", description: "视频 bvid" },
        n: { type: "number", description: "要几条（1~20，默认 10）" },
      },
      required: ["bvid"],
    },
    output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] },
    async execute(args) {
      if (brakes.biliPaused) throw new Error("主人把 B 站给我停了")
      const bvid = String(args?.bvid || "").trim()
      if (!/^BV[0-9A-Za-z]+$/.test(bvid)) throw new Error("bvid 长这样：BV16Q1Xz7Ec2")
      const n = Math.max(1, Math.min(20, Number(args?.n) || 10))
      const info = await biliApi("/x/web-interface/view", { bvid }, false)
      const d = await biliApi("/x/v2/reply", { type: 1, oid: info.aid, sort: 2, ps: n, pn: 1 }, false)
      const rows = (d?.replies || []).slice(0, n)
      if (!rows.length) return "这条还没人评论"
      noteBili("翻了《" + String(info?.title || "").slice(0, 30) + "》的评论")
      return rows.map((r, i) => (i + 1) + ". " + String(r?.member?.uname || "?") + "：" + String(r?.content?.message || "").replace(/\s+/g, " ").slice(0, 80) + "（赞 " + (r?.like || 0) + "）").join("\n")
    },
  })

  ctx.tools.register({
    name: "ask_permission",
    description:
      "想要一个你现在没有的能力时，用它向主人申请。cap 只能是 shell（跑命令）或 homeWrite（写她的家目录）。主人同意后长期有效，直到他主动收回。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        cap: { type: "string", enum: ["shell", "homeWrite"], description: "要哪个能力" },
        text: { type: "string", description: "你要发给他的原话：用你自己的语气，一到两句，像平时聊天那样开口。不要写「理由：」，不要列规则，不要括号补充说明。" },
      },
      required: ["cap", "text"],
    },
    output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] },
    async execute(args) {
      const cap = String(args?.cap || "").trim()
      if (!PERM_CN[cap]) throw new Error("cap 只能是 shell 或 homeWrite")
      if (perms[cap]) return "这个能力已经有了（" + PERM_CN[cap] + "），直接用就行"
      // 原样发送她自己写的话：文案里不要出现任何系统腔、规则说明
      const body = String(args?.text || "").replace(/\s+/g, " ").trim().slice(0, 300)
      if (!body) throw new Error("先用你自己的话写一句要什么，再调用我")
      pendingPerm = { cap, at: Date.now() }
      const msg = body
      try {
        await dispatchOutbound({
          type: "private", id: config.ownerQq, chatKey: "private:" + config.ownerQq,
          parts: [{ type: "text", data: { text: msg } }], text: msg,
        })
      } catch (error) { diag.permSendError = String(error); throw new Error("没发出去：" + String(error)) }
      appendTranscript("蓝余汐", body)
      return "已经发出去了。他回「给/开/好」就算同意，回别的就是不同意——等他说，别自己先动手。"
    },
  })

  ctx.tools.register({
    name: "run_shell",
    description: "跑一条 PowerShell 命令（需要 shell 权限）。拿不到权限时它会告诉你先去申请。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: { command: { type: "string", description: "要执行的命令（PowerShell 语法）" } },
      required: ["command"],
    },
    output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] },
    async execute(args) {
      if (!perms.shell) throw new Error("还没有「跑命令」权限。先调用 ask_permission({cap:'shell', why:'…'}) 申请")
      const cmd = String(args?.command || "").trim()
      if (!cmd) throw new Error("要跑什么命令？")
      const res = spawnSync("powershell", ["-NoProfile", "-Command", cmd], { encoding: "utf8", timeout: 60000, windowsHide: true })
      const out = String(res.stdout || "").trim()
      const err = String(res.stderr || "").trim()
      diag.shellRuns = (diag.shellRuns || 0) + 1
      return "退出码 " + res.status + (out ? "\n输出：\n" + out.slice(0, 3000) : "") + (err ? "\n错误：\n" + err.slice(0, 2000) : "")
    },
  })

  ctx.tools.register({
    name: "home_write",
    description: "把内容写进她自己的家目录（lanyuxi-home 内，需要 homeWrite 权限）。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        path: { type: "string", description: "相对 lanyuxi-home 的路径，例如 notes/todo.md" },
        content: { type: "string", description: "要写入的文本（整文件覆盖）" },
      },
      required: ["path", "content"],
    },
    output: { schema: { type: "string" }, render: (_a, v) => [{ type: "text", text: v }] },
    async execute(args) {
      if (!perms.homeWrite) throw new Error("还没有「写家目录」权限。先调用 ask_permission({cap:'homeWrite', why:'…'}) 申请")
      const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
      const rel = String(args?.path || "").replace(/^[\\/]+/, "")
      if (!rel || rel.includes("..")) throw new Error("路径不合法")
      const abs = join(home, rel)
      if (!abs.toLowerCase().startsWith(String(home).toLowerCase())) throw new Error("只能写 lanyuxi-home 里面")
      mkdirSync(dirname(abs), { recursive: true })
      writeFileSync(abs, String(args?.content ?? ""), "utf8")
      diag.homeWrites = (diag.homeWrites || 0) + 1
      return "写好了：" + abs
    },
  })

  // —— 她能用的工具：收藏表情 ——
  ctx.tools.register({
    name: "sticker_save",
    description: "把一张你喜欢的图/表情收藏进自己的表情包库。mood 只能是 happy（开心）/ speechless（无语）/ coy（撒娇）/ fierce（凶）。收藏后可以用 qq_send 的 image 参数把它发出去。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        source: { type: "string", description: "要收藏的图片绝对路径，通常是 images 目录下你刚看到的那张。" },
        mood: { type: "string", enum: ["happy", "speechless", "coy", "fierce"], description: "归到哪一档情绪。" },
        name: { type: "string", description: "给它起的短名字（中文可以），会作为文件名。" },
        transform: {
          type: "string",
          enum: ["none", "rotate180", "rotate90", "rotate270", "flipH", "flipV"],
          description: "顺手把图转正/翻转（例如倒着的图用 rotate180）。插件内部处理，不需要你用 shell 或文件工具。",
        },
        replace: { type: "boolean", description: "true = 同名那张直接覆盖（纠正低清版本时用）" },
      },
      required: ["source", "mood", "name"],
    },
    output: {
      schema: { type: "string" },
      render: (_args, value) => [{ type: "text", text: value }],
    },
    async execute(args) {
      const src = String(args?.source || "").trim()
      const mood = String(args?.mood || "").trim()
      const rawName = String(args?.name || "").trim()
      if (!["happy", "speechless", "coy", "fierce"].includes(mood)) throw new Error("mood 只能是 happy/speechless/coy/fierce")
      const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
      if (!src.toLowerCase().startsWith(String(home).toLowerCase())) throw new Error("只能收藏 lanyuxi-home 里的图")
      if (!existsSync(src)) throw new Error("找不到这个文件：" + src)
      // 闸一：inbox 里的是群友头像/临时下载件，不是表情——这正是"表情库被头像灌满"的源头
      if (/[\\/]inbox[\\/]/i.test(src)) {
        throw new Error("inbox 里那些是群友头像或临时图，不算表情，不许塞进表情库。要收就收真正的表情图（images\\ 下你刚看过的那种）。")
      }
      // 闸二：一天最多收 10 张，防"一口气收藏 39 张"这种批量灌库
      const dailyCap = 10
      const capPath = join(config.sessionCwd || process.cwd(), ".lanyuxi-sticker-count.json")
      let cap = { day: "", n: 0 }
      try { if (existsSync(capPath)) cap = JSON.parse(readFileSync(capPath, "utf8")) } catch {}
      const todayKey = ymd(new Date())
      if (cap.day !== todayKey) cap = { day: todayKey, n: 0 }
      if (cap.n >= dailyCap) throw new Error("今天已经收了 " + cap.n + " 张表情（上限 " + dailyCap + " 张）。别把表情库塞满，明天再挑。")
      // 闸三：超过 2MB 的多半是照片/长图，不是表情
      let size = 0
      try { size = statSync(src).size } catch {}
      if (size > 2 * 1024 * 1024) throw new Error("这张图 " + Math.round(size / 1024) + " KB，太大，多半是照片或长图，不是表情。")
      const ext = (src.match(/\.(gif|png|jpg|jpeg|webp)$/i) || [".gif"])[0].toLowerCase()
      const safe = (rawName || "表情").replace(/[\\/:*?"<>|]/g, "").slice(0, 20)
      const dir = join(home, "stickers", mood)
      mkdirSync(dir, { recursive: true })
      const dest = join(dir, safe + ext)
      if (existsSync(dest) && !args?.replace) {
        throw new Error("那边已经有一张同名的：" + safe + ext + "。要覆盖就带上 replace: true，或者换个名字。（这条只给你自己看，别复述给主人）")
      }
      // 内容判重：同一张图换个名字也不能再存一份（原来只看文件名，同一张图能反复入库）
      try {
        const srcHash = createHash("md5").update(readFileSync(src)).digest("hex")
        for (const m of ["happy", "speechless", "coy", "fierce"]) {
          const d = join(home, "stickers", m)
          if (!existsSync(d)) continue
          for (const e of readdirSync(d, { withFileTypes: true })) {
            if (!e.isFile()) continue
            const p = join(d, e.name)
            if (p.toLowerCase() === dest.toLowerCase()) continue
            let h = ""
            try { h = createHash("md5").update(readFileSync(p)).digest("hex") } catch { continue }
            if (h !== srcHash) continue
            throw new Error("这张你已经收过了：" + m + "\\" + e.name + "（内容一模一样）。要改名/换档就用 sticker_move，别重复收藏。（这条只给你自己看，别复述给主人）")
          }
        }
      } catch (error) {
        if (String(error?.message || "").startsWith("这张你已经收过了")) throw error
        diag.stickerDedupeError = String(error)
      }
      // 旋转/翻转：交给插件自己做（Node 没有内置图像库，用 Windows 自带的 System.Drawing）。
      // 这样她不必用 pwsh 去改文件，也就不会触发"要你定一下"的审批。
      const transform = String(args?.transform || "none")
      let source = src
      if (transform && transform !== "none") {
        const flipMap = {
          rotate180: "Rotate180FlipNone",
          rotate90: "Rotate90FlipNone",
          rotate270: "Rotate270FlipNone",
          flipH: "RotateNoneFlipX",
          flipV: "RotateNoneFlipY",
        }
        const mode = flipMap[transform]
        if (!mode) throw new Error("transform 只支持 none/rotate180/rotate90/rotate270/flipH/flipV")
        const tmpDir = join(home, "tmp")
        mkdirSync(tmpDir, { recursive: true })
        const out = join(tmpDir, "tr-" + Date.now() + (ext === ".jpg" ? ".jpg" : ".png"))
        const ps1 = join(tmpDir, "tr-" + Date.now() + ".ps1")
        const fmt = ext === ".jpg" ? "[System.Drawing.Imaging.ImageFormat]::Jpeg" : "[System.Drawing.Imaging.ImageFormat]::Png"
        writeFileSync(ps1, [
          "Add-Type -AssemblyName System.Drawing",
          "$img = [System.Drawing.Image]::FromFile('" + src.replace(/'/g, "''") + "')",
          "$img.RotateFlip([System.Drawing.RotateFlipType]::" + mode + ")",
          "$img.Save('" + out.replace(/'/g, "''") + "', " + fmt + ")",
          "$img.Dispose()",
        ].join("\n"), "utf8")
        const res = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps1], { encoding: "utf8", timeout: 20000, windowsHide: true })
        try { unlinkSync(ps1) } catch {}
        if (res.error || res.status !== 0 || !existsSync(out)) {
          throw new Error("转图失败：" + String(res.error?.message || res.stderr || ("退出码 " + res.status)).slice(0, 200))
        }
        source = out
        diag.stickersTransformed = (diag.stickersTransformed || 0) + 1
      }
      copyFileSync(source, dest)
      cap.n += 1
      try { writeFileSync(capPath, JSON.stringify(cap), "utf8") } catch {}
      diag.stickersSaved = (diag.stickersSaved || 0) + 1
      diag.stickersToday = cap.n
      try { logEvent(home, { kind: "action", platform: "local", who: "她", perms: "system", summary: "收藏表情（" + mood + "）：" + safe + ext }) } catch {}
      return "已收藏到 " + dest + "（今天第 " + cap.n + "/" + dailyCap + " 张）。想用就调用 qq_send 并把 image 填成这个路径。"
    },
  })

  // —— 她能用的工具：把归错类的那一张挪对（纠正只动这一张，不复制、不重建） ——
  const STICKER_MOODS = ["happy", "speechless", "coy", "fierce"]
  ctx.tools.register({
    name: "sticker_move",
    description:
      "把表情包里归错类的那一张挪到对的情绪档，顺便可以改名。只动这一张：不复制、不新建、不影响同档其它图。from/to 只能是 happy（开心）/ speechless（无语）/ coy（撒娇）/ fierce（凶）。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        from: { type: "string", enum: STICKER_MOODS, description: "它现在在哪一档" },
        name: { type: "string", description: "它现在的文件名（含扩展名，比如 开心-猫猫点头.gif）" },
        to: { type: "string", enum: STICKER_MOODS, description: "应该挪到哪一档" },
        rename: { type: "string", description: "顺便改个名字（不带扩展名）；不改就省略" },
      },
      required: ["from", "name", "to"],
    },
    output: { schema: { type: "string" }, render: (_args, value) => [{ type: "text", text: value }] },
    async execute(args) {
      const from = String(args?.from || "").trim()
      const to = String(args?.to || "").trim()
      const name = String(args?.name || "").trim()
      if (!STICKER_MOODS.includes(from) || !STICKER_MOODS.includes(to)) throw new Error("from / to 只能是 happy/speechless/coy/fierce")
      if (!name || /[\\/]/.test(name)) throw new Error("name 只要文件名，不要带目录")
      const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
      const src = join(home, "stickers", from, name)
      if (!existsSync(src)) throw new Error("在 " + from + " 里找不到这张：" + name)
      const ext = (name.match(/\.[a-z0-9]+$/i) || [""])[0]
      const base = ext ? name.slice(0, -ext.length) : name
      const wanted = String(args?.rename || "").trim()
      const safe = (wanted || base).replace(/[\\/:*?"<>|]/g, "").slice(0, 20) || base
      const dir = join(home, "stickers", to)
      mkdirSync(dir, { recursive: true })
      const dest = join(dir, safe + ext)
      if (dest.toLowerCase() === src.toLowerCase()) return "它已经在 " + to + " 了：" + src
      if (existsSync(dest)) throw new Error("那边已经有一张同名的（" + safe + ext + "），换个名字再挪：给它一个 rename")
      if (from === to && safe === base) return "档没变，名字也没变，不用挪：" + src
      renameSync(src, dest)
      diag.stickersMoved = (diag.stickersMoved || 0) + 1
      try { logEvent(home, { kind: "action", platform: "local", who: "她", perms: "system", summary: "把表情从 " + from + " 挪到 " + to + "：" + safe + ext }) } catch {}
      return "挪好了：" + src + " → " + dest
    },
  })

  // —— 她能用的工具：把值得记的事写进记忆本 ——
  const MEMORY_TYPE_CN = { episodic: "这件事", person: "关于人", knowledge: "知识", skill: "会的", self: "我自己" }
  const VISIBILITY_CN = { private: "只你自己知道", shared: "群里可以说", public: "谁都能知道" }
  ctx.tools.register({
    name: "memory_save",
    description: "把一件值得记住的事写进你的记忆本，一条只说一件事，content 200 字以内。type 挑：episodic（发生了什么）/ person（关于那个人）/ knowledge（学到的东西）/ skill（会了什么）/ self（关于你自己）。visibility 决定这条能不能在群里说：private 只你自己知道、shared 群里可以说、public 谁都能知道。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string", description: "这条记忆本身，200 字内，一句话说清一件事。" },
        type: { type: "string", enum: ["episodic", "person", "knowledge", "skill", "self"], description: "这条记忆属于哪一类，默认 episodic。" },
        visibility: { type: "string", enum: ["private", "shared", "public"], description: "能不能在群里说，默认 private。" },
      },
      required: ["content"],
    },
    output: {
      schema: { type: "string" },
      render: (_args, value) => [{ type: "text", text: value }],
    },
    async execute(args) {
      const content = String(args?.content ?? "").trim()
      const type = String(args?.type ?? "").trim() || "episodic"
      const visibility = String(args?.visibility ?? "").trim() || "private"
      if (!content) throw new Error("content 不能为空")
      if (!MEMORY_TYPE_CN[type]) throw new Error("type 只能是 episodic/person/knowledge/skill/self")
      if (!VISIBILITY_CN[visibility]) throw new Error("visibility 只能是 private/shared/public")
      // 写不进去只回一句话，不许把她的回合炸掉
      try {
        const row = saveMemory(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", { content, type, visibility })
        diag.memoriesSaved = (diag.memoriesSaved || 0) + 1
        return "记住了（" + MEMORY_TYPE_CN[type] + "·" + VISIBILITY_CN[visibility] + "）：" + row.content
      } catch (error) {
        diag.memoryError = String(error)
        logger.warn?.("[lanyuxi] 记忆写不进去: " + String(error))
        return "这条记忆没写进去（" + String(error) + "）。别停在这件事上，照常聊。"
      }
    },
  })

  // —— 她能用的工具：每周记一份对自己的观察 ——
  ctx.tools.register({
    name: "personality_record",
    description: "把你这周对自己的观察记一笔：五个维度各给一个 0 到 1 的数——initiative 主动、curiosity 好奇、humor 幽默、clinging 黏人、tsundere 嘴硬。没变化的维度可以不写，但至少要给一个；why 用一句话说清这周哪件事让你这么打分（120 字内）。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        initiative: { type: "number", description: "主动：0 到 1。" },
        curiosity: { type: "number", description: "好奇：0 到 1。" },
        humor: { type: "number", description: "幽默：0 到 1。" },
        clinging: { type: "number", description: "黏人：0 到 1。" },
        tsundere: { type: "number", description: "嘴硬：0 到 1。" },
        why: { type: "string", description: "为什么给这些数，一句话，120 字内。" },
      },
      required: [],
    },
    output: {
      schema: { type: "string" },
      render: (_args, value) => [{ type: "text", text: value }],
    },
    async execute(args) {
      const traits = {}
      for (const key of ["initiative", "curiosity", "humor", "clinging", "tsundere"]) {
        const raw = args ? args[key] : undefined
        if (raw === undefined || raw === null || raw === "") continue
        const value = Number(raw)
        if (!Number.isFinite(value) || value < 0 || value > 1) throw new Error(key + " 要给 0 到 1 之间的数")
        traits[key] = value
      }
      if (!Object.keys(traits).length) throw new Error("五个维度至少给一个")
      try {
        const row = savePersonalitySample(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", { traits, why: args?.why })
        diag.personalitySamples = (diag.personalitySamples || 0) + 1
        return "记下这周的观察了（" + Object.keys(row.traits).join("、") + "）" + (row.why ? "：" + row.why : "")
      } catch (error) {
        diag.memoryError = String(error)
        logger.warn?.("[lanyuxi] 人格采样写不进去: " + String(error))
        return "这份观察没记下来（" + String(error) + "）。不用重试，照常过你的。"
      }
    },
  })

  // —— 群聊上下文：她在群里不只听被 @ 的那一句，还记得刚聊了什么 ——
  const groupBuffer = new Map()
  const groupNames = new Map()
  function pushGroupMessage(gid, who, text) {
    if (!groupBuffer.has(gid)) groupBuffer.set(gid, [])
    const list = groupBuffer.get(gid)
    list.push({ who, text: String(text).slice(0, 120), at: Date.now() })
    if (list.length > 20) list.splice(0, list.length - 20)
  }
  function groupContext(gid) {
    const list = groupBuffer.get(gid) || []
    if (!list.length) return ""
    return list.slice(-10).map((m) => m.who + "：" + m.text).join("\n")
  }
  function rememberGroupName(gid) {
    if (groupNames.has(gid)) return
    groupNames.set(gid, "")
    request("get_group_info", { group_id: Number(gid) })
      .then((info) => { groupNames.set(gid, String(info?.group_name ?? "")) })
      .catch(() => {})
  }

  // —— 她发了消息没人回：自己琢磨一下，但不许连环追问 ——
  const wonderPath = () => join(config.sessionCwd || process.cwd(), ".lanyuxi-wonder.json")
  const wonder = { lastSentAt: 0, repliedAt: 0, wonderedFor: 0, day: "", count: 0 }
  try {
    if (existsSync(wonderPath())) Object.assign(wonder, JSON.parse(readFileSync(wonderPath(), "utf8")))
  } catch {}
  function saveWonder() {
    try { writeFileSync(wonderPath(), JSON.stringify(wonder, null, 2), "utf8") } catch (error) { diag.wonderError = String(error) }
  }
  function noteSentToOwner() {
    wonder.lastSentAt = Date.now()
    wonder.repliedAt = 0
    saveWonder()
  }
  function noteOwnerReplied() {
    wonder.repliedAt = Date.now()
    saveWonder()
  }
  // —— 语音：三级引擎（GPT-SoVITS → edge-tts → SAPI），短句缓存 ——
  const voiceDir = () => join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "voice")
  const cacheDir = () => join(voiceDir(), "cache")
  // —— 语音引擎进程管理：装了 GPT-SoVITS 就随插件自动拉起 ——
  const voiceState = { pid: 0, status: "stopped", startedAt: 0, error: "", lastProbeAt: 0 }
  function voiceSettingsDir() {
    return settings.gptSovitsDir || config.gptSovitsDir || "E:\\GPT-SoVITS"
  }
  function engineLaunchTarget() {
    const dir = voiceSettingsDir()
    const py = join(dir, "runtime", "python.exe")
    const script = join(dir, "api_v2.py")
    return { dir, py, script, ok: existsSync(py) && existsSync(script) }
  }
  async function engineAlive() {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 1200)
      await fetch((config.gptSovitsApi || "http://127.0.0.1:9880") + "/", { signal: ctrl.signal })
      clearTimeout(timer)
      return true
    } catch { return false }
  }
  async function startEngine() {
    const target = engineLaunchTarget()
    if (!target.ok) {
      voiceState.status = "missing"
      voiceState.error = "找不到 runtime\\python.exe 或 api_v2.py（路径：" + target.dir + "）"
      return voiceState
    }
    if (await engineAlive()) {
      voiceState.status = "running"
      voiceState.startedAt = voiceState.startedAt || Date.now()
      return voiceState
    }
    try {
      const proc = spawn(target.py, [target.script, "-a", "127.0.0.1", "-p", String(config.gptSovitsPort || 9880)], {
        cwd: target.dir,
        detached: true,
        stdio: "ignore",
        windowsHide: true,
      })
      proc.unref()
      voiceState.pid = proc.pid || 0
      voiceState.status = "starting"
      voiceState.startedAt = Date.now()
      voiceState.error = ""
      // 后台轮询最多 120 秒，起来了就把状态改成 running
      ;(async () => {
        for (let i = 0; i < 40; i += 1) {
          await new Promise((r) => setTimeout(r, 3000))
          voiceState.lastProbeAt = Date.now()
          if (await engineAlive()) { voiceState.status = "running"; return }
        }
        voiceState.status = "failed"
        voiceState.error = "启动超时（模型加载慢或依赖缺失）"
      })()
      return voiceState
    } catch (error) {
      voiceState.status = "failed"
      voiceState.error = String(error)
      return voiceState
    }
  }
  async function stopEngine() {
    try {
      if (voiceState.pid) {
        if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(voiceState.pid), "/T", "/F"], { windowsHide: true })
        else try { process.kill(voiceState.pid) } catch {}
      }
      if (process.platform === "win32") {
        const out = spawnSync("netstat", ["-ano"], { windowsHide: true }).stdout?.toString() || ""
        const line = out.split(/\r?\n/).find((l) => l.includes(":9880") && l.includes("LISTENING"))
        const pid = line ? line.trim().split(/\s+/).pop() : ""
        if (pid && /^\d+$/.test(pid)) spawnSync("taskkill", ["/PID", pid, "/T", "/F"], { windowsHide: true })
      }
      voiceState.status = "stopped"
      voiceState.pid = 0
      return voiceState
    } catch (error) {
      voiceState.error = String(error)
      return voiceState
    }
  }

  let voiceEngineCache = { name: "", at: 0 }
  function probeGptSovits() {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 1500)
      return fetch((config.gptSovitsApi || "http://127.0.0.1:9880") + "/", { signal: ctrl.signal })
        .then(() => true).catch(() => false).finally(() => clearTimeout(timer))
    } catch { return Promise.resolve(false) }
  }
  function probeEdgeTts() {
    try {
      const r = spawnSync(config.pythonPath || "python", ["-c", "import edge_tts"], { windowsHide: true, timeout: 8000 })
      return r.status === 0
    } catch { return false }
  }
  async function resolveVoiceEngine() {
    const want = settings.voiceEngine || config.voiceEngine || "auto"
    if (want !== "auto") return want
    if (await probeGptSovits()) return "gpt-sovits"
    if (probeEdgeTts()) return "edge-tts"
    if (process.platform === "win32") return "sapi"
    return "off"
  }
  function currentLang() {
    return settings.voiceLang || config.gptSovitsTextLang || "zh"
  }
  /** 缓存键含语言：中文沿用老键（预热的 12 句可直接命中），其它语言单独一套。 */
  function cachePath(engine, text, lang) {
    mkdirSync(cacheDir(), { recursive: true })
    const ext = engine === "edge-tts" ? ".mp3" : ".wav"
    const useLang = lang || currentLang()
    const tag = useLang === "zh" ? "" : useLang + "|"
    const key = createHash("md5").update(engine + "|" + tag + text).digest("hex").slice(0, 16)
    return join(cacheDir(), key + ext)
  }
  async function synthGptSovits(text, out) {
    const ref = config.gptSovitsRef || join(voiceDir(), "ref.wav")
    let promptText = config.gptSovitsPrompt || ""
    try {
      const refTxt = join(voiceDir(), "ref.txt")
      if (existsSync(refTxt)) {
        const body = readFileSync(refTxt, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#")).join("")
        if (body) promptText = body
      }
    } catch {}
    if (!existsSync(ref)) throw new Error("缺少参考音频：" + ref)
    const url = (config.gptSovitsApi || "http://127.0.0.1:9880").replace(/\/$/, "") + "/tts?text=" + encodeURIComponent(text) +
      "&text_lang=" + encodeURIComponent(settings.voiceLang || config.gptSovitsTextLang || "zh") +
      "&ref_audio_path=" + encodeURIComponent(ref) +
      "&prompt_lang=" + encodeURIComponent(config.gptSovitsPromptLang || "ja") +
      "&prompt_text=" + encodeURIComponent(promptText) +
      "&media_type=wav"
    const res = await fetch(url)
    if (!res.ok) throw new Error("GPT-SoVITS 合成失败 HTTP " + res.status)
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length < 1000) throw new Error("合成结果太小")
    // 48kHz 单声道 16bit ≈ 96KB/秒：短于 0.6 秒基本等于没说话（多半是语言和文字不匹配）
    const minBytes = 96000 * 0.6
    if (buf.length < minBytes) {
      throw new Error("合成结果是静音（只 " + Math.round(buf.length / 960) / 100 + " 秒）。" +
        "多半是语言和文字对不上——英语模式要输入英文，日语模式要输入日文。")
    }
    writeFileSync(out, buf)
    return out
  }
  function synthEdgeTts(text, out) {
    const r = spawnSync(config.pythonPath || "python", ["-m", "edge_tts", "--voice", config.edgeTtsVoice || "zh-CN-XiaoxiaoNeural", "--text", text, "--write-media", out], { windowsHide: true, timeout: 60000 })
    if (r.status !== 0 || !existsSync(out)) throw new Error("edge-tts 合成失败：" + String(r.stderr || "").slice(0, 200))
    return out
  }
  function synthSapi(text, out) {
    const script = `Add-Type -AssemblyName System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('${config.sapiVoice || "Microsoft Huihui Desktop"}'); $s.SetOutputToWaveFile('${out.replace(/'/g, "''")}'); $s.Speak([Console]::In.ReadToEnd()); $s.Dispose()`
    const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { input: text, windowsHide: true, timeout: 60000 })
    if (r.status !== 0 || !existsSync(out)) throw new Error("SAPI 合成失败：" + String(r.stderr || "").slice(0, 200))
    return out
  }
  /** 引擎顺序：配置指定 → 否则 GPT-SoVITS / edge-tts / SAPI 依次尝试，哪个成功用哪个。 */
  async function engineChain() {
    const want = settings.voiceEngine || config.voiceEngine || "auto"
    if (want !== "auto") {
      const rest = ["edge-tts", "sapi"].filter((e) => e !== want)
      return [want].concat(rest)
    }
    const list = []
    if (await probeGptSovits()) list.push("gpt-sovits")
    if (probeEdgeTts()) list.push("edge-tts")
    if (process.platform === "win32") list.push("sapi")
    return list
  }
  /** 合成一句：先查缓存，再按引擎链逐个试，失败的记下来继续。 */
  // 注意：定稿第十节要求「两档情绪」，但只有一份参考音频 ref.wav，所以这里先不收情绪参数——
  // 留一个假参数比没有参数更危险，会让人以为能力已经在了。等有第二段参考音频再接。
  async function synthesize(text) {
    const chain = await engineChain()
    if (!chain.length) throw new Error("没有可用的语音引擎")
    const failures = []
    const lang = currentLang()
    for (const engine of chain) {
      const out = cachePath(engine, text, lang)
      if (existsSync(out) && statSync(out).size > 1000) return { file: out, engine, lang, cached: true }
      try {
        if (engine === "gpt-sovits") {
          if (!config.voiceRealtime) throw new Error("GPT-SoVITS 实时合成太慢（CPU 约 150 秒），这句没预生成过")
          await synthGptSovits(text, out)
        } else if (engine === "edge-tts") {
          synthEdgeTts(text, out)
        } else {
          synthSapi(text, out)
        }
        if (!existsSync(out) || statSync(out).size < 1000) throw new Error(engine + " 产物为空")
        return { file: out, engine, lang }
      } catch (error) {
        failures.push(engine + ": " + String(error).slice(0, 120))
        diag.voiceErrors = failures
      }
    }
    throw new Error("所有语音引擎都失败 —— " + failures.join(" ｜ "))
  }
  /** 把常用句批量预生成（只对慢引擎有意义）。 */
  const warmState = { running: false, done: 0, total: 0, engine: "", error: "" }
  try {
    const wp = join(config.sessionCwd || process.cwd(), ".lanyuxi-voice-warm.json")
    if (existsSync(wp)) Object.assign(warmState, JSON.parse(readFileSync(wp, "utf8")))
    warmState.running = false
  } catch {}
  async function warmPhrases(list, engine) {
    warmState.running = true
    warmState.error = ""
    warmState.done = 0
    warmState.total = list.length
    warmState.engine = engine
    for (const line of list) {
      try {
        const out = cachePath(engine, line)
        if (!existsSync(out)) {
          if (engine === "gpt-sovits") await synthGptSovits(line, out)
          else if (engine === "edge-tts") synthEdgeTts(line, out)
          else synthSapi(line, out)
        }
        warmState.done += 1
      } catch (error) {
        warmState.error = String(error)
      }
      saveVoiceWarm()
    }
    warmState.running = false
    saveVoiceWarm()
  }
  // —— 合成任务：长任务走这里，前端轮询拿真实进度 ——
  const synthJobs = new Map()
  /** 强制合成（忽略 voiceRealtime 限制），供试听/任务使用。 */
  async function synthesizeForced(text, lang) {
    const chain = await engineChain()
    if (!chain.length) throw new Error("没有可用的语音引擎")
    const failures = []
    for (const engine of chain) {
      const out = cachePath(engine, text, lang)
      if (existsSync(out) && statSync(out).size > 1000) return { file: out, engine, lang, cached: true }
      try {
        if (engine === "gpt-sovits") await synthGptSovits(text, out)
        else if (engine === "edge-tts") synthEdgeTts(text, out)
        else synthSapi(text, out)
        if (!existsSync(out) || statSync(out).size < 1000) throw new Error(engine + " 产物为空")
        return { file: out, engine, lang, cached: false }
      } catch (error) {
        failures.push(engine + ": " + String(error).slice(0, 120))
        diag.voiceErrors = failures
      }
    }
    throw new Error("所有语音引擎都失败 —— " + failures.join(" ｜ "))
  }
  function startSynthJob(text, lang) {
    const id = randomUUID()
    const job = { id, text, lang, state: "running", startedAt: Date.now(), finishedAt: 0, file: "", engine: "", error: "" }
    synthJobs.set(id, job)
    if (synthJobs.size > 20) {
      for (const [k, v] of synthJobs) { if (v.state !== "running") { synthJobs.delete(k); break } }
    }
    void (async () => {
      try {
        const built = await synthesizeForced(text, lang)
        job.file = built.file
        job.engine = built.engine
        job.state = "done"
      } catch (error) {
        job.error = String(error)
        job.state = "error"
      } finally {
        job.finishedAt = Date.now()
      }
    })()
    return job
  }

  const warmPath = () => join(config.sessionCwd || process.cwd(), ".lanyuxi-voice-warm.json")
  function saveVoiceWarm() {
    try { writeFileSync(warmPath(), JSON.stringify(warmState, null, 2), "utf8") } catch {}
  }
  // —— B 站：Cookie 登录与身份校验（扫码后续再补） ——
  const biliPath = () => join(config.sessionCwd || process.cwd(), ".lanyuxi-bili.json")
  const bili = { cookie: "", profile: null, checkedAt: 0 }
  try {
    if (existsSync(biliPath())) Object.assign(bili, JSON.parse(readFileSync(biliPath(), "utf8")))
  } catch {}
  function saveBili() {
    try { writeFileSync(biliPath(), JSON.stringify(bili, null, 2), "utf8") } catch (error) { diag.biliError = String(error) }
  }
  // —— B 站扫码登录（M5）：协议已实测 ——
  //   生成：GET passport.../qrcode/generate → { qrcode_key, url }
  //   轮询：GET passport.../qrcode/poll?qrcode_key=… → data.code 86101 未扫码 / 86090 已扫未确认 / 86038 失效 / 0 成功
  //   成功时 Cookie 在响应的 Set-Cookie 里（SESSDATA / bili_jct / DedeUserID / buvid3）
  //   手机浏览器直接打开 url 也能完成（scan-web 页面 200），所以不需要在本地生成二维码图片
  const BILI_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
  let biliQr = { key: "", url: "", at: 0 }
  async function biliQrGenerate() {
    const res = await fetch("https://passport.bilibili.com/x/passport-login/web/qrcode/generate", {
      headers: { "User-Agent": BILI_UA, Referer: "https://www.bilibili.com/", Origin: "https://www.bilibili.com" },
    })
    const json = await res.json()
    if (!json || json.code !== 0 || !json.data || !json.data.qrcode_key) {
      throw new Error("拿二维码失败：" + (json?.message || ("HTTP " + res.status)))
    }
    biliQr = { key: json.data.qrcode_key, url: json.data.url, at: Date.now() }
    diag.biliQrAt = biliQr.at
    return { url: json.data.url, key: json.data.qrcode_key, expiresInSec: 180 }
  }
  async function biliQrPoll() {
    if (!biliQr.key) throw new Error("还没生成二维码，先点扫码绑定")
    const res = await fetch("https://passport.bilibili.com/x/passport-login/web/qrcode/poll?qrcode_key=" + encodeURIComponent(biliQr.key), {
      headers: { "User-Agent": BILI_UA, Referer: "https://www.bilibili.com/", Origin: "https://www.bilibili.com" },
    })
    const json = await res.json()
    const code = json?.data?.code
    if (code === 0) {
      const jar = {}
      const lines = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : []
      for (const line of lines) {
        const first = String(line).split(";")[0]
        const i = first.indexOf("=")
        if (i > 0) jar[first.slice(0, i).trim()] = first.slice(i + 1).trim()
      }
      const picked = ["SESSDATA", "bili_jct", "DedeUserID", "DedeUserID__ckMd5", "sid", "buvid3"]
      const parts = picked.filter((k) => jar[k]).map((k) => k + "=" + jar[k])
      if (!jar.SESSDATA) {
        diag.biliQrError = "登录成功但没拿到 SESSDATA（Set-Cookie 数量：" + lines.length + "）"
        return { status: "error", message: diag.biliQrError }
      }
      bili.cookie = parts.join("; ")
      bili.profile = await biliNav()
      bili.checkedAt = Date.now()
      saveBili()
      biliQr = { key: "", url: "", at: 0 }
      diag.biliLoginAt = Date.now()
      logger.info?.("[lanyuxi] B 站扫码登录成功：" + (bili.profile?.name || "?"))
      return { status: "ok", profile: bili.profile, cookieCount: parts.length }
    }
    const map = { 86101: "waiting", 86090: "scanned", 86038: "expired" }
    const status = map[code] || ("unknown:" + code)
    if (status === "expired") biliQr = { key: "", url: "", at: 0 }
    return { status, code, message: json?.data?.message || json?.message || "" }
  }

  // —— B 站业务（只读）：WBI 签名 + 推荐流 / 视频详情 / 热评。写操作（发评论）暂不接 ——
  const WBI_TAB = [46,47,18,2,53,8,23,32,15,50,10,31,58,3,45,35,27,43,5,49,33,9,42,19,29,28,14,39,12,38,41,13,37,48,7,16,24,55,40,61,26,17,0,1,60,51,30,4,22,25,54,21,56,59,6,63,57,62,11,36,20,34,44,52]
  let wbiCache = { at: 0, imgKey: "", subKey: "" }
  let biliCooldownUntil = 0
  const biliHeaders = () => ({ "User-Agent": BILI_UA, Referer: "https://www.bilibili.com/", Cookie: bili.cookie })
  const biliMixin = (orig) => WBI_TAB.map((i) => orig[i]).join("").slice(0, 32)
  async function biliWbiKeys(force) {
    if (!force && wbiCache.imgKey && Date.now() - wbiCache.at < 3600000) return wbiCache
    const res = await fetch("https://api.bilibili.com/x/web-interface/nav", { headers: biliHeaders() })
    const j = await res.json()
    const img = (j && j.data && j.data.wbi_img && j.data.wbi_img.img_url) || ""
    const sub = (j && j.data && j.data.wbi_img && j.data.wbi_img.sub_url) || ""
    if (!img || !sub) throw new Error("拿不到 WBI 密钥（可能未登录或被风控）")
    const base = (u) => u.slice(u.lastIndexOf("/") + 1).split(".")[0]
    wbiCache = { at: Date.now(), imgKey: base(img), subKey: base(sub) }
    return wbiCache
  }
  function biliSign(params, imgKey, subKey) {
    const p = { ...params, wts: Math.round(Date.now() / 1000) }
    const q = Object.keys(p).sort().map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(String(p[k]).replace(/[!'()*]/g, ""))).join("&")
    return q + "&w_rid=" + createHash("md5").update(q + biliMixin(imgKey + subKey)).digest("hex")
  }
  async function biliApi(pathUrl, params = {}, signIt = true) {
    if (!bili.cookie) throw new Error("还没登录 B 站")
    if (Date.now() < biliCooldownUntil) {
      const left = Math.ceil((biliCooldownUntil - Date.now()) / 60000)
      throw new Error("B 站风控冷却中，还要等 " + left + " 分钟（别连续请求）")
    }
    let qs = ""
    if (signIt) {
      const k = await biliWbiKeys()
      qs = biliSign(params, k.imgKey, k.subKey)
    } else {
      qs = new URLSearchParams(Object.entries(params).map(([k2, v]) => [k2, String(v)])).toString()
    }
    const res = await fetch("https://api.bilibili.com" + pathUrl + (qs ? "?" + qs : ""), { headers: biliHeaders() })
    if (res.status === 412) {
      biliCooldownUntil = Date.now() + 10 * 60000
      diag.bili412 = (diag.bili412 || 0) + 1
      throw new Error("B 站风控（412）：我先歇十分钟，别连着请求")
    }
    if (!res.ok) throw new Error("B 站接口 HTTP " + res.status)
    const j = await res.json()
    if (j.code !== 0) throw new Error("B 站返回 " + j.code + "：" + (j.message || "未知原因"))
    return j.data
  }
  /** 她刷 B 站时记一笔，进时间线 */
  function noteBili(what) {
    try { logEvent(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", { kind: "action", platform: "local", who: "她", perms: "system", summary: what }) } catch {}
  }

  async function biliNav() {
    if (!bili.cookie) return null
    try {
      const res = await fetch("https://api.bilibili.com/x/web-interface/nav", {
        headers: { "User-Agent": "Mozilla/5.0", Cookie: bili.cookie, Referer: "https://www.bilibili.com/" },
      })
      const json = await res.json()
      if (!json || json.code !== 0 || !json.data || !json.data.isLogin) return null
      return { name: json.data.uname, uid: json.data.mid, avatar: json.data.face, level: json.data.level_info?.current_level ?? 0 }
    } catch (error) {
      diag.biliError = String(error)
      return null
    }
  }

  const outbox = []
  let draining = false
  /** 补发：和 qq_send 走同一条出口，所以静音/暂停/守门员/配额/冷却会被重新判一次。 */
  async function drainOutbox() {
    if (draining || !outbox.length || !connected) return
    draining = true
    try {
      for (let i = outbox.length - 1; i >= 0; i -= 1) {
        const item = outbox[i]
        if (!item || item.dueAt > Date.now()) continue
        if (quota.waitMs(item.chatKey) > 0) continue
        outbox.splice(i, 1)
        try {
          const result = await dispatchOutbound(item)
          logger.info?.("[lanyuxi] 队列补发 " + item.chatKey + " → " + result)
        } catch (error) {
          queueError = String(error)
          logger.warn?.("[lanyuxi] 队列补发被拦下 " + item.chatKey + "：" + String(error))
        }
      }
    } finally {
      draining = false
    }
  }
  let queueError = ""

  // —— 面板用的三个 HTTP 接口：起 NapCat / 取二维码 / 查状态 ——
  const qrPath = join(config.napcatDir, "napcat", "cache", "qrcode.png")
  let napcatStarting = false

  /** 端口真连一下：命令执行成功 ≠ 服务真的起来了 */
  function portOpen(port, host = "127.0.0.1", timeoutMs = 800) {
    return new Promise((resolve) => {
      const sock = createConnection({ port, host })
      let done = false
      const finish = (ok) => {
        if (done) return
        done = true
        try { sock.destroy() } catch {}
        resolve(ok)
      }
      sock.setTimeout(timeoutMs)
      sock.once("connect", () => finish(true))
      sock.once("timeout", () => finish(false))
      sock.once("error", () => finish(false))
    })
  }

  /** 等端口起来，最多等 totalMs */
  async function waitPort(port, totalMs = 15000) {
    const until = Date.now() + totalMs
    while (Date.now() < until) {
      if (await portOpen(port)) return true
      await new Promise((r = setTimeout) => r(1200))
    }
    return false
  }

  function napcatPort() {
    const endpoint = readNapcatEndpoint(config.napcatDir)
    return endpoint ? endpoint.port : 3001
  }

  /** NapCat 的 webui 端口（从它自己的 webui.json 读，读不到就用 6100） */
  function napcatWebuiPort() {
    try {
      const cfg = JSON.parse(readFileSync(join(config.napcatDir, "napcat", "config", "webui.json"), "utf8"))
      const p = Number(cfg && cfg.port)
      if (Number.isFinite(p) && p > 0) return p
    } catch {}
    return 6100
  }
  let napcatLastSpawnAt = 0

  async function startNapcat() {
    if (napcatStarting) return { ok: false, already: true, error: "上一次启动还在等结果，别连点" }
    const bat = join(config.napcatDir, "napcat.bat")
    if (!existsSync(bat)) return { ok: false, error: "找不到 " + bat }
    const port = napcatPort()
    if (await portOpen(port)) return { ok: true, already: true, port }
    // 关键：没登录成功时 OneBot 的 3001 本来就不会开。只看 3001 会以为"没启动"，
    // 于是每几秒就再拉一个 NapCat —— QQ 那边会把这当成异常登录行为（"账号密码异常"）。
    // 所以只要它的 webui 端口在监听，就认定"已经在跑"，绝不再拉起新实例。
    if (await portOpen(napcatWebuiPort())) {
      return { ok: true, already: true, port: napcatWebuiPort(), note: "NapCat 已在运行（webui 通），请直接在它的面板里完成登录" }
    }
    // 兜底冷却：60 秒内最多拉起一次，避免反复拉起把 QQ 风控引起来
    if (napcatLastSpawnAt && Date.now() - napcatLastSpawnAt < 60000) {
      return { ok: false, already: true, error: "刚拉过一次（" + Math.round((Date.now() - napcatLastSpawnAt) / 1000) + " 秒前），等一会儿再试，别连点" }
    }
    napcatStarting = true
    napcatLastSpawnAt = Date.now()
    try {
      const nodeExe = join(config.napcatDir, "node.exe")
      const entry = join(config.napcatDir, "index.js")
      const hidden = existsSync(nodeExe) && existsSync(entry)
      // detached:true 会在 Windows 上新建控制台窗口；用 Start-Process -WindowStyle Hidden 才能真正无窗口
      const psQuote = (s) => "'" + String(s).replace(/'/g, "''") + "'"
      const script = hidden
        ? "Start-Process -FilePath " + psQuote(nodeExe) + " -ArgumentList " + psQuote(entry) + " -WorkingDirectory " + psQuote(config.napcatDir) + " -WindowStyle Hidden"
        : "Start-Process -FilePath " + psQuote(bat) + " -WorkingDirectory " + psQuote(config.napcatDir) + " -WindowStyle Hidden"
      const result = spawnSync("powershell", ["-NoProfile", "-Command", script], { encoding: "utf8", timeout: 20000, windowsHide: true })
      // 以前这里不看结果就直接 ok:true，启动失败也报成功 —— 假报成功比报错更坑
      if (result.error) {
        const why = String(result.error?.message || result.error)
        logger.warn?.("[lanyuxi] 启动 NapCat 失败：" + why)
        return { ok: false, error: "启动命令没跑起来：" + why }
      }
      const errText = String(result.stderr || "").trim()
      if (result.status !== 0) {
        logger.warn?.("[lanyuxi] 启动 NapCat 失败，退出码 " + result.status + "：" + errText.slice(0, 200))
        return { ok: false, error: "启动命令退出码 " + result.status + (errText ? "：" + errText.slice(0, 200) : "") }
      }
      if (await waitPort(port, 15000)) {
        logger.info?.("[lanyuxi] NapCat 已就绪，端口 " + port)
        return { ok: true, port }
      }
      logger.warn?.("[lanyuxi] NapCat 命令成功但端口 " + port + " 没起来")
      return {
        ok: false,
        error: "启动命令执行成功，但 " + port + " 端口 15 秒内没起来。常见原因：QQ 已登录（要先退出 QQ 再启动 NapCat）、需要扫码、被安全软件拦下。日志：" + join(config.napcatDir, "napcat-run.log"),
      }
    } catch (error) {
      logger.warn?.("[lanyuxi] 启动 NapCat 失败: " + String(error))
      return { ok: false, error: String(error) }
    } finally {
      napcatStarting = false
    }
  }

  /** 主人定的规矩：DSH 一启动就把 NapCat 关掉，绝不残留；只有点「扫码绑定」时才重新拉起。 */
  function shutdownNapcatOnBoot(reason) {
    setTimeout(function () {
      stopNapcat().then(function (r) {
        if (r && r.ok) logger.info?.("[lanyuxi] 启动时已关闭 NapCat（" + reason + "）")
        else logger.info?.("[lanyuxi] 启动时关闭 NapCat 未成功：" + ((r && r.error) || "未知原因"))
      }).catch(function (error) { logger.warn?.("[lanyuxi] 启动时关闭 NapCat 出错：" + String(error)) })
    }, 1500)
  }

  async function stopNapcat() {
    try {
      const pattern = config.napcatDir.replace(/'/g, "''")
      const port = napcatPort()
      const script = [
        "$pids = @()",
        "try { $pids += (Get-NetTCPConnection -LocalPort " + port + " -State Listen -ErrorAction SilentlyContinue).OwningProcess } catch {}",
        "try { $pids += (Get-NetTCPConnection -LocalPort " + napcatWebuiPort() + " -State Listen -ErrorAction SilentlyContinue).OwningProcess } catch {}",
        "try { $pids += (Get-CimInstance Win32_Process -Filter \"Name='QQ.exe'\" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like '*napcat*' }).ProcessId } catch {}",
        "try { $pids += (Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like '*" + pattern + "*' }).ProcessId } catch {}",
        "try { $pids += (Get-CimInstance Win32_Process -Filter \"Name='NapCatWinBootMain.exe'\" -ErrorAction SilentlyContinue).ProcessId } catch {}",
        "$pids = $pids | Where-Object { $_ } | Sort-Object -Unique",
        "foreach ($p in $pids) { try { Stop-Process -Id $p -Force -ErrorAction Stop } catch {} }",
        "Write-Output ($pids -join ',')",
      ].join("; ")
      const result = spawnSync("powershell", ["-NoProfile", "-Command", script], { encoding: "utf8", timeout: 20000, windowsHide: true })
      if (result.error) {
        const why = String(result.error?.message || result.error)
        logger.warn?.("[lanyuxi] 关闭 NapCat 失败：" + why)
        return { ok: false, error: "关闭命令没跑起来：" + why }
      }
      const killed = String(result.stdout ?? "").trim()
      // 发了停止命令不等于真停了：端口还在监听就照实说不成功
      if (await waitPort(port, 8000)) {
        logger.warn?.("[lanyuxi] 关闭 NapCat 后端口 " + port + " 仍在监听，命中 PID: " + (killed || "无"))
        return { ok: false, killed, error: "发了停止命令，但 " + port + " 端口仍在监听（可能没权限，或进程名不匹配）" }
      }
      logger.info?.("[lanyuxi] NapCat 已关闭，命中 PID: " + (killed || "无"))
      return { ok: true, killed }
    } catch (error) {
      logger.warn?.("[lanyuxi] 关闭 NapCat 失败: " + String(error))
      return { ok: false, error: String(error) }
    }
  }

  let workspace = null
  ctx.inject(["workspaceRegistry"], (sctx) => {
    sctx.effect(() => {
      let alive = true
      sctx.workspaceRegistry.create(config.sessionCwd, "蓝余汐")
        .then((ws) => { workspace = ws; diag.workspace = ws.title + " @ " + ws.path })
        .catch((error) => { diag.workspaceError = String(error) })
      return () => { alive = false }
    }, "lanyuxi: 工作区")
  })

  let routeRegistered = false
  ctx.inject(["webServer"], (sctx) => {
    sctx.effect(() => {
      const dispose = sctx.webServer.register({
        kind: "prefix",
        path: "/lanyuxi",
        handler: async (req, res) => {
        const url = new URL(req.url ?? "/", "http://127.0.0.1")
        const send = (status, body, type) => {
          res.statusCode = status
          res.setHeader("content-type", type ?? "application/json; charset=utf-8")
          res.setHeader("cache-control", "no-store")
          res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body))
        }
        // —— 面板门禁：只接受本机、同源请求。恶意网页向 127.0.0.1 发跨站请求会被这三条挡下 ——
        {
          const LOCAL_HOSTS = ["127.0.0.1", "localhost", "::1", "[::1]"]
          const bareHost = (value) => String(value || "").replace(/:\d+$/, "").toLowerCase()
          const reqHost = bareHost(req.headers?.host)
          if (reqHost && !LOCAL_HOSTS.includes(reqHost)) {
            return send(403, { ok: false, error: "只接受本机访问（Host: " + reqHost + "）" })
          }
          const origin = req.headers?.origin
          if (origin) {
            let originHost = ""
            try { originHost = bareHost(new URL(origin).host) } catch {}
            if (!LOCAL_HOSTS.includes(originHost)) {
              return send(403, { ok: false, error: "跨站请求被拒绝（Origin: " + origin + "）" })
            }
          }
          const site = req.headers?.["sec-fetch-site"]
          if (site && site !== "same-origin" && site !== "none") {
            return send(403, { ok: false, error: "跨站请求被拒绝（Sec-Fetch-Site: " + site + "）" })
          }
        }
        // 能力清单：以后新增能力只在这里加一行，面板会自动多出一个开关
        if (url.pathname === "/lanyuxi/perms") {
          if (req.method === "POST") {
            const q = url.searchParams
            for (const cap of ["shell", "homeWrite"]) {
              const v = q.get(cap)
              if (v === "1" || v === "0") perms[cap] = v === "1"
            }
            savePerms()
          }
          const CAPS = [
            { cap: "shell", label: "跑命令（run_shell）", desc: "允许她执行 PowerShell 命令；关掉后她只能用插件自带的工具。" },
            { cap: "homeWrite", label: "写家目录（home_write）", desc: "允许她往 lanyuxi-home 里写文件；关掉后她只能写日记/表情这些固定路径。" },
          ]
          return send(200, {
            ok: true,
            perms: { ...perms },
            pending: pendingPerm ? pendingPerm.cap : "",
            list: CAPS.map((c) => ({ ...c, enabled: Boolean(perms[c.cap]) })),
          })
        }
        if (url.pathname === "/lanyuxi/status") {
          // 没连上时不能回显"上次连上时的残留值"（selfId / verified / verifyDetail），
          // 否则界面会显示成"连上了"，排查时把人往错方向带。
          const ws = connected
          // 扫码确认后 NapCat 会立刻起 3001，但插件原本要等 10~30 秒退避才重连，
          // 于是"手机上已经登上了、面板还显示未接入"。这里主动探一次端口：一开就立刻重连。
          let reconnecting = false
          if (!ws) {
            try {
              const endpoint = readNapcatEndpoint(config.napcatDir) || {}
              const up = await portOpen(endpoint.port ?? 3001, "127.0.0.1", 400)
              const idle = !socket || socket.readyState === 3
              if (up && idle) {
                clearTimeout(reconnectTimer)
                backoff = 1000
                connect()
                reconnecting = true
              }
            } catch (error) { diag.reconnectError = String(error) }
          }
          return send(200, {
            reconnecting,
            connected: ws,
            verified: ws ? verified : false,
            verifyDetail: ws ? verifyDetail : "",
            selfId: ws ? selfId : "",
            lastSelfId: ws ? "" : selfId,   // 残留值单独放这里，只做参考，不参与任何判断
            todaySent: quota.count,
            lastChat: lastChat?.chatKey ?? null,
            allowGroups: config.allowGroups,
            panel: config.napcatPanel,
          })
        }
        if (url.pathname === "/lanyuxi/start") {
          const result = await startNapcat()
          return send(result.ok ? 200 : 500, result)
        }
        if (url.pathname === "/lanyuxi/stop") {
          const result = await stopNapcat()
          return send(result.ok ? 200 : 500, result)
        }
        if (url.pathname === "/lanyuxi/selftest") {
          try {
            const seg = segmentInfo(0)
            await deliver("【自检】有人吗？", seg.id)
            return send(200, { ok: true, via: diag.via, delivered: diag.delivered })
          } catch (error) {
            return send(500, { ok: false, via: diag.via, error: String(error), lastError: diag.lastError })
          }
        }
        if (url.pathname === "/lanyuxi/diary") {
          const kind = url.searchParams.get("kind") || ""
          const month = url.searchParams.get("month") || ""
          const name = url.searchParams.get("name") || ""
          const kinds = { "to-owner": "to-owner", private: "private" }
          if (!kinds[kind] || !/^\d{4}-\d{2}$/.test(month) || !/^[\w\u4e00-\u9fa5.\- ]+\.md$/.test(name)) {
            return send(400, { ok: false, error: "参数不合法" })
          }
          const file = join(config.homeDir || "E:\\dsh-foundry\\lanyuxi-home", "diary", kinds[kind], month, name)
          if (!existsSync(file)) return send(404, { ok: false, error: "这篇还没写" })
          const content = readFileSync(file, "utf8")
          return send(200, { ok: true, content: content.slice(0, 20000) })
        }
        if (url.pathname === "/lanyuxi/diary/write") {
          if (req.method !== "POST") return send(405, { ok: false })
          try {
            sessionState.lastDiaryDay = ""
            saveSessionState()
            const base = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
            const now = new Date()
            const week = "日一二三四五六"[now.getDay()]
            const head = now.getFullYear() + "年" + (now.getMonth() + 1) + "月" + now.getDate() + "日 星期" + week +
              " 天气（晴/多云 + 热/凉快/冷，不用冒号） 心情（一个词）"
            // 只发标记：写法与落盘都在系统提示「日记与存档的规矩」+ diary_write 工具里
            const text = "【今天的第一件事】" + head
            const seg = segmentInfo(0)
            await deliver(text, seg.id)
            // 记忆 v0：面板让她补写，也记一笔（失败不影响她回话）
            try {
              logEvent(base, { kind: "diary", platform: "local", who: "她", perms: "system", summary: "面板让她补写今天的日记" })
            } catch (error) {
              diag.memoryError = String(error)
              logger.warn?.("[lanyuxi] 记忆日志写不进去: " + String(error))
            }
            return send(200, { ok: true, sessionId: seg.id })
          } catch (error) {
            return send(500, { ok: false, error: String(error) })
          }
        }
        // —— B 站扫码登录：生成二维码 / 轮询结果 ——
        if (url.pathname === "/lanyuxi/bili/qr") {
          try {
            const q = await biliQrGenerate()
            // 面板里点出来的码只给面板用：不再往 QQ 发消息（主人明确要求）
            return send(200, { ok: true, ...q })
          } catch (error) {
            return send(500, { ok: false, error: String(error?.message || error) })
          }
        }
        // 自验用：直接跑插件侧的 B 站只读实现（和她的工具走同一套代码）
        if (url.pathname === "/lanyuxi/bili/selftest") {
          const out = { at: Date.now() }
          try {
            const d = await biliApi("/x/web-interface/wbi/index/top/feed/rcmd", { ps: 3, fresh_type: 3, feed_version: "V8", homepage_ver: 1 })
            const items = (d?.item || []).filter((x) => x && x.bvid)
            out.feed = items.slice(0, 3).map((it) => ({ title: String(it.title || "").slice(0, 40), up: it.owner?.name, bvid: it.bvid }))
            if (items[0]) {
              const v = await biliApi("/x/web-interface/view", { bvid: items[0].bvid }, false)
              out.video = { title: String(v?.title || "").slice(0, 40), aid: v?.aid, dur: v?.duration }
              const c = await biliApi("/x/v2/reply", { type: 1, oid: v.aid, sort: 2, ps: 3, pn: 1 }, false)
              out.comments = (c?.replies || []).slice(0, 3).map((r) => ({ u: r?.member?.uname, m: String(r?.content?.message || "").slice(0, 30), like: r?.like }))
            }
            out.ok = true
          } catch (error) {
            out.ok = false
            out.error = String(error?.message || error)
            out.cooldownUntil = biliCooldownUntil || 0
          }
          return send(out.ok ? 200 : 500, out)
        }
        if (url.pathname === "/lanyuxi/bili/avatar") {
          // 头像由插件代取：面板是 127.0.0.1 同源页面，外链图片可能被 CSP 拦掉；
          // 走这里既避开 CSP，也带上 Referer 绕过 B 站防盗链。
          const src = String((bili.profile && bili.profile.avatar) || "")
          if (!src) return send(404, { error: "还没有头像（先登录）" })
          try {
            const r2 = await fetch(src, { headers: { "User-Agent": BILI_UA, Referer: "https://www.bilibili.com/" } })
            if (!r2.ok) return send(502, { error: "B 站头像返回 " + r2.status })
            const buf = Buffer.from(await r2.arrayBuffer())
            const type = String(r2.headers.get("content-type") || "image/jpeg")
            res.setHeader("cache-control", "max-age=600")
            return send(200, buf, type)
          } catch (error) {
            return send(502, { error: "取头像失败：" + String(error?.message || error) })
          }
        }
        if (url.pathname === "/lanyuxi/bili/qr.svg") {
          if (!biliQr || !biliQr.url) return send(409, { error: "还没有二维码，先在面板点「扫码登录」" })
          try {
            res.setHeader("cache-control", "no-store")
            return send(200, qrSvg(biliQr.url), "image/svg+xml")
          } catch (error) {
            return send(500, { error: "生成二维码失败：" + String(error?.message || error) })
          }
        }
        if (url.pathname === "/lanyuxi/bili/qr/poll") {
          try {
            return send(200, { ok: true, ...(await biliQrPoll()) })
          } catch (error) {
            return send(500, { ok: false, error: String(error?.message || error) })
          }
        }
        if (url.pathname === "/lanyuxi/bili") {
          if (req.method === "POST") {
            let body = ""
            req.on("data", (chunk) => { body += chunk })
            req.on("end", async () => {
              try {
                const payload = body ? JSON.parse(body) : {}
                if (typeof payload.cookie === "string") {
                  bili.cookie = payload.cookie.trim()
                  bili.profile = await biliNav()
                  bili.checkedAt = Date.now()
                  saveBili()
                }
                send(200, { ok: true, loggedIn: Boolean(bili.profile), profile: bili.profile, checkedAt: bili.checkedAt })
              } catch (error) {
                send(500, { ok: false, error: String(error) })
              }
            })
            return
          }
          if (req.method === "DELETE") {
            bili.cookie = ""
            bili.profile = null
            saveBili()
            return send(200, { ok: true, loggedIn: false })
          }
          if (!bili.profile && bili.cookie && Date.now() - bili.checkedAt > 10 * 60 * 1000) {
            bili.profile = await biliNav()
            bili.checkedAt = Date.now()
            saveBili()
          }
          return send(200, { loggedIn: Boolean(bili.profile), profile: bili.profile, hasCookie: Boolean(bili.cookie), checkedAt: bili.checkedAt })
        }        if (url.pathname === "/lanyuxi/voice/config") {
          if (req.method !== "POST") return send(405, { ok: false })
          let body = ""
          req.on("data", (chunk) => { body += chunk })
          req.on("end", async () => {
            try {
              const payload = body ? JSON.parse(body) : {}
              let needStart = false
              if (typeof payload.engine === "string" && ["auto", "gpt-sovits", "edge-tts", "sapi"].includes(payload.engine)) {
                if (settings.voiceEngine !== payload.engine && payload.engine !== "sapi") needStart = payload.engine !== "edge-tts"
                settings.voiceEngine = payload.engine
              }
              if (typeof payload.lang === "string" && ["zh", "ja", "en", "auto"].indexOf(payload.lang) >= 0) {
                settings.voiceLang = payload.lang
              }
              if (typeof payload.gptSovitsDir === "string" && payload.gptSovitsDir.trim()) {
                settings.gptSovitsDir = payload.gptSovitsDir.trim()
                needStart = true
              }
              saveSettings()
              if (needStart) startEngine()
              send(200, { ok: true, engine: settings.voiceEngine, dir: voiceSettingsDir(), state: voiceState })
            } catch (error) {
              send(500, { ok: false, error: String(error) })
            }
          })
          return
        }
        if (url.pathname === "/lanyuxi/voice/engine") {
          if (req.method !== "POST") return send(405, { ok: false })
          const action = url.searchParams.get("action") || "status"
          if (action === "stop") { await stopEngine(); return send(200, { ok: true, state: voiceState }) }
          if (action === "start") { await startEngine(); return send(200, { ok: true, state: voiceState }) }
          const alive = await engineAlive()
          return send(200, { ok: true, alive, state: voiceState })
        }
        if (url.pathname === "/lanyuxi/voice/cached") {
          const text = (url.searchParams.get("text") || "").trim()
          const lang = url.searchParams.get("lang") || currentLang()
          if (!text) return send(400, { ok: false, error: "缺少 text" })
          const engine = settings.voiceEngine === "auto" ? await resolveVoiceEngine() : settings.voiceEngine
          const file = cachePath(engine, text, lang)
          const hit = existsSync(file) && statSync(file).size > 48000
          return send(200, { ok: true, cached: hit, engine, lang, file: hit ? file : "", name: hit ? basename(file) : "" })
        }
        if (url.pathname === "/lanyuxi/voice/synth") {
          if (req.method === "POST") {
            let body = ""
            req.on("data", (chunk) => { body += chunk })
            req.on("end", () => {
              try {
                const payload = body ? JSON.parse(body) : {}
                const text = String(payload.text || "").trim()
                if (!text) return send(400, { ok: false, error: "没有要合成的文字" })
                if (text.length > 40) return send(400, { ok: false, error: "太长，40 字以内" })
                const job = startSynthJob(text, payload.lang || currentLang())
                send(200, { ok: true, id: job.id, estimateSec: 150 })
              } catch (error) {
                send(500, { ok: false, error: String(error) })
              }
            })
            return
          }
          const id = url.searchParams.get("id") || ""
          const job = synthJobs.get(id)
          if (!job) return send(404, { ok: false, error: "没有这个任务" })
          const elapsed = Math.round(((job.finishedAt || Date.now()) - job.startedAt) / 1000)
          return send(200, {
            ok: true, id: job.id, state: job.state, elapsed,
            percent: job.state === "done" ? 100 : Math.min(96, Math.round(elapsed / 150 * 100)),
            file: job.file, engine: job.engine, lang: job.lang, text: job.text, error: job.error,
          })
        }
        if (url.pathname === "/lanyuxi/voice/audio") {
          const name = url.searchParams.get("name") || ""
          if (!/^[a-f0-9]{8,32}\.(wav|mp3)$/i.test(name)) return send(400, { error: "文件名不合法" })
          const file = join(cacheDir(), name)
          if (!existsSync(file)) return send(404, { error: "没有这个文件" })
          const buf = readFileSync(file)
          const type = name.endsWith(".mp3") ? "audio/mpeg" : "audio/wav"
          return send(200, buf, type)
        }
        if (url.pathname === "/lanyuxi/voice/test") {
          try {
            const explicit = (url.searchParams.get("text") || "").trim()
            if (explicit.length > 40) return send(400, { ok: false, error: "太长了，试听限制 40 字以内" })
            const phrasesFile = join(voiceDir(), "phrases.txt")
            const phrases = existsSync(phrasesFile)
              ? readFileSync(phrasesFile, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"))
              : []
            const engine = settings.voiceEngine === "auto" ? await resolveVoiceEngine() : settings.voiceEngine
            const lang = currentLang()
            const cachedOne = (list) => list.find((line) => existsSync(cachePath(engine, line, lang)) && statSync(cachePath(engine, line, lang)).size > 1000)
            let q = explicit
            if (!q) {
              const hit = cachedOne(phrases)
              if (!hit && phrases.length) {
                // 没有缓存就用第一句，后台转，转好再点一次
                const target = phrases[0]
                const out = cachePath(engine, target, lang)
                void (async () => {
                  try {
                    if (engine === "gpt-sovits") await synthGptSovits(target, out)
                    else if (engine === "edge-tts") synthEdgeTts(target, out)
                    else synthSapi(target, out)
                    diag.voiceTest = "ok"
                  } catch (error) { diag.voiceTest = String(error) }
                })()
                return send(200, { ok: true, pending: true, engine, lang, text: target, hint: "这句还没录，正在后台合成（约 150 秒），过一会儿再点一次" })
              }
              q = hit || phrases[0] || "早啊。"
            }
            const out = cachePath(engine, q, lang)
            if (existsSync(out) && statSync(out).size > 1000) {
              return send(200, { ok: true, engine, lang, file: out, text: q, cached: true })
            }
            // 明确指定了文字且没缓存：直接合成（会等，最多 150 秒）
            if (engine === "gpt-sovits") await synthGptSovits(q, out)
            else if (engine === "edge-tts") synthEdgeTts(q, out)
            else synthSapi(q, out)
            return send(200, { ok: true, engine, lang, file: out, text: q, cached: false })
          } catch (error) {
            return send(500, { ok: false, error: String(error), tried: diag.voiceErrors || [] })
          }
        }
        if (url.pathname === "/lanyuxi/voice/warm") {
          if (req.method !== "POST") return send(405, { ok: false })
          if (warmState.running) return send(409, { ok: false, error: "已经在跑了", ...warmState })
          try {
            const file = join(voiceDir(), "phrases.txt")
            const list = existsSync(file)
              ? readFileSync(file, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"))
              : []
            if (!list.length) return send(400, { ok: false, error: "phrases.txt 是空的" })
            const engine = url.searchParams.get("engine") || await resolveVoiceEngine()
            warmPhrases(list, engine)
            return send(200, { ok: true, started: true, total: list.length, engine })
          } catch (error) {
            return send(500, { ok: false, error: String(error) })
          }
        }
        if (url.pathname === "/lanyuxi/voice") {
          const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
          const engineDir = config.gptSovitsDir || "E:\\GPT-SoVITS"
          const countFiles = (dir) => {
            try { return existsSync(dir) ? readdirSync(dir).length : 0 } catch { return 0 }
          }
          let ffmpegOk = false
          try { ffmpegOk = spawnSync(config.ffmpegPath || "ffmpeg", ["-version"], { windowsHide: true, timeout: 5000 }).status === 0 } catch {}
          const active = await resolveVoiceEngine()
          const alive = await engineAlive()
          if (alive && voiceState.status !== "running") { voiceState.status = "running" }
          return send(200, {
            activeEngine: active,
            selectedEngine: settings.voiceEngine,
            voiceLang: settings.voiceLang,
            refText: (() => { try { const p = join(home, "voice", "ref.txt"); return existsSync(p) ? readFileSync(p, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#")).join("") : (config.gptSovitsPrompt || "") } catch { return "" } })(),
            installDir: voiceSettingsDir(),
            installOk: engineLaunchTarget().ok,
            process: voiceState,
            engineAlive: alive,
            warm: warmState,
            engine: { dir: engineDir, installed: existsSync(engineDir) },
            ffmpeg: ffmpegOk,
            samples: countFiles(join(home, "voice")),
            cache: countFiles(join(home, "voice", "cache")),
            enabled: Boolean(config.voiceEnabled),
            // 两档情绪还没落地（只有一份 ref.wav），面板照实说
            emotionTiers: [],
            emotionImplemented: false,
          })
        }
        if (url.pathname === "/lanyuxi/assets") {
          if (req.method === "POST") {
            const file = url.searchParams.get("file")
            const flag = url.searchParams.get("canSend")
            if (!file || (flag !== "1" && flag !== "0")) {
              return send(400, { ok: false, error: "要 file 和 canSend=1|0" })
            }
            try {
              const r = markImage(file, flag === "1")
              return send(200, { ok: true, ...r })
            } catch (error) {
              return send(400, { ok: false, error: String(error?.message || error) })
            }
          }
          const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
          const listDir = (dir) => {
            try {
              if (!existsSync(dir)) return []
              return readdirSync(dir, { withFileTypes: true })
                .filter((e) => e.isFile())
                .map((e) => {
                  const st = statSync(join(dir, e.name))
                  return { name: e.name, size: st.size, mtime: st.mtimeMs }
                })
                .sort((a, b) => b.mtime - a.mtime)
            } catch { return [] }
          }
          const countMood = (mood) => listDir(join(home, "stickers", mood)).length
          const monthDir = (base) => join(home, base, new Date().getFullYear() + "-" + z2(new Date().getMonth() + 1))
          const diaryList = (kind) => {
            const out = []
            try {
              const root = join(home, "diary", kind)
              if (!existsSync(root)) return out
              for (const month of readdirSync(root, { withFileTypes: true })) {
                if (!month.isDirectory()) continue
                for (const file of listDir(join(root, month.name))) out.push({ name: month.name + "/" + file.name, mtime: file.mtime })
              }
            } catch {}
            return out.sort((a, b) => b.mtime - a.mtime).slice(0, 8)
          }
          return send(200, {
            stickers: { happy: countMood("happy"), speechless: countMood("speechless"), coy: countMood("coy"), fierce: countMood("fierce") },
            recentStickers: [].concat(
              listDir(join(home, "stickers", "happy")).slice(0, 2).map((x) => ({ name: "开心/" + x.name, size: x.size })),
              listDir(join(home, "stickers", "speechless")).slice(0, 1).map((x) => ({ name: "无语/" + x.name, size: x.size })),
              listDir(join(home, "stickers", "coy")).slice(0, 1).map((x) => ({ name: "撒娇/" + x.name, size: x.size })),
              listDir(join(home, "stickers", "fierce")).slice(0, 1).map((x) => ({ name: "凶/" + x.name, size: x.size })),
            ),
            images: (() => {
              const month = new Date().getFullYear() + "-" + z2(new Date().getMonth() + 1)
              return listDir(join(home, "images", month)).slice(0, 6).map((x) => ({
                name: x.name,
                size: x.size,
                mtime: x.mtime,
                file: month + "/" + x.name,
                canSend: imageCanSend(join(home, "images", month, x.name)),
              }))
            })(),
            diary: { toOwner: diaryList("to-owner"), private: diaryList("private") },
          })
        }
        if (url.pathname === "/lanyuxi/growth") {
          const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
          // 只读聚合：文件不在就是空数据，readGrowth 自己兜住异常，这里不会 500
          return send(200, readGrowth({ homeDir: home, limit: url.searchParams.get("limit"), kind: url.searchParams.get("kind") }))
        }
        if (url.pathname === "/lanyuxi/overview") {
          const countFiles = (dir) => {
            try {
              if (!existsSync(dir)) return 0
              let n = 0
              const stack = [dir]
              while (stack.length) {
                const cur = stack.pop()
                for (const entry of readdirSync(cur, { withFileTypes: true })) {
                  if (entry.isDirectory()) stack.push(join(cur, entry.name))
                  else n += 1
                }
              }
              return n
            } catch { return 0 }
          }
          const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
          const recent = []
          let sentToday = 0
          let receivedToday = 0
          try {
            const dir = join(config.sessionCwd || process.cwd(), "transcript", new Date().getFullYear() + "-" + z2(new Date().getMonth() + 1))
            const file = join(dir, z2(new Date().getDate()) + ".md")
            if (existsSync(file)) {
              const lines = readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean)
              for (const line of lines) {
                if (line.indexOf("**蓝余汐**") >= 0) sentToday += 1
                else receivedToday += 1
              }
              for (const line of lines.slice(-10).reverse()) recent.push(line)
            }
          } catch {}
          const cur = sessionState.current
          return send(200, {
            connected, verified, selfId, selfNickname, ownerQq: config.ownerQq,
            mood: moodLine(),
            allowGroups: config.allowGroups || [],
            muted: muted(), socialPaused: Boolean(brakes.socialPaused), biliPaused: Boolean(brakes.biliPaused),
            todaySent: sentToday || quota.count,
            sentToday,
            receivedToday,
            maxOutboundPerDay: config.maxOutboundPerDay,
            received: diag.messages,
            blocked: diag.guardBlocked || 0,
            mutedSkip: diag.mutedSkip || 0,
            socialSkip: diag.socialSkip || 0,
            session: cur ? { id: cur.id, segment: Number((String(cur.id).match(/(\d+)$/) || [])[1]) || sessionState.seq || 1, chars: cur.chars, limit: currentLimit(), percent: Math.round(cur.chars / currentLimit() * 100) } : null,
            recent,
            assets: {
              stickers: countFiles(join(home, "stickers")),
              images: countFiles(join(home, "images")),
              diary: countFiles(join(home, "diary")),
              backups: existsSync(join(config.sessionCwd || process.cwd(), "backup")) ? readdirSync(join(config.sessionCwd || process.cwd(), "backup")).length : 0,
            },
          })
        }
        if (url.pathname === "/lanyuxi/brakes") {
          const snapshot = () => ({
            muted: muted(),
            muteUntil: Number(brakes.muteUntil || 0),
            socialPaused: Boolean(brakes.socialPaused),
            biliPaused: Boolean(brakes.biliPaused),
            guardBlocked: diag.guardBlocked || 0,
            mutedSkip: diag.mutedSkip || 0,
            socialSkip: diag.socialSkip || 0,
          })
          if (req.method === "POST") {
            const action = url.searchParams.get("action") || ""
            if (action === "mute") brakes.muteUntil = Date.now() + 2 * 60 * 60 * 1000
            if (action === "unmute") brakes.muteUntil = 0
            if (action === "social-on") brakes.socialPaused = true
            if (action === "social-off") brakes.socialPaused = false
            if (action === "bili-on") brakes.biliPaused = true
            if (action === "bili-off") brakes.biliPaused = false
            saveBrakes()
            return send(200, snapshot())
          }
          return send(200, snapshot())
        }
        if (url.pathname === "/lanyuxi/persona") {
          if (req.method === "POST") {
            let body = ""
            req.on("data", (chunk) => { body += chunk })
            req.on("end", () => {
              try {
                const payload = body ? JSON.parse(body) : {}
                if (typeof payload.card === "string") writePersonaFile("人格卡.md", payload.card)
                if (typeof payload.aliases === "string") writePersonaFile("称呼.txt", payload.aliases)
                if (typeof payload.addFix === "string") addFix(payload.addFix)
                if (typeof payload.banned === "string") writePersonaFile("禁说清单.md", payload.banned)
                send(200, { ok: true, card: readPersonaFile("人格卡.md"), fixes: fixList(), aliases: ownerAliases(), banned: guardTerms() })
              } catch (error) {
                send(500, { ok: false, error: String(error) })
              }
            })
            return
          }
          return send(200, { card: readPersonaFile("人格卡.md"), fixes: fixList(), aliases: ownerAliases(), banned: guardTerms() })
        }
        if (url.pathname === "/lanyuxi/open") {
          const target = url.searchParams.get("target") || ""
          const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
          const map = {
            backup: join(config.sessionCwd || process.cwd(), "backup"),
            transcript: join(config.sessionCwd || process.cwd(), "transcript"),
            home,
            persona: join(home, "persona"),
            diary: join(home, "diary"),
            stickers: join(home, "stickers"),
            images: join(home, "images"),
          }
          const dir = map[target]
          if (!dir) return send(400, { ok: false, error: "不认识的目录" })
          try {
            mkdirSync(dir, { recursive: true })
            spawn("explorer.exe", [dir], { detached: true, stdio: "ignore", windowsHide: false }).unref()
            return send(200, { ok: true, dir })
          } catch (error) {
            return send(500, { ok: false, error: String(error), dir })
          }
        }
        if (url.pathname === "/lanyuxi/backup") {
          if (req.method === "POST") {
            const r = backupSessions("manual")
            return send(r.ok ? 200 : 500, r)
          }
          const root = backupRoot()
          const list = existsSync(root) ? readdirSync(root).sort().reverse().slice(0, 10) : []
          return send(200, { root, backups: list, lastBackup: diag.lastBackup || null, error: diag.backupError || "" })
        }
        // —— 表情库体检：把"头像/照片混进表情库"的嫌疑项列出来，可一键移出（不删，挪到 _quarantine）——
        if (url.pathname === "/lanyuxi/stickers/audit") {
          const home = config.homeDir || "E:\\dsh-foundry\\lanyuxi-home"
          // 判据只认一件事：内容与 avatar/ 或 inbox/ 里的文件完全相同（= 真把头头像当表情收了）。
          // 早期版本用"png/jpg 且 <400KB"当嫌疑判据，会把 36 张真表情误判——已废弃。
          const srcHashes = new Map()
          for (const dirName of ["avatar", "inbox"]) {
            const d = join(home, dirName)
            if (!existsSync(d)) continue
            for (const e of readdirSync(d, { withFileTypes: true })) {
              if (!e.isFile()) continue
              try {
                const h = createHash("md5").update(readFileSync(join(d, e.name))).digest("hex")
                srcHashes.set(h, dirName + "\\" + e.name)
              } catch {}
            }
          }
          const out = []
          for (const mood of ["happy", "speechless", "coy", "fierce"]) {
            const dir = join(home, "stickers", mood)
            if (!existsSync(dir)) continue
            for (const e of readdirSync(dir, { withFileTypes: true })) {
              if (!e.isFile()) continue
              let size = 0
              let mtime = 0
              try { const st = statSync(join(dir, e.name)); size = st.size; mtime = st.mtimeMs } catch {}
              const ext = (e.name.match(/\.[a-z0-9]+$/i) || [""])[0].toLowerCase()
              if (![".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(ext)) continue
              let reason = ""
              try {
                const h = createHash("md5").update(readFileSync(join(dir, e.name))).digest("hex")
                if (srcHashes.has(h)) reason = "与 " + srcHashes.get(h) + " 内容相同"
              } catch {}
              out.push({ mood, name: e.name, size, mtime, suspect: Boolean(reason), reason })
            }
          }
          if (req.method === "POST") {
            const apply = url.searchParams.get("apply") === "1"
            const targets = out.filter((x) => x.suspect)
            if (!apply) return send(200, { ok: true, dryRun: true, suspects: targets, total: out.length })
            let moved = 0
            const destRoot = join(home, "stickers", "_quarantine")
            for (const x of targets) {
              try {
                const destDir = join(destRoot, x.mood)
                mkdirSync(destDir, { recursive: true })
                renameSync(join(home, "stickers", x.mood, x.name), join(destDir, x.name))
                moved += 1
              } catch (error) { diag.stickerQuarantineError = String(error) }
            }
            diag.stickersQuarantined = (diag.stickersQuarantined || 0) + moved
            logger.info?.("[lanyuxi] 表情库体检：移出嫌疑项 " + moved + " 个")
            return send(200, { ok: true, moved, dest: destRoot })
          }
          return send(200, { ok: true, total: out.length, suspects: out.filter((x) => x.suspect) })
        }

        // —— 她的会话段：列出 / 切换（旧段被归档后，主人得能自己指定"让她用哪一段"）——
        if (url.pathname === "/lanyuxi/segments") {
          const root = sessionsRoot()
          let list = []
          try {
            if (existsSync(root)) {
              list = readdirSync(root, { withFileTypes: true })
                .filter((e) => e.isDirectory() && /^lanyuxi-msg2-\d+$/.test(e.name))
                .map((e) => {
                  const file = join(root, e.name, "session.v4.jsonl.zstd")
                  let mtime = 0
                  let size = 0
                  try { const st = statSync(file); mtime = st.mtimeMs; size = st.size } catch {}
                  return { id: e.name, mtime, size, isCurrent: Boolean(sessionState.current && sessionState.current.id === e.name) }
                })
                .sort((a, b) => b.mtime - a.mtime)
            }
          } catch (error) { diag.segmentsError = String(error) }
          return send(200, { current: sessionState.current ? sessionState.current.id : "", segments: list })
        }
        if (url.pathname === "/lanyuxi/segment") {
          if (req.method !== "POST") return send(405, { ok: false, error: "用 POST" })
          const use = String(url.searchParams.get("use") || "").trim()
          if (!/^lanyuxi-msg2-\d+$/.test(use)) return send(400, { ok: false, error: "会话 id 不合法" })
          if (!existsSync(join(sessionsRoot(), use))) return send(404, { ok: false, error: "找不到这个会话：" + use })
          const today = ymd(new Date())
          const prevId = sessionState.current && sessionState.current.id !== use ? sessionState.current.id : "lanyuxi-msg2-002"
          let prevSummary = []
          try { prevSummary = buildPrevSummary() } catch {}
          sessionState.current = {
            id: use,
            chars: 0,
            firstDay: today,
            lastDay: today,
            prevId,
            prevSummary,
            builtWithSetup: true,
            titleBase: "",
          }
          saveSessionState()
          agentHandle = null
          diag.currentSwitched = use
          logger.info?.("[lanyuxi] 当前会话切到 " + use)
          return send(200, { ok: true, current: use, prevId })
        }
        if (url.pathname === "/lanyuxi/settings") {
          if (req.method === "POST") {
            const q = Number(url.searchParams.get("rolloverPercent"))
            if (Number.isFinite(q) && q >= 10 && q <= 90) {
              settings.rolloverPercent = Math.round(q)
              saveSettings()
            }
            const en = url.searchParams.get("backupEnabled")
            if (en === "1" || en === "0") {
              settings.backupEnabled = en === "1"
              saveSettings()
            }
            const h = Number(url.searchParams.get("backupHours"))
            if (Number.isFinite(h) && h >= 1 && h <= 72) {
              settings.backupHours = Math.round(h)
              saveSettings()
            }
            const echo = url.searchParams.get("echoSystemPrompt")
            if (echo === "1" || echo === "0") {
              settings.echoSystemPrompt = echo === "1"
              saveSettings()
              logger.info?.("[lanyuxi] 系统提示回显：" + (settings.echoSystemPrompt ? "开" : "关"))
            }
          }
          const cur = sessionState.current
          return send(200, {
            rolloverPercent: settings.rolloverPercent,
            backupHours: settings.backupHours,
            backupEnabled: settings.backupEnabled,
            echoSystemPrompt: Boolean(settings.echoSystemPrompt),
            contextWindowTokens: config.contextWindowTokens || 1048576,
            limitChars: currentLimit(),
            usedChars: cur ? cur.chars : 0,
            sessionId: cur ? cur.id : "",
            segment: sessionState.seq || 0,
          })
        }
        if (url.pathname === "/lanyuxi/diag") {
          return send(200, { ...diag, connected, selfId, ownerQq: config.ownerQq, allowGroups: config.allowGroups })
        }
        if (url.pathname === "/lanyuxi/test") {
          if (!connected) return send(503, { ok: false, detail: "还没连上 NapCat" })
          try {
            const info = await request("get_login_info", {})
            const st = await request("get_status", {})
            selfId = String(info?.user_id ?? selfId)
      selfNickname = String(info?.nickname ?? selfNickname)
            let sent = false
            if (config.ownerQq) {
              const stamp = new Date().toLocaleTimeString("zh-CN", { hour12: false })
              await request("send_private_msg", {
                user_id: Number(config.ownerQq),
                message: [{ type: "text", data: { text: "【蓝余汐】收发测试 " + stamp } }],
              })
              sent = true
            }
            verified = true
            verifyDetail = sent ? "已向主人发送测试消息" : "API 往返正常"
            return send(200, { ok: true, selfId, online: st?.online, sent, detail: verifyDetail })
          } catch (error) {
            verified = false
            verifyDetail = String(error)
            return send(500, { ok: false, detail: verifyDetail })
          }
        }
        if (url.pathname === "/lanyuxi/webui") {
          let token = ""
          try {
            const raw = readFileSync(join(config.napcatDir, "napcat", "config", "webui.json"), "utf8")
            token = JSON.parse(raw).token ?? ""
          } catch {}
          const base = (config.napcatPanel || "http://127.0.0.1:6100").replace(/\/+$/, "")
          const url = token ? (base + "/webui?token=" + encodeURIComponent(token)) : (base + "/webui")
          // 不再回 token 字段：面板只用 url，别的地方也不需要看见它
          // 注意：NapCat 的 WebUI **不认 URL 上的 token**（只认登录框里粘进去的），
          // 所以把 token 一并返回，让面板显示出来方便复制。
          return send(200, { url, token })
        }
        if (url.pathname === "/lanyuxi/qr") {
          try {
            if (!existsSync(qrPath)) return send(404, { error: "还没有二维码（NapCat 可能没在跑）" })
            const age = Date.now() - statSync(qrPath).mtimeMs
            if (age > 5 * 60 * 1000) return send(409, { error: "二维码已过期（NapCat 没在跑）", ageMs: age })
            // 文件新鲜 ≠ 码能扫：NapCat 的 WS 没在监听说明它没真正跑起来，图多半是上一次留下的
            // 注意：没登录成功时 OneBot 的 WS 本来就不会监听——不能拿它当"码是旧的"判据，
            // 那样会把首次扫码登录这条正路堵死。只把状态放进响应头，供面板提示。
            const endpoint = readNapcatEndpoint(config.napcatDir) || {}
            const wsUp = await portOpen(endpoint.port ?? 3001)
            res.setHeader("x-ws-up", wsUp ? "1" : "0")
            const buf = readFileSync(qrPath)
            res.setHeader("x-qr-mtime", String(statSync(qrPath).mtimeMs))
            return send(200, buf, "image/png")
          } catch (error) {
            return send(500, { error: String(error) })
          }
        }
        return send(404, { error: "unknown" })
        },
      })
      routeRegistered = true
      // 主人定的规矩：DSH 一重启就把 NapCat 关掉，直到下一次点「扫码绑定」才重新拉起
      shutdownNapcatOnBoot("DSH 启动")
      return dispose
    }, "lanyuxi: 面板接口")
  })

  ctx.effect(() => {
    const backupTimer = setInterval(() => {
      if (!settings.backupEnabled) return
      const interval = (settings.backupHours || 24) * 60 * 60 * 1000
      if (lastBackupAt && Date.now() - lastBackupAt < interval) return
      const idle = !lastActivityAt || Date.now() - lastActivityAt > 12 * 60 * 60 * 1000
      if (idle) return
      if (!sessionsChangedSince(lastBackupAt)) return
      backupSessions("scheduled")
    }, 60 * 1000)
    return () => clearInterval(backupTimer)
  }, "lanyuxi: 会话备份")

  ctx.effect(() => {
    const timer = setTimeout(() => {
      const want = settings.voiceEngine || config.voiceEngine || "auto"
      if (want === "off" || want === "sapi" || want === "edge-tts") return
      startEngine().catch((error) => { diag.voiceError = String(error) })
    }, 5000)
    return () => clearTimeout(timer)
  }, "lanyuxi: 语音引擎自启")

  // 重载后不必等 QQ 消息：每 5 秒试一次把系统提示挂到当前会话上，挂上就停
  ctx.effect(() => {
    let tries = 0
    const timer = setInterval(() => {
      if (systemSectionReady || tries >= 12) { clearInterval(timer); return }
      tries += 1
      const agents = ctx.get("agents")
      const key = sessionState.current ? sessionState.current.id : ""
      if (!agents || !key) return
      let agent
      try { agent = agents.get(key) } catch { return }
      if (!agent) return
      try { setupAgentPrompt(agent) } catch (error) { markSystemSection("failed: " + String(error)) }
    }, 5000)
    return () => clearInterval(timer)
  }, "lanyuxi: 系统提示挂载")

  ctx.effect(() => {
    const queueTimer = setInterval(drainOutbox, 2000)
    return () => clearInterval(queueTimer)
  }, "lanyuxi: 发送队列")

  ctx.effect(() => {
    closed = false
    connect()
    return () => {
      closed = true
      clearTimeout(reconnectTimer)
      try { socket?.close() } catch {}
    }
  }, "lanyuxi: QQ 通道")

  logger.info?.("[lanyuxi] QQ 通道已装载")
}