window.__ModuleLoader__.load({
  id: 'dsh-lanyuxi',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /* 原型样式（docs/mockups/panel.html 原样搬运，只做了作用域隔离） */
    const CSS = "\n& *{box-sizing:border-box;margin:0;padding:0}\n&{\n --bg:#0b0e14; --panel:#11151d; --card:#151b24; --card2:#1a212c; --line:#232c39;\n --text:#e6edf3; --muted:#8b98a8; --accent:#5b8cff; --accent2:#a06bff;\n --ok:#3fb950; --warn:#d29922; --bad:#f85149; --pink:#ff7ab6;\n}\n&{height:100%}\n&{background:var(--bg);color:var(--text);font:14px/1.55 \"Microsoft YaHei UI\",\"Microsoft YaHei\",system-ui,-apple-system,\"Segoe UI\",sans-serif;-webkit-font-smoothing:antialiased}\n.app{display:grid;grid-template-columns:236px 1fr;min-height:100vh}\n.side{background:var(--panel);border-right:1px solid var(--line);padding:18px 14px;display:flex;flex-direction:column;gap:14px}\n.brand{display:flex;align-items:center;gap:10px;padding:4px 6px 14px;border-bottom:1px solid var(--line)}\n.logo{width:38px;height:38px;border-radius:12px;background:linear-gradient(140deg,var(--accent),var(--accent2));display:grid;place-items:center;font-weight:700;font-size:17px;color:#fff;box-shadow:0 6px 18px rgba(91,140,255,.28)}\n.bname{font-weight:700;font-size:15px;letter-spacing:.5px}\n.bver{font-size:11px;color:var(--muted)}\nnav{display:flex;flex-direction:column;gap:4px}\n.navbtn{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--muted);cursor:pointer;font-size:13.5px;text-align:left;transition:.15s}\n.navbtn:hover{background:var(--card);color:var(--text)}\n.navbtn.on{background:linear-gradient(90deg,rgba(91,140,255,.18),rgba(160,107,255,.08));color:#dfe7ff;border-color:rgba(91,140,255,.35)}\n.navbtn .ic{width:18px;text-align:center;opacity:.9}\n.side-foot{margin-top:auto;padding:10px 12px;border-top:1px solid var(--line);font-size:12px;color:var(--muted);display:flex;align-items:center;gap:8px}\n.dot{width:8px;height:8px;border-radius:50%;background:var(--muted);flex:0 0 auto}\n.dot.ok{background:var(--ok);box-shadow:0 0 0 4px rgba(63,185,80,.14)}\n.dot.off{background:#3b4451}\n.dot.warn{background:var(--warn);box-shadow:0 0 0 4px rgba(210,153,34,.14)}\n.main{display:flex;flex-direction:column;min-width:0}\n.topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 22px;border-bottom:1px solid var(--line);background:rgba(11,14,20,.7);backdrop-filter:blur(6px);position:sticky;top:0;z-index:5}\n.crumb{font-weight:600;letter-spacing:.3px}\n.top-actions{display:flex;align-items:center;gap:10px}\n.btn{border:1px solid var(--line);background:var(--card2);color:var(--text);padding:7px 13px;border-radius:9px;cursor:pointer;font-size:13px;transition:.15s}\n.btn:hover{border-color:#33405a;background:#1e2734}\n.btn.primary{background:linear-gradient(140deg,var(--accent),#4a6fe0);border-color:transparent;color:#fff;font-weight:600}\n.btn.primary:hover{filter:brightness(1.08)}\n.btn.ghost{background:transparent}\n.btn.danger{color:#ffb4ae;border-color:rgba(248,81,73,.35)}\n.lyx-spin{width:34px;height:34px;border:3px solid rgba(91,140,255,.22);border-top-color:#5b8cff;border-radius:50%;animation:lyxspin .9s linear infinite}\n@keyframes lyxspin{to{transform:rotate(360deg)}}\n.qrbox.clickable{cursor:pointer}\n.btn.exit{background:linear-gradient(140deg,#e5484d,#b8343b);border-color:transparent;color:#fff;font-weight:600}\n.btn.exit:hover{filter:brightness(1.08)}\n.pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--muted)}\n.pill.ok{color:#8ff0a4;border-color:rgba(63,185,80,.35);background:rgba(63,185,80,.10)}\n.pill.warn{color:#ffd479;border-color:rgba(210,153,34,.35);background:rgba(210,153,34,.10)}\n.pill.off{color:#9aa6b6}\n.content{padding:22px;display:flex;flex-direction:column;gap:18px}\n.view{display:none;flex-direction:column;gap:18px}\n.view.on{display:flex}\n.grid{display:grid;gap:14px}\n.g3{grid-template-columns:repeat(3,1fr)}\n.g2{grid-template-columns:repeat(2,1fr)}\n@media(max-width:960px){.g3,.g2{grid-template-columns:1fr}.app{grid-template-columns:1fr}.side{flex-direction:row;overflow:auto;align-items:center}.side nav{flex-direction:row}.side-foot{border:0;margin:0}}\n.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px}\n.card h3{font-size:13px;color:var(--muted);font-weight:600;letter-spacing:.4px;text-transform:none;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between}\n.hero{background:linear-gradient(135deg,rgba(91,140,255,.14),rgba(160,107,255,.10) 60%,transparent);border:1px solid rgba(91,140,255,.28)}\n.hero .quote{font-size:15px;line-height:1.75;color:#e9efff}\n.hero .who{margin-top:10px;font-size:12px;color:var(--muted)}\n.plat{display:flex;align-items:center;gap:12px}\n.plat .ico{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-weight:700;font-size:15px;color:#fff}\n.i-qq{background:linear-gradient(140deg,#12b7f5,#0a86c9)}\n.i-bili{background:linear-gradient(140deg,#ff6699,#e83e8c)}\n.i-wx{background:linear-gradient(140deg,#3fbf5f,#1f9d55)}\n.plat .meta{flex:1;min-width:0}\n.plat .nm{font-weight:600;font-size:14px}\n.plat .sub{font-size:12px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px dashed rgba(35,44,57,.9)}\n.row:first-of-type{border-top:0}\n.row .lbl{font-size:13px}\n.row .hint{font-size:11.5px;color:var(--muted);margin-top:3px}\n.sw{width:42px;height:24px;border-radius:999px;background:#2a3441;position:relative;cursor:pointer;border:1px solid var(--line);flex:0 0 auto;transition:.18s}\n.sw:after{content:\"\";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#7d8896;transition:.18s}\n.sw.on{background:rgba(91,140,255,.35);border-color:rgba(91,140,255,.55)}\n.sw.on:after{left:20px;background:#cfe0ff}\n.stat{display:flex;align-items:baseline;gap:8px}\n.stat b{font-size:26px;font-weight:700;letter-spacing:.5px}\n.stat span{font-size:12px;color:var(--muted)}\n.bars{display:flex;flex-direction:column;gap:9px;margin-top:4px}\n.bar{height:8px;border-radius:99px;background:#202834;overflow:hidden}\n.bar>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--accent),var(--accent2))}\n.barrow{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:5px}\n.mono{font-family:Consolas,ui-monospace,monospace;font-size:12px;color:#b7c4d6;background:#0e131b;border:1px solid var(--line);border-radius:8px;padding:7px 9px;word-break:break-all}\ntextarea,input[type=text]{width:100%;background:#0e131b;border:1px solid var(--line);border-radius:10px;color:var(--text);padding:10px 12px;font:inherit;resize:vertical;outline:none}\ntextarea:focus,input:focus{border-color:rgba(91,140,255,.55)}\n.tags{display:flex;flex-wrap:wrap;gap:8px}\n.tag{font-size:12px;padding:5px 10px;border-radius:999px;background:var(--card2);border:1px solid var(--line);color:#c3cfdd}\n.tag.pink{color:#ffc3dc;border-color:rgba(255,122,182,.35);background:rgba(255,122,182,.10)}\n.tag.blue{color:#c2d6ff;border-color:rgba(91,140,255,.35);background:rgba(91,140,255,.10)}\n.tag.green{color:#a5efb8;border-color:rgba(63,185,80,.3);background:rgba(63,185,80,.10)}\n.mask{position:fixed;inset:0;background:rgba(4,6,10,.72);backdrop-filter:blur(3px);display:none;place-items:center;z-index:20;padding:20px}\n.mask.on{display:grid}\n.modal{width:min(430px,100%);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.5)}\n.modal h2{font-size:16px;margin-bottom:4px}\n.modal .m-sub{font-size:12.5px;color:var(--muted);margin-bottom:16px}\n.qrwrap{display:grid;place-items:center;margin:6px 0 16px}\n.qrbox{background:#fff;padding:10px;border-radius:12px;position:relative}\n.qrbox canvas{display:block;border-radius:4px}\n.qrscan{position:absolute;inset:10px;border-radius:4px;overflow:hidden;pointer-events:none}\n.qrscan:after{content:\"\";position:absolute;left:0;right:0;height:38%;background:linear-gradient(180deg,rgba(91,140,255,0),rgba(91,140,255,.55),rgba(91,140,255,0));animation:sc 1.8s linear infinite}\n@keyframes sc{0%{top:-38%}100%{top:100%}}\n.steps{font-size:12.5px;color:var(--muted);display:flex;flex-direction:column;gap:6px;margin-bottom:16px}\n.steps b{color:#cfdcf0;font-weight:600}\n.mstate{font-size:12.5px;text-align:center;margin-bottom:14px;color:#9fb2cc}\n.mstate.ok{color:#8ff0a4}\n.mact{display:flex;gap:10px}\n.mact .btn{flex:1;text-align:center}\n.toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(12px);background:#1b2331;border:1px solid #2e3a4d;color:#dbe6f6;padding:9px 16px;border-radius:10px;font-size:13px;opacity:0;transition:.22s;z-index:30;pointer-events:none}\n.toast.on{opacity:1;transform:translateX(-50%) translateY(0)}\n.sec-title{font-size:12px;color:var(--muted);letter-spacing:.6px;margin:2px 0 -4px}\n.diary{display:flex;flex-direction:column;gap:8px}\n.ditem{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px;border-radius:10px;background:var(--card2);border:1px solid var(--line);font-size:13px}\n.ditem .dt{color:var(--muted);font-size:11.5px;flex:0 0 auto}\n.lock{font-size:11.5px;color:#ffb4ae;border:1px solid rgba(248,81,73,.3);background:rgba(248,81,73,.08);padding:5px 9px;border-radius:8px;margin-top:10px}\n.small{font-size:11.5px;color:var(--muted)}\n.kv{display:grid;grid-template-columns:110px 1fr;gap:8px 12px;font-size:13px;align-items:center}\n.kv .k{color:var(--muted);font-size:12.5px}\n.radio{display:flex;gap:8px;flex-wrap:wrap}\n.radio i{font-style:normal;cursor:pointer;font-size:12.5px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--card2);color:var(--muted)}\n.radio i.on{color:#dbe7ff;border-color:rgba(91,140,255,.55);background:rgba(91,140,255,.14)}\ndetails{border-top:1px dashed rgba(35,44,57,.9);padding-top:9px;margin-top:4px}\nsummary{cursor:pointer;font-size:12.5px;color:var(--muted);outline:none}\nsummary:hover{color:#c3cfdd}\n\n.av{padding:0;overflow:hidden}\n.av svg{display:block;width:100%;height:100%}\n.ico{padding:0;overflow:hidden;background:transparent;border:0}\n.ico svg{display:block}\n.pl{display:flex;align-items:center;gap:6px}\n.pl svg{width:16px;height:16px;flex:0 0 auto}\n.vids{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}\n@media(max-width:900px){.vids{grid-template-columns:1fr}}\n.vid{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card2)}\n.cover{height:92px;display:grid;place-items:center;position:relative}\n.cover.c1{background:linear-gradient(135deg,#2b3a63,#5b8cff)}\n.cover.c2{background:linear-gradient(135deg,#4a2b3f,#ff7ab6)}\n.cover.c3{background:linear-gradient(135deg,#1f3a33,#3fb950)}\n.dur{position:absolute;right:8px;bottom:7px;font-size:11px;color:#fff;background:rgba(0,0,0,.45);padding:1px 6px;border-radius:6px}\n.vt{font-size:13px;font-weight:600;padding:9px 11px 2px;line-height:1.4}\n.vc{font-size:12px;color:var(--muted);padding:4px 11px 11px;line-height:1.5}\n.homelist{display:flex;flex-direction:column;gap:7px}\n.hrow{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:10px;background:var(--card2);border:1px solid var(--line);text-decoration:none;color:var(--text);font-size:13px}\n.hrow:hover{border-color:rgba(91,140,255,.5);background:#1f2836}\n.hrow .hn{flex:1;display:flex;align-items:center;gap:8px}\n.hrow .hv{color:var(--muted);font-size:12px}\n.hrow .go{color:#9fc0ff;font-size:12px}\n\n.logo.av{background:linear-gradient(140deg,#5b8cff,#8a5bff);padding:0;overflow:hidden;display:grid;place-items:center}\n.logo.av img{width:100%;height:100%;object-fit:contain;display:block;transform:scale(1.22)}\n.ico{background:#fff;border-radius:11px;padding:3px;border:0}\n.ico svg{display:block;width:26px;height:26px}\n.pl svg{width:16px;height:16px;flex:0 0 auto}\n\n&{--muted:#93a1b3}\n.small,.hint,.sub,.dt,.bver,.m-sub,.mstate,.steps{font-size:12px}\n.navbtn:focus-visible,.btn:focus-visible,.sw:focus-visible,.hrow:focus-visible,a.pill:focus-visible,summary:focus-visible{outline:2px solid #7aa2ff;outline-offset:2px;border-radius:10px}\n.sw{display:inline-block;padding:0;font:inherit}\n.todo{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;border:1px solid rgba(210,153,34,.28);background:rgba(210,153,34,.07);border-radius:12px}\n.todo .lbl{font-size:12.5px;color:#ffd479;font-weight:600;margin-right:2px}\n.todo a{font-size:12.5px}\n.dot.bad{background:var(--bad);box-shadow:0 0 0 4px rgba(248,81,73,.14)}\n.card.stale{border-color:rgba(248,81,73,.4);background:linear-gradient(180deg,rgba(248,81,73,.06),transparent)}\n.more{width:100%;margin-top:10px;font-size:12.5px}\n@media (prefers-reduced-motion: reduce){.qrscan:after{animation:none}*{transition:none!important;animation:none!important}}\n\n.card.stale{background:linear-gradient(180deg,rgba(248,81,73,.07),transparent)}\n.states{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}\n@media(max-width:900px){.states{grid-template-columns:1fr}}\n.state{border:1px solid var(--line);border-radius:12px;background:var(--card2);padding:12px}\n.state .st-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}\n.state .st-tag{font-size:11.5px;color:var(--muted)}\n.skel{height:12px;border-radius:6px;background:linear-gradient(90deg,#1b2331 25%,#242e3e 37%,#1b2331 63%);background-size:400% 100%;animation:sk 1.4s ease infinite;margin-bottom:8px}\n.skel.w60{width:60%}\n@keyframes sk{0%{background-position:100% 50%}100%{background-position:0 50%}}\n.empty{text-align:center;color:var(--muted);font-size:12.5px;padding:14px 6px;border:1px dashed var(--line);border-radius:10px}\n.fail{border-color:rgba(248,81,73,.45)}\n\n.navbtn .ic{width:18px;height:18px;display:grid;place-items:center;opacity:.92}\n.navbtn .ic svg{display:block;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\n.navbtn.on .ic{opacity:1}\n.todo{display:flex;align-items:center;gap:13px;padding:11px 14px;border:1px solid rgba(210,153,34,.26);border-radius:14px;background:linear-gradient(90deg,rgba(210,153,34,.10),rgba(210,153,34,.02) 45%,rgba(210,153,34,0))}\n.todo-badge{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;flex:0 0 auto;color:#ffd479;background:rgba(210,153,34,.14);border:1px solid rgba(210,153,34,.32)}\n.todo-badge svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\n.todo-count{font-size:13px;font-weight:600;color:#ffd479;white-space:nowrap;letter-spacing:.3px}\n.todo-list{display:flex;align-items:center;gap:2px;flex:1;flex-wrap:wrap;min-width:0}\n.todo-list a{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:#c6d3e4;text-decoration:none;padding:5px 10px;border-radius:9px;border:1px solid transparent;transition:.15s}\n.todo-list a:hover{background:#1b2331;border-color:var(--line);color:#e6edf3}\n.todo-list a .arw{display:inline-flex;opacity:.45;transition:.15s}\n.todo-list a:hover .arw{opacity:.9;transform:translateX(2px)}\n.todo-list a .arw svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.todo-ok{font-size:12px;color:#8ff0a4;white-space:nowrap;padding-left:6px;border-left:1px solid rgba(35,44,57,.9)}\n\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px}\n.btn svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}\n.crumb{display:flex;align-items:center;gap:8px}\n.crumb-ic{width:16px;height:16px;display:grid;place-items:center;color:#9fb2cc}\n.crumb-ic svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\n\n.btn{cursor:pointer;transition:background .16s,border-color .16s,color .16s,transform .08s,box-shadow .16s}\n.btn:hover{background:#212b3a;border-color:#33405a;color:#fff}\n.btn.primary:hover{background:linear-gradient(140deg,#6a97ff,#5578ea);border-color:transparent;box-shadow:0 8px 20px rgba(91,140,255,.28)}\n.btn.ghost:hover{background:#1c2634}\n.btn:active{transform:translateY(1px) scale(.985)}\n.btn:disabled,.btn[disabled]{opacity:.55;cursor:progress}\n.btn.on,.btn[aria-pressed=\"true\"]{color:#ffd479;border-color:rgba(210,153,34,.5);background:rgba(210,153,34,.12)}\n.btn.on:hover,.btn[aria-pressed=\"true\"]:hover{background:rgba(210,153,34,.18)}\n.mi{display:inline-flex}\n.mi svg{width:14px;height:14px}\n.sw{cursor:pointer;transition:background .16s,border-color .16s,transform .08s}\n.sw:hover{border-color:#3d4d67;background:#2f3b4c}\n.sw.on:hover{background:rgba(91,140,255,.46);border-color:rgba(91,140,255,.7)}\n.sw:active{transform:scale(.93)}\n.navbtn{transition:background .16s,color .16s,border-color .16s,transform .08s}\n.navbtn:hover .ic{opacity:1}\n.navbtn:active{transform:scale(.985)}\n.navbtn.on:hover{background:linear-gradient(90deg,rgba(91,140,255,.24),rgba(160,107,255,.12))}\n.hrow{transition:background .16s,border-color .16s,transform .08s,box-shadow .16s}\n.hrow:hover{box-shadow:0 2px 10px rgba(0,0,0,.25)}\n.hrow:active{transform:translateY(1px)}\n.todo-list a{transition:.16s}\n.todo-list a:active{transform:translateY(1px)}\na.pill{transition:background .16s,border-color .16s,color .16s}\na.pill:hover{background:#202a39;border-color:#33405a;color:#e6edf3}\n.tag[onclick],.tag.blue[onclick]{cursor:pointer;transition:.15s}\n.tag[onclick]:hover{background:#243043;border-color:#3a4a63;color:#fff}\n.tag[onclick]:active{transform:translateY(1px)}\ninput[type=range]{cursor:pointer}\ninput[type=range]:hover{filter:brightness(1.15)}\n.card{transition:border-color .18s}\ndetails summary{transition:color .15s}\ndetails summary:hover{color:#dbe6f6}\n.mask.on .modal{animation:pop .18s ease-out}\n@keyframes pop{from{transform:scale(.97);opacity:.6}to{transform:scale(1);opacity:1}}\n\n.acc{font-family:Consolas,ui-monospace,monospace;font-size:11.5px;color:#9fb2cc;background:#0f151e;border:1px solid var(--line);border-radius:6px;padding:1px 7px;margin-left:6px;cursor:pointer;transition:.15s;white-space:nowrap}\n.acc:hover{color:#dfe9f7;border-color:#3a4a63;background:#151d28}\n.vup{font-size:11.5px;color:#8fa1b8;padding:0 11px 4px}\n.saved{position:absolute;left:8px;bottom:7px;font-size:10.5px;color:#cfe0ff;background:rgba(6,10,18,.5);padding:1px 6px;border-radius:6px}\n\n.pav{background-image:url(data:image/webp;base64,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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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);background-size:cover;background-position:center;border-radius:12px}\n.pav{position:relative;width:40px;height:40px;flex:0 0 auto}\n.pbadge{position:absolute;right:-5px;bottom:-5px;width:19px;height:19px;border-radius:7px;background:#0e131b;border:1px solid #26313f;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.4)}\n.pbadge svg{display:block}\n.gchips{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}\n.gchips span{font-size:11.5px;color:#c3cfdd;background:#0f151e;border:1px solid var(--line);border-radius:7px;padding:2px 8px}\n.gchips .plus{color:#9fc0ff;cursor:pointer;border-style:dashed}\n.gchips .plus:hover{background:#182233}\n.tl{display:flex;flex-direction:column}\n.tl .t{display:grid;grid-template-columns:52px 16px 1fr;align-items:start;padding:7px 0;position:relative}\n.tl .tm{font-family:Consolas,monospace;font-size:11.5px;color:#7f8fa6;padding-top:2px}\n.tl .d2{width:7px;height:7px;border-radius:50%;background:#4b5b74;margin-top:6px;justify-self:center;position:relative;z-index:1}\n.tl .t:not(:last-child) .d2:after{content:\"\";position:absolute;left:3px;top:12px;width:1px;height:34px;background:#1d2531}\n.tl .tx{font-size:13px;color:#dbe6f6;line-height:1.6}\n.tl .tx em{font-style:normal;color:#7f8fa6;font-size:12px}\n.modal.dmodal{width:min(520px,100%)}\n.modal.dmodal h2{text-align:center;font-size:17px;letter-spacing:.5px;margin-bottom:2px}\n.modal.dmodal .m-sub{text-align:center}\n.modal.dmodal pre{white-space:pre-wrap;font:14px/2.1 \"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;color:#e6edf3;background:#0e131b;border:1px solid var(--line);border-radius:12px;padding:18px 16px;margin:10px 0 16px;max-height:46vh;overflow:auto}\n\n.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--muted);padding:2px 2px 0}\n.legend .lg{display:flex;align-items:center;gap:6px}\n.verify{display:flex;align-items:center;gap:12px;margin-top:12px;padding:9px 12px;border:1px dashed var(--line);border-radius:10px;background:#0f151e}\n.verify .vstate{font-size:12.5px;color:#a9b8cc;flex:1}\n.verify.ok{border-color:rgba(63,185,80,.35);background:rgba(63,185,80,.07)}\n.verify.ok .vstate{color:#8ff0a4}\n.verify.bad{border-color:rgba(248,81,73,.4);background:rgba(248,81,73,.07)}\n.verify.bad .vstate{color:#ffb4ae}\n.lrow{display:flex;align-items:center;gap:10px}\n.lrow b{font-size:12.5px;font-weight:600;color:#cfdcee;flex:0 0 auto}\n.lrow input{flex:1}\n.cred,.deps{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);flex-wrap:wrap}\n.napcat{display:flex;align-items:center;gap:10px;margin-top:10px;padding:9px 12px;border:1px dashed var(--line);border-radius:10px;background:#0f151e;font-size:12px;color:var(--muted);flex-wrap:wrap}\n.napcat .nlabel{font-weight:600;color:#cfdcee;font-size:12.5px}\n.napcat .mono2{font-family:Consolas,monospace;font-size:11.5px;color:#9fb2cc;background:#0b1017;border:1px solid var(--line);border-radius:6px;padding:2px 8px}\n.napcat .nhint{flex:1;min-width:200px;color:#7f8ea3;font-size:11.5px}\n.napcat .btn{margin-left:auto}\n.lmini{font-size:11.5px;color:#7f8ea3;flex:1}\n.cred .mono2{font-family:Consolas,monospace;font-size:11.5px;color:#9fb2cc;background:#0f151e;border:1px solid var(--line);border-radius:6px;padding:2px 8px}\n.cred .clink{color:#9fc0ff;cursor:pointer}\n.cred .clink:hover{text-decoration:underline}\n.cred .clink.warn{color:#ffb4ae}\n\n.pill[data-tip]{position:relative;cursor:help}\n.pill[data-tip]:hover::after{content:attr(data-tip);position:absolute;top:calc(100% + 8px);right:0;background:#1b2534;border:1px solid #2e3a4d;color:#dbe6f6;font-size:11.5px;line-height:1.55;padding:7px 10px;border-radius:9px;white-space:pre;z-index:30;box-shadow:0 12px 26px rgba(0,0,0,.5)}\n.pill.bad{color:#ffb4ae;border-color:rgba(248,81,73,.4);background:rgba(248,81,73,.10)}\n\n#view-overview .grid.g3>.card{display:flex;flex-direction:column}\n#view-overview .grid.g3>.card>.btn{margin-top:auto}\n#view-overview .grid.g3>.card>.gchips{margin-bottom:12px}\n.steps3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}\n@media(max-width:960px){.steps3{grid-template-columns:1fr}}\n.stp{display:flex;gap:10px}\n.stp .num{width:24px;height:24px;border-radius:8px;flex:0 0 auto;display:grid;place-items:center;font-size:12.5px;font-weight:700;color:#cfe0ff;background:rgba(91,140,255,.16);border:1px solid rgba(91,140,255,.36)}\n.stp b{font-size:13px;color:#e6edf3;display:block;margin-bottom:4px}\n.stp p{font-size:12px;color:#93a1b3;line-height:1.65;margin-bottom:9px}\n.stp .btn{font-size:12px;padding:5px 11px}\n\n.view{--av:var(--avdata)}\n&{--avdata:url(data:image/webp;base64,UklGRhitAABXRUJQVlA4WAoAAAAQAAAA/wEA/wEAQUxQSPE0AAAN3+SgjSRHkqv3E3/I+RlERPprwQonjmcwVqxs53TR43qtWRu5zrpiBJEIJi/L7/C2bduaVtu2BQiQ4LQd47zd3d3d9fHb3d318eu67vMYbXFICJDMfzalfoyG9FtE/x3KthJEDqyKSmWm8NgvAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABM1GoNnpRWEgTzfJQVEcCwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBtaGu0mu0oajeCRqcbtQKnLEmPeb5Pkux0yj+/pWa314/a3ajTCIKged5qiiDPi+C0T9J0t95l+ee2fxj1+uN+t0WuyLPd/phrhXE3pKE47tarzS455p/WUjceDPu9sJFn+/P+ctof8yKgE3dbj4c2Tvt0tV4mZffPaak/Gg2j1nG7SrNjXjx3Q0GzGQRBJ4o68aDXOG4X8+Vu//nk7mA8GUbFfrtKT8XrPJGg2Qi7w0G/F9rN58vt4XNZavWG15MoT9bbQ/42b7TVjQajQafYLGbL3afLD33TeuoMple9RrJ8qf9rh7d6o/Goe5zfzTfHT6POaHwzDfeL5G2owrNmSLs/GQ8a27vb9fGT2K0/vRlYr57T8/YOjfZwMu2md7er42ewW3t4M4328/SRp/GOhWh63T9+Dqkz+TIJ1/NS+t6rtdEeXw+L+wf69PH4yzRYbp/GlN5VGI6/DE+zu88etUc3Y8tH3X4MGn0dHu7uNvmnjofX03yWnflHoi+D9HaWFJ+4GGP/y5VZ+tzG8e4DWuOrXnq7SD9v2qOrq/by9fw+EERnct1ZfSvhh89bp+t4kzw1G36kxmg6CWb3NV/0Y+4a/atBtiiR5h9352r2JnE2X37Ssmg8DRaH4sc+ulqDaWu9+JyFoMLBtLvb5T++7dId948PEajP2Jj4anScnR7d/o8s6o/CTankUzZm2lrvi+8iZj2Ms/Wm+ITlk/7hGcjwxx7SDzbbw+dLy/m4eGW0oShORfFMfDEIgndojrvpNv181fvRaZu/pq04HdNknz/dUzrdTqtVCt6qpBcft+XgT5fmXidJixdLeZ5ud8ku2Z+eLqlOJ47iuBOWgjeh11HU2Kafk8FvWyu9YHd8QSI/JevVerM/lVDUczfTaHXj0WgQNRvBWzp3G4ekZqfvwltoB1n+gp5Dsl4stlnQ7MTd5uObyU/pPj0E4WA8GXUbr+nw9HSKOlmafbZSoxmUvZ/Vc0hWy+Xu2IzjKGw8czvHfZqk2yQLh1fTwRsGtdrRaV8eYp8tKgie6ZGnq7vF9tjp91vl2nrhNDodku16tT52J9fjbvO11Oh2grOt+vkKPz/D2Xp2vz50hr3W6+7rdD6QNsHwy1VU0ivXcLvdytLTZ2uxBWf5I+OiSBa3iywcxI+sjdcWFveL4+jrVffFxmfck1Z2+BwhT88aGqeiWe4iZ+lpM79b5f1h8223eVjPFtngy7gTvLIatg7H/JOV9qlOJwiKYr+6m+3bk3bwlht9tDtt57Pj8HrQbLwuBY0i/6SkN5wku3UWD7ry/eLb/PggfY+Vup3N8ulV77XKi8+Xsbmbr5uDnv1ytgmG0WPpm4ubu2XrevKS6Ck+UTSan62ULW7XzbZ0d+pOW+91q4fVLO1P+81X7WLHQ/hw85+sht23HxZHRWs0fscdI12ujEfhOXsZnDiE4Sei+m67yPr2bq077D5jSL5Ln1XWHUSN1zzD8RSWlc8XbddJUW4i73xYrVfBcFBCk69oybQanzG88SlU8K7ZMotG3eDllv0+6AIAAAAAgM8bRL1fb8JBr/niaszTtPnZTG8BoHeiqPXyCZZk7Y7PcrY/tTtl9OmllnR/6jY/y+mYpq1uCT29VN/t9IIfM3228OqtXll9aS/a7do9n9j00hmz2+a9uPVSfZs9mCKfOnpn6CE9dDrhC97rZtPoP9Q/zdVT3ixjzy/kq6QbfwLXU9B4vHW8Nqh8en6hlZHnF3pvlscyFvWp09cMAo121Cl3kzcYG9k+ORRFnr9uTe5Xu3D4SRvbaAZBox13WkHQ6HSjJ4HDV66tJD3kxyTZn4o8CMqrPB9y3CyPvfAzttm0Gp24GzaCdjdqB4JGWJ4mb6if/1hQ5Id0l2XpMT8l++duqUjm6/Y4+HTtN5241213zmODoKlQ5NkuPRSvX6RBO47OwcYiP+yzdHOXPpeyxew0Cj9Xbe2o2+n2e532edco8sMuPeRBvj/kxRt+mmHUDZutbtRuKbY/LE/PwhDzbXfc+kQdNlHUjaKoc14/h0OSHPIiO5b63n6/Gs1WQxhF3VanlazLDepZi+QYjoeNfXooTsWnR9KJoziOozBsFvvdNjlkp9eOfYOaRkvYbT3c7bM3E/avp91jkmb7dJcdi+LTIml1on6vF3ebreKQ7tI0e3aXeOem0jp96UZ6Nz/vKiyOp1O2S3a7bXLMPyW2RjvuD/pxNwxO+216dh6/p0fqDEfdsN3rtBSnLF2t15v956Dw/MnQjXujYdxySHa75MHK+M6eqtEKG81OFLXbUdQu8nSxWGyz/HPRfzAcxO3GMd1ustN7Loh3N0iajU4cd3txu9itFqvdoShOnwNTsxsPhsN+eErWmwe/8jtf4EGz2Yn7g2EUJKvkcDzsd8eiyEtnpM6X2tFgOOx1gmy32b2MKX23lwmj4XQUNU95vk/3WV4c0236sOBreqk3HI3iME8f9f9IyEZvNB7FYRDkp6LIszTZ7Ta70hCp4aV4OBn1mlmy3pWe4AczdBqtXj8Om+1u1AoaQZEfd+vNLtllp1ptbIbxYDzqNfeb9RN84cMVWkEzjDrtIAijuNPI9+l2u90lpUNan/WMhqNeI11tH5zMD/vs5xMoaAjjKOr1eo3TPt2sNtvkWIdLYW88HsWNR+ZGBUxCELTCaNDv9aLmMd2uNuttVneN0DA+l5r75bosVcaH0Azb3bjXG3Sah91ysdyWLlCdlXYH19N+I11unuipCMH5DGpHvTP8ddwu5su0LNTYi0xH7cNy/R7Bnw9pjHZ7w8GgnW9Xi/WunqppRqPpODpt1g9ATzV9FY1GJx5Nht18M58tk1P9lEbDyWTQ3N7vfzSY74Pgku3+ZDxqH9bzxbos1Ex7czC+Hob70tV8Ke5fRao7g+F40D5uFvNVUtRIaTy8msTFavGcs1FhHZphfzwdhenyblEfXZB2f3w9bG7n+2eifFXXITpj4pLF/TKph1BkNLyexIfV9vi6r7iiLNBmdziexvny22xXTlYNvNrk67S1nj/ewyu0EJ+3yt1y9iCsfd0m036+fiyt1kJ7MJkO8tX9bFPvhN3RzTRMZ9lbnM0qc0KjyZdxc7eYLUphjePJl2m4mWdPXlzlCjuD6aRXrL7Ntqf6xtfjxmp7evV3W4U+aHdyM2ps7+43WU2LMk2uxqf5S0BjBaucTrrHxd1qV8NUtOLJdJDd7184tCtZ5fRmZPnTxbZ2UWd4fdVNv72go6pVTq+nzfVP77d53brkl2l7e3/m6qfWcDLpbO8fqE7p6IxvJq31u/zBoCKB6Hh6HSez2eZQo3h6PcqX6RP91S88q/jaz+5v11ltGjH9MjzNHum/HHSeycW3ZRmLrkc8uR7ljy55SegMoQSrH+bldeuQtvH18Dh7lf6Kd0A7o+tJuPp2X1IdCjWMTndl+eKYUsLB1bS9uXugutM6upmc7t8INlY3Ch1Pb9rbu1lJ9QZtHH6Z5vOyfJm8qWY0/dLd3j5Qnblg72raWp75UtHVTd2haDJtr9MHvnxUW3g87W7XD3zR6Et7/cMirS183U/vj08/yos14Lq1+rY61BS+Ge1vz4DDJaPzdabB/G6T1xBuj76Mj6+ONF4WCLJ3NSnmd7vvjC5DeK5/fWVR8gV0rVqDm9HhTLVDNp021yVfyKD6l356f/+udBFfRjSZhJvXvooLhEB2p1/j3e0DAl0r4Obxl3g3P73xG7skYegzALn5YV4nrtccfBnnZ+0XlK7C1Q/rY32QxdNp45GGS0qTxuK+Plzv3Gl1hpsvKcVXk3w+2xY1Idg4uBlsV6cLO9fh8GaY3JYAdE2QXY2KxaG4sHOtPbnpLO/qQZ/uZNJa7R/twJdV1L0aN+b3pagGaBze9HbrJ7JL22d0nJWXqgGyyTh/newSAtDD6zi5Wx4uvmw8ba7T4jJ/cd3JVbh4CEFeeFnvur9/lcYLCUD3rofF/Sy5+GMai2NxqUOtzcFVL71fZpc9n0S7Una5ba725Cpc3m3zi94+PC1eK7uUIcir4Wm+2D878ZcWfRtMWpukuOROV7M37WznZbz9cv/bYDo8zh7lF1w0Glku95c74HAVbl4IN15k9Gkcp/Pt6VLnk/i4zC897BaOp83lrDx7L3T7uLXOngPeL/WletN+9hB/utCIc39/zi9+Nho3V/PkIrf3J8/mF/0K495psb7A4YfzfB+eyy/6FfpXnc28BJ8uL+TYH7Y2L//d4FKb3+PRYbY6Xl7IcdQ/Lh8wh1qQDYbhZplcXHs7HrWfjzhcePBp2DuttsdLq3nYL9bP5hcefOqNws0qvbCTHfej/evx9ktsgo+ibFm+hcuquTdsbEpfqzakVn8UbFaXNfoQDeJs9ZDXiKy/X+xOl1RzPAx3z2quAeDjcGS5OF7S3r2Xe1/+6MOgs10nF3Sau4P2fvuQ14msF+ebsnpBQw6jxirzbKoB0Ye419puD5ez9zg+PGCO9YI6/Wi/SYoLesrunkQca4TiXr/YbE6XsnfUz98jznZ5cfh+uNlmlzLFnePu2bwuBB96UbYtqxcy0Bo1kxd614ToYy8KHgZfRtCp1yu279j7kvriveZudxmhp06veziDDvWj2g2zNLuM9X6YvBBjqQ3R56gjKRsuYb0fOztYNaQaxcEuOV3Cehwdyn8c1JLU6TWT5HAZHezdc/V6EXuIuqdtcgljDu8ecryowfhenpRKLx8P2tvNw+h60nBWerhwe2t3MOmm98/F1+pG7Cnu7rfpZZPG4+vh8XbzpHcNgR7jXrErEbkLdq5Gg/EkPi02xx+tfglN8kFzsz1cslHTYbC73+cPXFuq3XaSHi5WrHF8PW4fl6vDo9baUg3DU3a4UEGVwdWkZzfPnkhrSzVsy7LiIsXUx5NxmMz3p++ndLnO5m4zSU+Xx9uIxpNxfFxujs+MqjENUWtfQs8X5yKD8WgQbGZne7P+pFYY7g+nC4M0DCbjXiNd7Z6T1puGZqs4Hi+LuTmdDFuH5fLsbdSj1AodDsXFmMR2bzIdtrPt6hlvowZVo04jSfPL4WyMh518uzo8KtWln07U2CfHC4Ghj6eTON++ZG7WoY7t1kPHixBCHU0m/SBZPjU3a1TWCIoSnLkA7vNwdDVo7p8p1apMUCiqP3w2vpp0T6unIYbalcnz6o8vTobB9hUhhtqkqlUcqr1LezCa9tvpKn0pxFCnBnal+7zK/ebh9VWcr5Zn7KSupU6wL4GH6pb2xlfjZrpInpPWry5hu5llp+rWeT2JDuvd8ZlSPWsITuVXW9VYw/jLtLW7P9ubtS6hqOYX1+mPp33rbc2CGi5KhHF0PW0n9w8m82edp18mzfW8+pGmD28tV7m7Ofk6LJYPV/u08/hL/7B4uNrnvfylv589QE21bUT1h5kmN/H+7hPPvcmXOL3LPvPln8T7+6wOXrKysebpl95+8QA2fdZTNLk+c01srWawefRlkM0e+PPe6fqqmD9o+7znk2lrU2r7vHM4nHZ225I/87LR8a7s9InPJ9P28hxo/rRDDr3xYL8p+fOemoNRc/MQbfjEa+nFp8f5pz3a3G8l++IzX497wfZUQ19nUaFaOx1pHc1PedFoVmRqtfJjHc1PWR6GVZkap7yOpsP+1GlUJOrUah4OddScOxyLMKjGCWqFjWMtrQSNZpHn1ahIUL29q/FtdoZxti5jedVoIJ9aQbOGpnhy1VjelXheFR6QWd4qLaQamsLxTwbZfSXS8XRqNav2pyLdue7kSz89U/VVDsdmqxXU0KzRmX7pPaLKs5DTRLdTZrWUJl976f1tqazqfrar02BQZvWV7u5Kqrif7SrtDuOgrtKX/v72vuoas9UiH4y6D1RPB9z09ndVR/nmftm6GndqK/2kl9xVnbL97Ic0vnmgGjtgdrc5VVq2vf+2H3yZ1FjqZ4u7VVZpStZ394fedBI1y0JNpeFpdrvcVxzdJZ3J1aATCOopADXM7yuPbr9tG+OrYdwOyg41lEbXI/Oqo83sdn3qDAeDuN16ENRMCsLh9cT82+pQacqS1f39Nu/2+v1+LwwaDwdQrQxCNQdfJsHidplVWwB6O58tk7wZ9XvdOOq2Hs9Yqe6MTSqK89rMC61GuSnVMmr1bybB6txYacL9ZrVeJietsNuPz5GIRtjuNhtFfsz2x5zieOr0Bu26RsObq3NjSdVWOOy2m81mdwha4TkFYbfbCZyy9EnK2zdfR2FQz1S0hzeTYvbD+lhl03M+YfJsu9mkuyQ9FA8W0/kqTcfD4VSc567ZCvtfv/QbQS1L2oPr0Wn2GIKuuu6HLN3sDo9uId1np6DZ7nZaDYJWcDpGV5NuHcsefcOD6+Fp/hCFrMJJOmVZnpMfk+SQa7WfOWrSVdqb9poP16lpA76ODvcvFKtvDzodjsULQer1pjHsn1M9E3YmXwb7t1PV2SXZIQjLM6jOQdA3/eT2fltUufkcFocH07nWUbT7Nk+qe+LicXRcHGpeFPKmvbkr8aeqnrZoehXO1+WxWeuoO70Ol7erit672+Ov/XT+YInWO4qur8zvtqcqnrPm4HpU3J8BqXpHzcHV+Di/S/Iq7jS5ChbPc32DH64Hyd18X73cnVw112klcRW/wHOfzal6tV+3t8uXNdQ0BDoaT4rlLCmqtvVrnNw9J6t5CnrT4X5eXqpi98qvg/1d9pDXQ2qNrqPVXenAV+kFR18Gp9nhGa5/CrrTcTCf74oKveDNOJ+9ADjUvkv1rvr7++WhSvHGxjJ74BpJ4egqXM02VfkqO5Npe/PETK6RovHwONtkFcnjq2i3fAyU1klRfxRt52UEuhr5ZpjdVtcFqzyCPxrki82hCjX0v1zld/sXtNdF8GEUrtdpBU5QdHXVWj/i+pn1esdVBYafuqNxZ/skSFY7m6O4sS3jz5VnH/evh/vFg4ZaSp2olaaHysObp5Ng8QrEoTaiz93OaVd17zQcTbrbXVXLqtCij6JgW2LP1fZp9K9G+3mVyyrvTI/iIEmOlcbReBosXgw21kvwOQwO1VZpDa+j7bbk+pqChrwoqi3cNDrNqzHaWNF2USUijuPudl+RXFf94nH/sKpEWYWbxdUHOQ3DXY3NKzHeOByeymhzrX2xRVFoVFneG7WTMuBQb9PxoNmusoDT8LQ81tuNPU+TPG5WmJYz4lxz89N2F/SC6sIcJqPj/Fhv2X6bhlF15YNJe1t32/frtVF11aPx4FT+3aDmyjZ3u3gYVFf7sLNNi5rb6X7RuKqwfDQ8lJhDrdV+2M6WxahdXQHHwbi1qWn5k3cVvPXe8sPm2zyfxBU0eU9mLZ70j7Wt/Xg4NMJW4OH39aXimCzvVsW4vER1QU7jSXPxEHGoZz/pcnUK261ON2wIPMhfbMvzfbpdL9PWpBtUGOJ41dmWAce6ZlBsb39uF4RhJ+42gman2w6C5zlLsjTd7PZF7zqsrqkLB19G2d2hqG1owuyH++1R2Gk2NaOo03z2/QWnLNllh4POpFc5F3p2cvrXV+b7h7yuUbZebPbHNDkcNZvtZuP5n/yUnRrtuBe3qmzi4vFVa1OBXGFfbRjabLJsv83y4pgk2en5n2YYdzvRg6Ta+Lq92VYiV1e8ptfc7Y7FMTvkDvvtSx9wo9N6MDarjm+iZF5+LPUqvbCy2nE7SbKn4OLh9PIXXIE82N9mRZ1DFNtR57R7B8iuuuDmyc0wu8seZDWu0uj2W7vNoZrnrBlPp/3HXOuoN+ruVruiknfM/vUkSm8fuOalznBwWqzfBNpXF9o4/HIVbu8fc72r9gdhskrekFVYrOHrtLFZHs5c+7LRMF8uD1U7Wd3x9dg6eXTV+pcNr6L1bPPKD7i6/mfQH097p9lLaGONgx6607H5vFJFneH1VSf99pjrYNbqXfXTu+WxQnn09aq9u6tCrtIXOQ1X81JUmUj56GbU3GyOZ66LWRBNR8XiQVSNp2RvfNPP52leA/U/H18c3AzS20VWiWDTYHwdH+7Sl6R18AqT69b6rkSfqm9+4tH1tJW8DDXXwivE00mwuCvj95WHkU++jhqr5eGZbnWyT/9mnC/uSwUVx9Mvg2KxO4NNNZTC0ddhdv9AldZ6dd0/zA6P9NfRrDP5SS85U6VxL50fnynVzz7dyU+i5O6+HFBdrTdxMj/rqK/Umfwk3n97oArj2ZnrLX2Ns9lsfagmvu6lz3Cdbfw6OM5nyxKBrCZ+trXWDhiZ3863RdVom9480VaH6WbcXP4wK6liLnQTP+Y6TOHwatzefnugiilfCm3VGNdrRldXUXJ7X1KV/M1guH8718sgZPfqJtrdzcrrVsWH0L+e5I+4TtP0S7S/v98eKkI2ngaPIk21mqLpl142u11nVTAJ3cmktX7BD67H6qPrm8FpdruqgBcejr4MdvMTL1Atvu70ZtRY/nS+Kz4+4DTNF9lb87oahhxdT8LVt/uSPrhsPGlt9g+x8BpOwsHVtL25+9h0fvZ4u37EdbzYjKc37e3drKQP/Oz96/Hx7gWN9fuK3e3tR6ZoctVcnmU1nq5uupvbWXmdj4o49a576Rn9qvd03Vn9sPio+EN7OGqsTqWs7tM0WN6tTx/zoaNhlJ4Rp1pPZ2Vj84cg1MfMh5ZHaj/1r4enxQN9xHwcJ5uyvf5TOP46eAhClfbfB8Qcxs3V8V2W+7/4w7dFvaXu9Gu8O1/vw8UbJ1H6PpDTv/0rOrU3CDW96aw/nvJWf9xavwvk9M/+AX9E/aVpYzYrbYCP1rt/LPP3KOc7/ozaS/FkUCwWpQ/4oTCnqBem+/d40Nv/mShSg+lmkN0v9x/pUZtxv9i9B9rxn/4KflMdVt4eX7eXt6XCD5Wi0+4dHvPfP/oSft3lvt6H2ga614NiNk8/UkundUyLdzBO//R53G+ox/BTbxpn81X2gZzdbpAe3n53//0fP9L082sy/HQW3X0/onfYUKJesX2HlsXfPo/7mtTjFMTT0fG+BB8+zk+neIfR/+qnjzT94os+8kM5gs3BuLOdl9mHecpm8Q754X95pOnX1sFF1f1Vf+n3vofC4TBfro4fZ6N7j1vbPNb0q+pg+uN//u/8jt/5HuDDoJMsq+SQ/ydPtsBfWQfT7/pH//E//PLf+h5QcO+4Lq3B6pisq7/4ZNOsg6n3i//r32xMf/d7ZOF2va+OyYp3NdKo/APTv+5//+3lBv5m6gyj/XpXHUH+3RMTNa959MR2+6/8+d/8h96cWv2+9eZYGXP1w2NNw0vX5cPgPL/778v/yk/+wJspGrSTTVoZc/XTJ6rrYfV3Dv4u//CX/bc/8GbF/f5pVR2d/8/Hmk7Neki/6Gfw5//Xt3fuDRqbdWVU75/81MTOya//d/hrP+/3vrkat3dJZQyOksc+U01Mf/DuX+Lv/MHGm8OPnc4p/SCpeBv0+Dje8P89/qmLin/Z/30e9/d+3+vv7omT1+000+QjNOSnU9BsBm9OtTGu9Dh4/9Oz//5Xf9VvfHM8MG7tyj8EfIRyug867bdugp2nCFhdrP7Mf8T+v5dRvLe+7E6Y7j9Cx2OyDXrxW9Kj/xv88ExguSYq/sfncX/j+ve/8SdoBsUp/xA/adFtv7X6c7/lX9Su9C7H+L96Y/DhbAsGxccAnrP9sdVtvTH93sHfOmv62V9YGxt+7pGmu+sPPwtP0KTdrhVFb+34q//Ledzm3/yumpiaN4+A3P/yq988uCk/fYi03eSDXll94xT80b+JVRTWxPT7////dtb0z3/rW7kdBln2ERryZJV1ht03dv4tN3/H2Vbu1MXqL/1/zuP+8//7B9+MPDZ23z/w8Gg1bVbNweCt2fhP/G+1suOv+O/ncbNf8eafqJmmZeThI2Sr1aE/br8x/a7on634v355XUzT2ePLvRl5bjWOx7LyIZSudu1hL3gj/Z7f8xf4t7+hBqbHAZzt453lDXf3+LYeVJ2VfgToab06Doadtyr5hX/sf6pVP29eUfn7pOIjhULnSXvUL6fhjdjDbvJ36yPw8JA/NuPfag/k+Tke9DGgp9WiGI7K4MNbvaVf/rP/x1VdTC3HRwur8cb8kJ3a35Oj98ZHTOa77qgfvHWV/7Y/+0dq47A/9k//B37jP41ef3OPVuU+OXVL0/TDZPN8OOq+jWpm5Gm0PH/H7fcICJUL4aNku9m6NRmVE1GX0+P6rynv7Y0/p2PxgPN+mGxxm42uHqPPtbjr05Fv7nI+Bz5Mtp0vGpNxp1Gn6bf+6/dYDU9XwYeIPq3vV+HVpFOn0596c1uRF42Hrekjib4lvZtRWI/pbzX4rf/pzTd3OBzD78sQfPspt72f59OrXj0WnYOJf9Kbf/a7Q1zG+T8Ure+XjekkuuD0ofZ4/tzfefsySNNjFHywr2F1t2peT7q1kN5+pPjyS37+m/NTmjaijzMdT3DwxQ/bzs30YtPH2uLHf/l8a29FHTeH+Jn0cdCn+wcFtZj+9F9+hyWQb1anQevR9/DBFNym8ZeaQh9uC8jWm+ag3BA/JO3j9ynWv5PpHXqvsm74IZ93c3+b9L7WYXp779U6GD7/xB8JgL6/TaIv06ihrhQ+zB8B1vv2o94fsnF2m3SvJ71WUOf5uFmdhiXo/HHp27ZzdTVolWGvGp+vtuHT3h9T2bd16+p61C5V1Pd8dhy2PrLRu5vdro1vJg9h6LqeL7et4cd+8HR5OzuNvkyioFFLS28POB828+Po5fzDQdCr+1nWu5r2mnVcxXEzS6LBx3/49ex2155eD9sXmz7yqZ/czxrTF/OPiUDNvm2ak5tRt6SazcfFfdrvPDcBH/mK89tlMbwex63yYrWaV7Nt1HtmCj64+tXdPO1Mb8696jTfbtrXzaqYhcP6/tu2Ofky7jZLFLouxxs2t/eu29UxD6ft/G6dny8blsJ6zMnd3WnUrpR98OyAJp2rL8NLRtXylu/vs0Gncrzgu9tt6+rrsFM21l8+zG93vacaKqRXsrhdB4PrUdQohXUXb1zebzrDoIImJFvd3R3iq6t+WAprLWfr21X7+gnQXzW9Vre3SfvqZvTggNbWkny/vF03r8PXTksFoND3d2cVo7C+psN2fr9t3TzDVaTibt26+jIoIci6Cjetb++SzrNcSSpmq/BqGpWimsrf7vbR6Dm4sZpUPKJJp6T6qaM4rL/N8n5UeS90v7rddW/G7aB28jFdztZKtLECp2g3uzsMbwatoG6iDev7+S68ehNXSRTibuHqKioV1EnOs8W32T56Raipui66Dq/HnaBGSo/J/G5z7A1ab5+oyghEL++z/lWvWR95v76bpeG0XaFTlS5WzfGoGdTEUp4s7hZZf9KqVA95t87iXukh1cSrbWb3m8YwfhJpqEzRZtccRI16GGZafptl3ckjqLFSsyQRlakG8imZ386LXr+C32C2L8KwVf+8zeN6dr9rD19xtUoEHw5Zq112rH06Vt/usugVV6tI7GGfNqJ2o+7x8of58ZluFdzQ6MRB3ePbeTHsVPa07Q9FJ6zCn2qL4H9bBI/9jYrOThpl5KHejfhhGUzDCp+5oFEURY2DG87lZXBV6dxuBYdDxcgqFrdb/TBvlOUqn7hGFBfJqcYBDtvbu2IcVvrUtaLomBT1Tbaf32eDsNrnrh2Fh7TGaV/O0rj7MHVV3hJ3G8mhzslW4bjifbbOoHdcn2pbOsxnx+FDzKbSe/dGnd32w7dUOGKzW+7aVS+LJv1iXt/qx9XSoOIR22g8bS22eW3L01XSiat95uLJTXe3ONW30dv1IWpUu/bxTX9/m+W1LZ2ytIgqHW/ujydRdldyfctP+0OrXdVz1miE8WA8CHdnrnGgU3roVnQKo1630xvExXL2wDUuJckpalazszG4GsfthmS5PeZvn9yiKIIgCOpJ2md5u5p59JOrXvOQrM6ld+BDcgij8DLTe7yTo2Yl6+h/venukywpS+8ytdniPo2ux+GHSJX8CgtVjNg2B5P+YZ8/TNg78Q/3+97Xr4PGd0xV7ri1GsHpWFTwxxK0g6K0Nt+Nvy2PrWbvahKVohqSOlEjTfIKRkv3u2M7apfr6F386vn9qjXqZml4Ne78CKmCX8gp2xetTth8x5hN1N6mWfVO73F9t+5cjTqB4G0S+WEzm++6161ge7sfXPdbF9CK3CxWp2g6apdn7LsBd73OcZMW1TvBu9vbNL4eR62HwpveQrKczY69qxbJfN2aluH1S1c6pcv72ebU+/KTSfhuqdEfNLfrffXO8WF9e5d1h4NBt90oC698Cflxv1osk6A/bJ7x9WQfRJ1G5ZfevMmuZ/e7U7MZdG+u+2X2XhZ8fN3fz1aH6i1m69vbdRANx6NuGDRLA+TlL/C0Tzbr9fYUXbWfTHAjyE8XjfNst1jMs86o09in7enk3b6xoDu97iaL5f6YF0GgNOYrtM92djvPGr1+3Ol0u80gCM7yosjzIj8maZpsk33eGfWaT+c3bib7yyB57SabJcvlMmkN+k228200HTSDd0rN3pebzmGTZMc8CIt0mxwrc7LzZL1cbpK82epE3VDQDM9nbX44nIrDfpcej43uo9KTvB8Fm9PlcjbS9Wqz3ulPwkeH8uL+MJpGjXej4devveB0PJwazWJ7e7c7Vahwvzt/bAdBoxFoha1m4Tx/RX7S7MT9bvO52Y173f26uFTlfHd7u9oH8ajbeLwOd4tFYzzpBu+F4YSDyXTUaT2S7Wc/vdsVVfrFZdvNNkuTfUZxKnHIB0TqrLrd7UaPJc/l4+Y7WtfVaoQ/3mf+x+2+O44az3yQq7tt/2rQeq8saES9XhyGjfwUtPLlD+tjte65x+NhnySnojgejnkgaLeajdYrztzOYJAv379nlZpgi03Qfs7OPHvZ89P4kei9Cs2wEYaNogi67cNqW7Xv5zz+lBfF6XAsAxGvn9lo0En3lVx/r3XTKI6nl77G7WwZjCcP9I73/lA7G7Dy8l4r9s28m3fdL5ILpjXsD6wfnxbPib4tw5szvfMHfNxsgtJzuURvpt2Pjuv8cuWt4bS9mm/LbfV50ezbpvv13PiunCeLdbt/kd5MHIdJWb9cP43uZJjPl0/N6icK7+920c00KuGHd2T7+bIYNy9U3fZ4yYLHzcE02s5KWOUV1LmexmeH8v0i9LN0GF2kF9OKolMZXL9o/x7ojieW86R4ScH97a4xuR52yl7vxIfF3bY7vkyhmW7cypJzxPGCDexN+9n96vDSStre/7AK+tfjXvgQm3uPmOVivm5fNy/TuRzFjV35Ti4bhaPr1uq+HPJidH5+Oz+0x5NRHAZl4W06i/36fpF2r0vc+jLV+/Fp+2z9Qn1ak1G+mKcvrqd0fX+/EY/Gw+jc4Q2lQ7K4Xxzim/BCvZSo184eg+kXbUh/2ktnpeg1kORskQS9wWgQtVtKE/RVevJDul4ud43BoHWxvsleuH2oXzrqTK7C5d0mf3lZZZv5fJUGUa/f68bhOUJXdn2urciP+912u9nlcRmzfPRKLpLWblw8Hv3sfBfBw/xflhT0rkf53fw15vVpv17O14mwG3c7rWYnDhvPuCaHJN3vdkladCa9xuX6JMOofSxdshdK++TYidrBhdldm8NpnN6vsudu6ZnllW6Xy/U2cw7Jxd3OkxV2DjPvk8PxFMTDEmy+aCZZv7FLX7CytotVML4u47SXRtQ+i+7Potd0OOw2m90u2Z8CjWZpgD5dkKdcqxv3O49Kl6s+GBRlUOZZeGW3mi2z+Od96T/8XBhRdDUu5rMSfXptSClLt2l2OqRpmj/zSjrdbufpNnTJ6nFeOuRPS3m6nC12Re/6elhWLhD8fN3b389fYWI/c8wcTvkhSbKieJqemCCXziUPW6dj8aS0Xy8W66w7vhrFj/jyiK7PCl8LsTw9a4755YJgXv+9lefsY015tp7PN1lnEDd77cdf3OURTUfBbP5aEQCXkp9zrvY6YVAUWbK4X+5bw2GTVtOjz+/yiHrX/cPdIrvg6XU292aVhb3guE/X66QRj8rz5rxDhw6XKRDdGV2313dlBPqyp5eh1/VP59rNQ7o/BL1RGDyyReIoT06XSjTJZ7N9USt+tnc/XR2KU9HqjUuo4Ykv0oke+SKXSTSJ0tk6rxnZ4nZzCrtR6WE/54uEp+qrv8F7LIpGEJS29Bsi0EOrZc1ozpNNkjdfeDuNBz+ksidxv0mDbtxuPAheDbN20/VFVvJGZ/tVNmZl54fVT5d5NBj0O63z8Ndkrbh7TColXYo3ft6nisJDsPKjP3yxu/25edbsxoM47kbhOYx8Lry4qea1j1+L3KdZs/Ow339w3i/nSX5Id3mj3e11O51O1Aoe/Zng6Y2dDvusHQW1NG3n82I4iR+2+4+88+0X86wXBcl6vd6fmmHYjjvtRjPsdFsN510x3283+2Ac11I+rf7HbRpfXQ87JX3Y0iFZ3qe9ScMx2W52yTbNikarETTbUTcMikAQSLa7xuS6WUvTfnW/3B3Cyddxt6SPZ/OcY2bZbrtcH+JyUT3+J8E+TXb7fZpk8iJotsgFTfmpMboK1dGU79ap42pdDK8nUbMsfBh9DzjDWXJI91m63SSG0+ZzztThuN+lx1OepfssD8630uz0Bg8htdqZHn3ou60o2N0v9t3ptP9wsY+Sst0uy4N8nyTZ8VB0J73mi6fh8VScsjQ5FMUjd6PbouR6Onq3b8ZO67vbbXM0GcftUvhRQPO7bV7kx8NJOx5EzVff3vH0aHKewM31tL7fnbrheSHc3y6P3fHVMG42fADBcfE/fro5BY1Ot9vthO9j7tTR/PEXvd0V/cYjEHt1N9vpTSfDM/L3HT7ui8dKer/ZBxrtJ201nrJt0uw9vYXFfJk2e+PxoHvu8J1XssP7/oegztbTTRaHT28i2yxmi0OrP+r3onbzAYv+niuHolVPQYSHfuWG8b77/3aj13h2Ga7ns03W6vbiuBt3Wg/o/zs97Rkbeuflfszydj3dRk550Cxdx3ftvUrbvefv5Jhs5svlXqsT9+Je3G09PEW5pt6wzs+Put8fg243bLwz2HUIwpp6jKStTjt4z3y9Og0ePPoXCmfwf7PLNDtRv98J2912UB5B56Ev9j1DR/s0S9PdoT2+7jXfrfgYXTwEnTqazrh90IvK7B2X6XzdHgavWBVpsk12uyTNG51OuxN1Wo1mpxM+ewY9gouz7JRlSbLf70/R9S+YdoN3/T4OWatVU0HkzSEelL7cO4aclod+65V3lO1322S7SzKtTtgMwk7Uef5gCfJjmmanY7bPG+0obEaTq/gdq+fDqtCqp35Est60h70ye7d8sW73X783nP8FsN3us31yOAlaYdh84a6Oh0Ou2e52u1GrkR87g0fI8dsW/Au7Vv5wTNXT6nJ+HEweAojv8/KzxSofn1fLmwRZtk/SU5Ht99kLQMH5JOo0wyfhgP0h77Sb71o/FGHZpZ5Wt7NlazLplG7ge3z66XKR9fvvEZjIDqfTKU32L4D/QdhpPm9HnloPHso7zc4jjHOrPKZqKpB0WHzb9q5GnbL4xsUkz9bzZfYQ7H98UrzH0MMxL97qRz74O+/3EJu00a9ZQOJ7HunJ3V3avx51H4Djt/QosmQ5W2aDm/C7Oe7226DXbbwj2rHdd+qmrmePgM3tXdqbjh4Bx6+UnE7ZdrPepAbD1vez2rfbU9xrBe+WrzaGj+o1dcjm290u7PX7cXzGjV/Um5+S3W63Tfbi6Xdl+aXbtN1/FfLwyoWfrLadx/W62mdz9215ake9OI7idunfPbffn9Ltfp9sdodTIx6Xht939qxrg36ZvQvbLxfFY3envjbu5rP57tQM271e3Hr2lWfrXXo6nLT7/c53su8/t6Q3iyweR8G7lLPl/MHdqbvR5EeGxTY5Njph64Vo36FoRr24+/Sr/66qi1VjNHzApl9RevHg2y/vt+2rupo/v8T2u802SXb743MrIWjFUbcdNb9Xa+d+25kOy+jjW0uH3Wq2aT92d2qa4J1jO+lukxyL57DCh7bvGfGefdsPrscPxbfwYbtcrg7R1Ytca03QfXYqPoyxs/52dxxMx1GzoYQ8XmNtFsUxWc4XicH0o0Wc6vMaz1a3d1lnOOxF7fKyD4Ln2h6BHfvtdr3e5p1H/s4Hoxq9ya1uf9jq9uLeORb5vE2SpMd9stkmQTx+BE5+Lun59bWe38/Tot3p9jplEOL56GWyPx4OQTyKz/7GJ5SeW2Hperna7vZF6wHuenY9HrKi2en3nsE6PrXCbLfb7tJdmj1n7gbtTtx+xuX5FAv2ye7B3X0W7niV3s/plZ61NA4fx90FAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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)}\n.petstage{position:relative;height:230px;border-radius:14px;background:radial-gradient(circle at 50% 30%,rgba(91,140,255,.18),rgba(160,107,255,.08) 55%,transparent 75%);display:grid;place-items:center;overflow:hidden}\n.petbody{position:relative;width:190px;height:190px;display:grid;place-items:center}\n.pav.big{width:150px;height:150px;border-radius:50%;background-image:var(--av);background-size:cover;background-position:center;animation:breathe 3.6s ease-in-out infinite;box-shadow:0 12px 30px rgba(0,0,0,.35)}\n@keyframes breathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.012)}}\n.petmouth{position:absolute;bottom:52px;left:50%;transform:translateX(-50%);width:16px;height:4px;border-radius:99px;background:#b6555f;opacity:.85;transition:height .08s,width .08s}\n.petmouth.talk{animation:talk .32s ease-in-out infinite}\n@keyframes talk{0%,100%{height:4px;width:16px}35%{height:14px;width:19px}70%{height:8px;width:17px}}\n.petbubble{position:absolute;top:16px;left:50%;transform:translateX(-50%);max-width:78%;background:#1b2534;border:1px solid #2e3a4d;color:#e6edf3;font-size:12.5px;line-height:1.6;padding:8px 12px;border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.4)}\n.petbubble:after{content:\"\";position:absolute;bottom:-6px;left:50%;transform:translateX(-50%) rotate(45deg);width:10px;height:10px;background:#1b2534;border-right:1px solid #2e3a4d;border-bottom:1px solid #2e3a4d}\n.warncard{border-color:rgba(248,81,73,.32);background:linear-gradient(180deg,rgba(248,81,73,.06),transparent)}\ndetails .inner{padding-top:10px;display:flex;flex-direction:column;gap:9px}\n\r\n"
;
    /* 原型的七个页签 markup，原样搬运 */
    /* 原型左侧导航（带 SVG 图标），原样搬运 */
    const NAV = "<nav id=\"nav\">\n      <button class=\"navbtn on\" data-tab=\"overview\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><rect x=\"3.2\" y=\"3.2\" width=\"7.4\" height=\"7.4\" rx=\"2.2\"/><rect x=\"13.4\" y=\"3.2\" width=\"7.4\" height=\"7.4\" rx=\"2.2\"/><rect x=\"3.2\" y=\"13.4\" width=\"7.4\" height=\"7.4\" rx=\"2.2\"/><rect x=\"13.4\" y=\"13.4\" width=\"7.4\" height=\"7.4\" rx=\"2.2\"/></svg></span>总览驾驶舱</button>\n      <button class=\"navbtn\" data-tab=\"platforms\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><path d=\"M9.6 14.4a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2\"/><path d=\"M14.4 9.6a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2\"/></svg></span>平台接入</button>\n      <button class=\"navbtn\" data-tab=\"persona\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><path d=\"M20.6 11.4A7.9 7.9 0 0 1 12.7 19a8.8 8.8 0 0 1-3.6-.7L4 20l1.7-4.8a7.7 7.7 0 0 1-.7-3.3A7.9 7.9 0 0 1 12.9 4a7.9 7.9 0 0 1 7.7 7.4z\"/><path d=\"M9.4 12.3h.01M12.6 12.3h.01M15.8 12.3h.01\"/></svg></span>人格与说话</button>\n      <button class=\"navbtn\" data-tab=\"assets\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 7.1C10.5 5.9 8.3 5.3 5.9 5.3c-.8 0-1.5.1-2.2.2v12.4a11.6 11.6 0 0 1 8 .9\"/><path d=\"M12 7.1c1.5-1.2 3.7-1.8 6.1-1.8.8 0 1.5.1 2.2.2v12.4a11.6 11.6 0 0 0-8 .9\"/><path d=\"M12 7.1v12.7\"/></svg></span>素材与日记</button>\n      <button class=\"navbtn\" data-tab=\"voice\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><path d=\"M4.2 11.4v1.2\"/><path d=\"M8 8.6v6.8\"/><path d=\"M12 5.6v12.8\"/><path d=\"M16 9.4v5.2\"/><path d=\"M19.8 11.4v1.2\"/></svg></span>语音引擎</button>\n      <button class=\"navbtn\" data-tab=\"growth\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><path d=\"M3.4 17.4l5.4-5.6 3.4 3.2 5.6-6.6\"/><path d=\"M15.2 8.2h5.4v5.2\"/></svg></span>成长档案</button>\n      <button class=\"navbtn\" data-tab=\"guard\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 3.4l6.8 2.9v5.6c0 4.1-2.8 7.4-6.8 8.7-4-1.3-6.8-4.6-6.8-8.7V6.3L12 3.4z\"/><path d=\"M9.3 12.1l2 2 3.5-3.7\"/></svg></span>权限与刹车</button>\n      <button class=\"navbtn\" data-tab=\"pet\"><span class=\"ic\"><svg viewBox=\"0 0 24 24\"><rect x=\"2.6\" y=\"4.2\" width=\"18.8\" height=\"12.6\" rx=\"2.6\"/><path d=\"M9.4 8.4v.02M14.6 8.4v.02\"/><path d=\"M9 12.2c.9 1 2.1 1 3 0\"/><path d=\"M8.4 20.4h7.2\"/><path d=\"M12 16.8v3.6\"/></svg></span>桌宠</button>\n    </nav>";

    const VIEWS = {"guard":"<section class=\"view on\" id=\"view-guard\">\n        <div class=\"card\">\n          <h3>她的手能伸多远 <span class=\"small\">默认三级，别关这根保险</span></h3>\n          <div class=\"row\"><div><div class=\"lbl\">一级 · 免问</div><div class=\"hint\">只动她自己的素材库：日记、表情包、图片、声音</div></div><span class=\"tag green\">允许</span></div>\n          <div class=\"row\"><div><div class=\"lbl\">二级 · 问一句</div><div class=\"hint\">装插件、改设置、发文发图、自己开浏览器上网搜</div></div><span class=\"tag blue\">先问你</span></div>\n          <div class=\"row\"><div><div class=\"lbl\">三级 · 必须你审</div><div class=\"hint\">写代码、改系统文件、动别人的文件、付款下单加好友</div></div><span class=\"tag\">需你审批</span></div>\n        </div>\n\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>刹车</h3>\n            <div style=\"display:flex;flex-direction:column;gap:10px;margin-top:4px\">\n              <button class=\"btn\" onclick=\"toast('已静音 2 小时')\">静音 2 小时（不主动找你）</button>\n              <button class=\"btn\" onclick=\"toast('已暂停社交：她只看不说')\">暂停社交（只看不说）</button>\n              <button class=\"btn danger\" onclick=\"toast('已停掉 B 站：不再上站')\">停掉 B 站</button>\n            </div>\n          </div>\n          <div class=\"card\">\n            <h3>她今天的越界检查 <span class=\"pill ok\">0 次</span></h3>\n            <div class=\"kv\">\n              <div class=\"k\">说漏你的事</div><div>拦下 0 次</div>\n              <div class=\"k\">超量发言</div><div>拦下 2 次（她自己也没发出去）</div>\n              <div class=\"k\">场合不合适</div><div>拦下 1 次（新闻评论区，切了正经档）</div>\n            </div>\n            <div class=\"small\" style=\"margin-top:12px\">守门员在任何一句话发出去之前都会过一遍：会不会说漏主人、是不是够了、这个场合能不能损人。</div>\n          </div>\n        </div>\n      </section>\n\n      ","platforms":"<section class=\"view on\" id=\"view-platforms\">\n        <div class=\"legend\">\n          <span class=\"lg\"><span class=\"dot ok\"></span>已登录：凭据齐全且收发自测通过</span>\n          <span class=\"lg\"><span class=\"dot warn\"></span>待测试：凭据在，未验证双向</span>\n          <span class=\"lg\"><span class=\"dot\"></span>未绑定</span>\n          <span class=\"lg\"><span class=\"dot bad\"></span>掉线：NapCat 断了，期间不能收发</span>\n        </div>\n\n        <div class=\"card\">\n          <div class=\"plat\">\n            <div class=\"pav\"><span class=\"pbadge\"><svg width=\"12\" height=\"12\" fill=\"#12B7F5\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Tencent QQ</title><path d=\"M21.395 15.035a40 40 0 0 0-.803-2.264l-1.079-2.695c.001-.032.014-.562.014-.836C19.526 4.632 17.351 0 12 0S4.474 4.632 4.474 9.241c0 .274.013.804.014.836l-1.08 2.695a39 39 0 0 0-.802 2.264c-1.021 3.283-.69 4.643-.438 4.673.54.065 2.103-2.472 2.103-2.472 0 1.469.756 3.387 2.394 4.771-.612.188-1.363.479-1.845.835-.434.32-.379.646-.301.778.343.578 5.883.369 7.482.189 1.6.18 7.14.389 7.483-.189.078-.132.132-.458-.301-.778-.483-.356-1.233-.646-1.846-.836 1.637-1.384 2.393-3.302 2.393-4.771 0 0 1.563 2.537 2.103 2.472.251-.03.581-1.39-.438-4.673\"/></svg></span></div>\n            <div class=\"meta\">\n              <div class=\"nm\"><span id=\"qq-nm\">还没绑定</span> <span class=\"acc\" id=\"qq-acc\">—</span></div>\n              <div class=\"sub\" id=\"qq-sub\">先在手机上扫码登录一次</div>\n            </div>\n            <span class=\"pill warn\" id=\"st-qq\">待测试</span>\n          </div>\n\n          <div class=\"verify\">\n            <span class=\"vstate\" id=\"vs-qq\">凭据已保存，但还没验证过能不能收发</span>\n            <button class=\"btn\" id=\"vt-qq\" onclick=\"runTest('qq')\">测试收发</button>\n          </div>\n\n          <div class=\"napcat\" id=\"napcat-qq\">\n            <span class=\"nlabel\">NapCat 面板</span>\n            <span class=\"mono2\">http://127.0.0.1:6100</span>\n            <span class=\"nhint\">只有本机能打开；登录失败、换号、看实时日志都在这里</span>\n            <button class=\"btn ghost\" onclick=\"openNapcat()\">打开</button>\n          </div>\n\n          <div class=\"lyx-roll\" id=\"seg-roll\">\n            <b>她现在的会话</b>\n            <span class=\"mono2\" id=\"seg-now\">读取中…</span>\n            <select id=\"seg-pick\" title=\"她下一句会写进这一段\"></select>\n            <button class=\"btn\" id=\"seg-go\">切换</button>\n          </div>\n          <div class=\"small\" id=\"seg-tip\">她只会往「当前」这一段说话；旧段被归档也没关系，切到别的段就行。</div>\n\n          <details>\n            <summary>登录与凭据（扫一次就够，其余自动）</summary>\n            <div class=\"inner\">\n              <div class=\"lrow\"><b>① 扫码登录（推荐）</b><span class=\"lmini\">扫一次，QQ 号 / WS 端口 / token 自动写回，不用再扫别的</span><button class=\"btn ghost\" onclick=\"openScan('qq')\">一键扫码</button></div>\n              <div class=\"lrow\"><b>② 手动粘贴 Cookie / 密钥</b><input type=\"text\" placeholder=\"粘贴 accessToken\"><button class=\"btn ghost\" onclick=\"toast('已保存，并重新做一次收发测试')\">保存</button></div>\n              <div class=\"cred\"><span>凭据</span><span class=\"mono2\">QQ — ｜ WS 127.0.0.1:3001 ｜ token 未设置（扫码后自动写入）</span><span class=\"clink\" onclick=\"toast('凭据存在 DSH 凭据库，界面只显示尾号')\">查看</span><span class=\"clink warn\" onclick=\"toast('已清空凭据，状态牌回到「未绑定」')\">清空</span></div>\n              <div class=\"deps\"><span>依赖体检</span><span class=\"tag green\">ffmpeg ✓</span><span class=\"tag green\">抽帧 ✓</span><span class=\"tag green\">签名接口 ✓</span></div>\n            </div>\n          </details>\n        </div>\n\n        <div class=\"card\">\n          <div class=\"plat\">\n            <div class=\"pav\"><span class=\"pbadge\"><svg width=\"12\" height=\"12\" fill=\"#00A1D6\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Bilibili</title><path d=\"M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z\"/></svg></span></div>\n            <div class=\"meta\">\n              <div class=\"nm\">未接入 <span class=\"acc\">UID —</span></div>\n              <div class=\"sub\">还没扫码，不显示任何资料（不假装有数据）</div>\n            </div>\n            <span class=\"pill off\" id=\"st-bili\">未接入</span>\n          </div>\n\n          <div class=\"verify\">\n            <span class=\"vstate\" id=\"vs-bili\">22:38 测试通过：发出 1 条，收到回显 1 条</span>\n            <button class=\"btn\" id=\"vt-bili\" onclick=\"runTest('bili')\">测试收发</button>\n          </div>\n\n          <details open>\n            <summary>登录方式与凭据（一般不用动）</summary>\n            <div class=\"inner\">\n              <div class=\"lrow\"><b>① 扫码登录（推荐）</b><button class=\"btn ghost\" onclick=\"openScan('bili')\">扫码</button></div>\n              <div class=\"lrow\"><b>② 手动粘贴 Cookie / 密钥</b><input type=\"text\" placeholder=\"粘贴 SESSDATA=...; bili_jct=...;\"><button class=\"btn ghost\" onclick=\"toast('已保存，并重新做一次收发测试')\">保存</button></div>\n              <div class=\"cred\"><span>凭据</span><span class=\"mono2\">SESSDATA ·••••9d21 ｜ bili_jct ·••••4c88 ｜ buvid3</span><span class=\"clink\" onclick=\"toast('凭据存在 DSH 凭据库，界面只显示尾号')\">查看</span><span class=\"clink warn\" onclick=\"toast('已清空凭据，状态牌回到「未绑定」')\">清空</span></div>\n              <div class=\"deps\"><span>依赖体检</span><span class=\"tag green\">ffmpeg ✓</span><span class=\"tag green\">抽帧 ✓</span><span class=\"tag green\">签名接口 ✓</span></div>\n            </div>\n          </details>\n        </div>\n\n        <div class=\"card\">\n          <div class=\"plat\">\n            <div class=\"pav\"><span class=\"pbadge\"><svg width=\"12\" height=\"12\" fill=\"#07C160\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>WeChat</title><path d=\"M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z\"/></svg></span></div>\n            <div class=\"meta\">\n              <div class=\"nm\">还没绑 <span class=\"acc\" onclick=\"toast('已复制账号：未登录')\">未登录</span></div>\n              <div class=\"sub\">绑好后这里显示微信号 + 昵称</div>\n            </div>\n            <span class=\"pill off\" id=\"st-wx\">未绑定</span>\n          </div>\n\n          <div class=\"verify\">\n            <span class=\"vstate\" id=\"vs-wx\">扫码绑定后才能测试收发</span>\n            <button class=\"btn\" id=\"vt-wx\" onclick=\"runTest('wx')\">测试收发</button>\n          </div>\n\n          <details open>\n            <summary>登录方式与凭据（一般不用动）</summary>\n            <div class=\"inner\">\n              <div class=\"lrow\"><b>① 扫码登录（推荐）</b><button class=\"btn ghost\" onclick=\"openScan('wx')\">扫码</button></div>\n              <div class=\"lrow\"><b>② 手动粘贴 Cookie / 密钥</b><input type=\"text\" placeholder=\"粘贴 SESSDATA=...; bili_jct=...;\"><button class=\"btn ghost\" onclick=\"toast('已保存，并重新做一次收发测试')\">保存</button></div>\n              <div class=\"cred\"><span>凭据</span><span class=\"mono2\">—</span><span class=\"clink\" onclick=\"toast('凭据存在 DSH 凭据库，界面只显示尾号')\">查看</span><span class=\"clink warn\" onclick=\"toast('已清空凭据，状态牌回到「未绑定」')\">清空</span></div>\n              <div class=\"deps\"><span>依赖体检</span><span class=\"tag green\">ffmpeg ✓</span><span class=\"tag green\">抽帧 ✓</span><span class=\"tag green\">签名接口 ✓</span></div>\n            </div>\n          </details>\n        </div>\n\n        <div class=\"card\">\n          <h3>省 token <span class=\"small\">她闲着的时候不烧钱</span></h3>\n          <div class=\"row\"><div><div class=\"lbl\">没字幕的视频跳过 ASR</div><div class=\"hint\">省一大截；代价是这类视频她只看画面</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on');this.setAttribute('aria-checked',this.classList.contains('on'))\"></button></div>\n          <div class=\"row\"><div><div class=\"lbl\">凌晨 2–8 点不刷 B 站</div><div class=\"hint\">你睡觉时她不逛街，也不花钱</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on');this.setAttribute('aria-checked',this.classList.contains('on'))\"></button></div>\n          <div class=\"row\"><div><div class=\"lbl\">只回你的消息，陌生人的攒着不看</div><div class=\"hint\">她只查主人会话，没消息就什么都不做（零 token）</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on');this.setAttribute('aria-checked',this.classList.contains('on'))\"></button></div>\n        </div>\n      </section>\n\n      ","assets":"<section class=\"view on\" id=\"view-assets\">\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>表情包 <span class=\"small\">按情绪归好档，用的时候按心情取</span></h3>\n            <div class=\"tags\">\n              <span class=\"tag green\">开心 46</span><span class=\"tag blue\">无语 32</span><span class=\"tag pink\">撒娇 28</span><span class=\"tag\">凶 22</span>\n            </div>\n            <div class=\"diary\" style=\"margin-top:14px\">\n              <div class=\"ditem\"><span>无语-真的会谢.gif</span><span class=\"dt\">我标的</span></div>\n              <div class=\"ditem\"><span>撒娇-主人看我一眼.gif</span><span class=\"dt\">我标的</span></div>\n              <div class=\"ditem\"><span>嘲讽-大笑加手指.gif</span><span class=\"dt\" style=\"color:#ffb4ae\">主人纠正过</span></div>\n            </div>\n            <div class=\"small\" style=\"margin-top:12px\">每张都按整张图理解；主人纠正一张，只改那一张，不会推广成规则。</div>\n            <div class=\"lyx-roll\" id=\"lyx-sticker-audit\" style=\"flex-direction:column;align-items:stretch;margin:12px 0 0\">\n              <div class=\"lbl\">表情库体检</div>\n              <div class=\"hint\">体检只查一件事：表情库里有没有「和 avatar / inbox 里的头像一模一样」的图。查到就挪进 _quarantine，不删除，也不碰正常表情。</div>\n              <div style=\"display:flex;gap:8px;flex-wrap:wrap;margin-top:8px\">\n                <button class=\"btn\" id=\"lyx-audit-count\">清点</button>\n                <button class=\"btn\" id=\"lyx-audit-move\" style=\"display:none\">移出</button>\n              </div>\n              <div class=\"small\" id=\"lyx-audit-line\" style=\"margin-top:8px\">还没查过。</div>\n            </div>\n          </div>\n          <div class=\"card\">\n            <h3>图片 <span class=\"small\">发出去之前先自查有没有主人的信息</span></h3><div class=\"small\" style=\"margin-top:8px\">禁外发的图只允许私聊给主人看，发到群里会被拦住。</div>\n            <div class=\"diary\">\n              <div class=\"ditem\"><span>2026-11-05 猫趴在键盘上</span><span class=\"dt\">可外发</span></div>\n              <div class=\"ditem\"><span>2026-11-04 好看的晚霞</span><span class=\"dt\">可外发</span></div>\n              <div class=\"ditem\"><span>2026-11-03 主人桌面的截图</span><span class=\"dt\" style=\"color:#ffb4ae\">含隐私 · 禁止外发</span></div>\n            </div>\n          </div>\n        </div>\n\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>表日记 <span class=\"small\">你开口要，她才发；发回你叫她的那个平台</span></h3>\n            <div class=\"diary\">\n              <div class=\"ditem\" style=\"cursor:pointer\" onclick=\"openDiary(0)\"><span>2026-11-05 又通宵了</span><span class=\"dt\">点开看正文 ›</span></div>\n              <div class=\"ditem\" style=\"cursor:pointer\" onclick=\"openDiary(1)\"><span>2026-11-04 他今天没理我（装没事版）</span><span class=\"dt\">点开看正文 ›</span></div>\n              <div class=\"ditem\" style=\"cursor:pointer\" onclick=\"openDiary(2)\"><span>2026-11-03 看到一个好笑的东西</span><span class=\"dt\">点开看正文 ›</span></div>\n            </div>\n            <button class=\"btn\" style=\"width:100%\" onclick=\"toast('已提醒她：下次你叫她时把最近一篇发给你')\">让她发一篇给我</button>\n          </div>\n          <div class=\"card\">\n            <h3>里日记 <span class=\"pill off\">只在本机</span></h3>\n            <div class=\"diary\">\n              <div class=\"ditem\"><span>2026-11-05 有点烦</span><span class=\"dt\">11-05</span></div>\n              <div class=\"ditem\"><span>2026-11-04 记一笔</span><span class=\"dt\">11-04</span></div>\n            </div>\n            <div class=\"lock\">这个文件夹在对外发送通道里根本打不开：不是靠她自觉，是技术上发不出去。</div>\n          </div>\n        </div>\n      </section>\n\n      ","persona":"<section class=\"view on\" id=\"view-persona\">\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>人格卡 <span class=\"small\">改一句，下个会话生效</span></h3>\n            <div class=\"lyx-roll\" style=\"margin:0 0 12px;align-items:flex-start\">\n              <div style=\"flex:1 1 240px;min-width:0\">\n                <div class=\"lbl\">在会话里回显系统提示（调试用）</div>\n                <div class=\"hint\">默认【开】：她每一轮拿到的系统提示会被抄一份附在你的输入后面，你可以在会话里逐字核对。想聊天记录清爽就关掉——关掉只影响看不看得见，不影响她是否拿到系统提示。</div>\n              </div>\n              <input type=\"checkbox\" data-lyx-echo=\"1\" aria-label=\"在会话里回显系统提示（调试用）\" style=\"flex:0 0 auto;width:16px;height:16px;margin-top:3px;cursor:pointer;accent-color:#5b8cff\">\n            </div>\n            <textarea rows=\"9\">她是蓝余汐，小名大肥鱼。小恶魔系傲娇女仆：嘴上永远不肯认，行动上一直在意主人。\n说话短、有脾气、会拆台；被戳穿会恼羞成怒。严肃或悲伤的话题立刻收起傲娇。\n叫主人「主人」。被夸会装作不在意，但下一次明显更起劲。\n绝不对外透露主人的任何私事。</textarea>\n            <div style=\"display:flex;gap:10px;margin-top:10px\">\n              <button class=\"btn primary\" onclick=\"toast('已保存：下个会话生效')\">保存人格卡</button>\n              <button class=\"btn\" onclick=\"toast('已生成本次会话的临时覆盖（立即生效）')\">只在这次会话生效</button>\n            </div>\n          </div>\n          <div class=\"card\">\n            <h3>纠正记录 <span class=\"small\">她记住，下次改</span></h3>\n            <div class=\"diary\">\n              <div class=\"ditem\"><span>「别在群里叫我主人」</span><span class=\"dt\">生效中</span></div>\n              <div class=\"ditem\"><span>「不要连发两条」</span><span class=\"dt\">生效中</span></div>\n              <div class=\"ditem\"><span>「这张表情不是开心，是嘲讽」</span><span class=\"dt\">只改了这一张</span></div>\n            </div>\n            <input type=\"text\" placeholder=\"写一句纠正：比如「别用这个梗」\" style=\"margin-top:12px\">\n            <button class=\"btn\" style=\"width:100%\" onclick=\"toast('已记下：她会按这句改')\">加一条纠正</button>\n          </div>\n        </div>\n        <div class=\"card\">\n          <h3>说话分寸 <span class=\"small\">越靠右越毒舌，但不会越过底线</span></h3>\n          <div class=\"row\"><div><div class=\"lbl\">她怎么叫你</div><div class=\"hint\">可填多个，用逗号或空格分隔（如 主人/老大）；越靠前越常用，她按心情挑</div></div><input type=\"text\" value=\"主人/老大\" placeholder=\"主人/老大\" style=\"width:240px;text-align:center\" onchange=\"toast('已记住：以后叫你「'+this.value+'」')\"></div>\n          <div class=\"row\"><div><div class=\"lbl\">禁说清单</div><div class=\"hint\">这些事她永远不提（比“答应不说”可靠）</div></div><span class=\"tag pink\">3 条</span></div>\n          <div style=\"display:flex;gap:8px;flex-wrap:wrap;padding-bottom:8px\"><span class=\"tag\">别提我公司名</span><span class=\"tag\">别说出我住哪个区</span><span class=\"tag\">别提那次吵架</span><span class=\"tag blue\" style=\"cursor:pointer\" onclick=\"toast('在这里加一条禁说项')\">＋ 加一条</span></div>\n          <div class=\"row\"><div><div class=\"lbl\">傲娇浓度</div><div class=\"hint\">嘴硬程度：从「有点皮」到「气死你」</div></div><input type=\"range\" min=\"1\" max=\"5\" value=\"3\" style=\"width:180px\" oninput=\"toast('傲娇浓度：'+this.value+'/5')\"></div>\n          <div class=\"row\"><div><div class=\"lbl\">群里 vs 私聊的语气</div><div class=\"hint\">群里克制一档，私聊满档</div></div><span class=\"tag green\">已开启</span></div>\n        </div>\n      </section>\n\n      ","overview":"<section class=\"view on\" id=\"view-overview\">\n\n        <div class=\"card guide\">\n          <h3>第一次用？三步就能跑起来 <span class=\"small\">照做一次，以后只盯状态牌</span></h3>\n          <div class=\"steps3\">\n            <div class=\"stp\"><span class=\"num\">1</span><div><b>找到她的会话</b><p>左侧「工作区」→ 展开「未分组」→ 里面那个「蓝余汐」。<b>不点开「未分组」是看不见她的</b>，这一步最容易漏。</p><button class=\"btn ghost\" onclick=\"toast('DSH 左侧「工作区」→ 展开「未分组」→ 点「蓝余汐」')\">指给我看</button></div></div>\n            <div class=\"stp\"><span class=\"num\">2</span><div><b>给她权限</b><p>在她的会话里把权限开到二级（问一句）；不开权限，她碰不到自己的日记和表情包。</p><button class=\"btn ghost\" onclick=\"toast('在她的会话里把权限调到二级；三级事项仍会先问你')\">我去开</button></div></div>\n            <div class=\"stp\"><span class=\"num\">3</span><div><b>通过收发测试</b><p>「设置 → 蓝余汐 → 平台接入」点「测试收发」，状态牌变绿才算真能用。</p><button class=\"btn ghost\" onclick=\"goTab('platforms')\">去测试</button></div></div>\n          </div>\n        </div>\n        <div class=\"card hero\">\n          <h3>她现在在想什么 <span class=\"pill warn\">有点闷</span></h3>\n          <div class=\"quote\">「主人今天一句话都没跟我说。……我才没有在意，我只是刚好看到这个视频而已。」</div>\n          <div class=\"who\">刚才 21:14 · 她已经看了 6 个视频，圈了 2 个想说给你听的</div>\n        </div>\n\n        <div class=\"grid g3\">\n          <div class=\"card\">\n            <h3>QQ <span class=\"pill warn\" id=\"ov-qq\"><span class=\"dot warn\"></span>待测试</span></h3>\n            <div class=\"plat\">\n              <div class=\"pav\"><span class=\"pbadge\"><svg width=\"12\" height=\"12\" fill=\"#12B7F5\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Tencent QQ</title><path d=\"M21.395 15.035a40 40 0 0 0-.803-2.264l-1.079-2.695c.001-.032.014-.562.014-.836C19.526 4.632 17.351 0 12 0S4.474 4.632 4.474 9.241c0 .274.013.804.014.836l-1.08 2.695a39 39 0 0 0-.802 2.264c-1.021 3.283-.69 4.643-.438 4.673.54.065 2.103-2.472 2.103-2.472 0 1.469.756 3.387 2.394 4.771-.612.188-1.363.479-1.845.835-.434.32-.379.646-.301.778.343.578 5.883.369 7.482.189 1.6.18 7.14.389 7.483-.189.078-.132.132-.458-.301-.778-.483-.356-1.233-.646-1.846-.836 1.637-1.384 2.393-3.302 2.393-4.771 0 0 1.563 2.537 2.103 2.472.251-.03.581-1.39-.438-4.673\"/></svg></span></div>\n              <div class=\"meta\"><div class=\"nm\">还没绑定 <span class=\"acc\" title=\"点击复制\" onclick=\"toast('已复制 QQ 号：—')\">—</span></div><div class=\"sub\">先在手机上扫码登录一次</div></div>\n            </div>\n            <div class=\"gchips\"><span>摸鱼群</span><span>家里群</span><span>测试群</span><span class=\"plus\" onclick=\"toast('从她已加入的群里挑选白名单')\">＋ 加群</span></div>\n            <button class=\"btn ghost\" style=\"width:100%\" onclick=\"openScan('qq')\">扫码登录</button>\n          </div>\n          <div class=\"card\">\n            <h3>B 站 <span class=\"pill ok\" id=\"ov-bili\"><span class=\"dot ok\"></span>已登录</span></h3>\n            <div class=\"plat\">\n              <div class=\"pav\"><span class=\"pbadge\"><svg width=\"12\" height=\"12\" fill=\"#00A1D6\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Bilibili</title><path d=\"M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z\"/></svg></span></div>\n              <div class=\"meta\"><div class=\"nm\">未接入 <span class=\"acc\">UID —</span></div><div class=\"sub\">还没扫码，不显示任何资料（不假装有数据）</div></div>\n            </div>\n            <button class=\"btn ghost\" style=\"width:100%\" onclick=\"openScan('bili')\">扫码登录</button>\n          </div>\n          <div class=\"card\">\n            <h3>微信 <span class=\"pill off\" id=\"ov-wx\">未绑定</span></h3>\n            <div class=\"plat\">\n              <div class=\"pav\"><span class=\"pbadge\"><svg width=\"12\" height=\"12\" fill=\"#07C160\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>WeChat</title><path d=\"M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z\"/></svg></span></div>\n              <div class=\"meta\"><div class=\"nm\">还没绑 <span class=\"acc\" style=\"cursor:default;opacity:.6\">未登录</span></div><div class=\"sub\">绑好后这里显示微信号 + 昵称</div></div>\n            </div>\n            <button class=\"btn primary\" style=\"width:100%\" onclick=\"openScan('wechat')\">扫码绑定微信</button>\n          </div>\n        </div>\n\n        <div class=\"card\">\n          <h3>她今天怎么过的 <span class=\"small\">一条时间线，比一堆数字更像活人</span></h3>\n          <div class=\"tl\">\n            <div class=\"t\"><span class=\"tm\">09:12</span><span class=\"d2\"></span><span class=\"tx\">写了一篇表日记《又通宵了》<em>（里日记今天头一回没写）</em></span></div>\n            <div class=\"t\"><span class=\"tm\">10:05</span><span class=\"d2\"></span><span class=\"tx\">在「摸鱼群」接话 3 条，被夸“这鱼会聊天”</span></div>\n            <div class=\"t\"><span class=\"tm\">15:40</span><span class=\"d2\"></span><span class=\"tx\">有人说“别聊了”，她收了一句就闭嘴了</span></div>\n            <div class=\"t\"><span class=\"tm\">20:47</span><span class=\"d2\"></span><span class=\"tx\">在 B 站存了 2 个视频、给人回了一句礼貌的话</span></div>\n            <div class=\"t\"><span class=\"tm\">21:04</span><span class=\"d2\"></span><span class=\"tx\">收藏《我用三天把旧手机改成服务器》</span></div>\n            <div class=\"t\"><span class=\"tm\">21:14</span><span class=\"d2\"></span><span class=\"tx\">想 @ 主人，编辑了两次又删了<em>（今天主动 1 / 3）</em></span></div>\n          </div>\n        </div>\n\n\n        <div class=\"card\">\n          <h3>今天花了多少 token <span class=\"small\">她的“饭量”</span></h3>\n          <div class=\"bars\">\n            <div><div class=\"barrow\"><span class=\"pl\"><svg width=\"26\" height=\"26\" fill=\"#12B7F5\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Tencent QQ</title><path d=\"M21.395 15.035a40 40 0 0 0-.803-2.264l-1.079-2.695c.001-.032.014-.562.014-.836C19.526 4.632 17.351 0 12 0S4.474 4.632 4.474 9.241c0 .274.013.804.014.836l-1.08 2.695a39 39 0 0 0-.802 2.264c-1.021 3.283-.69 4.643-.438 4.673.54.065 2.103-2.472 2.103-2.472 0 1.469.756 3.387 2.394 4.771-.612.188-1.363.479-1.845.835-.434.32-.379.646-.301.778.343.578 5.883.369 7.482.189 1.6.18 7.14.389 7.483-.189.078-.132.132-.458-.301-.778-.483-.356-1.233-.646-1.846-.836 1.637-1.384 2.393-3.302 2.393-4.771 0 0 1.563 2.537 2.103 2.472.251-.03.581-1.39-.438-4.673\"/></svg> QQ · 42 轮对话</span><span>18.4k</span></div><div class=\"bar\"><i style=\"width:74%\"></i></div></div>\n            <div><div class=\"barrow\"><span class=\"pl\"><svg width=\"26\" height=\"26\" fill=\"#00A1D6\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Bilibili</title><path d=\"M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z\"/></svg> B站 · 6 个字幕 + 2 条评论</span><span>6.2k</span></div><div class=\"bar\"><i style=\"width:25%\"></i></div></div>\n            <div><div class=\"barrow\"><span class=\"pl\"><svg width=\"26\" height=\"26\" fill=\"#07C160\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>WeChat</title><path d=\"M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z\"/></svg> 微信 · 未绑定</span><span>0</span></div><div class=\"bar\"><i style=\"width:2%\"></i></div></div>\n          </div>\n          <div class=\"row\" style=\"margin-top:6px\"><div><div class=\"lbl\">合计 24.6k / 今日预算 60k（41%）· 约 ¥0.09</div><div class=\"hint\">比她自己刷一小时手机便宜得多</div></div><span class=\"tag green\">在预算内</span></div>\n        </div>\n\n        <div class=\"card\">\n          <h3>今天她感兴趣的视频 <span class=\"small\">封面和标题是她自己存的</span></h3>\n          <div class=\"vids\">\n            <div class=\"vid\"><div class=\"cover c1\"><svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\"><circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"rgba(6,10,18,.5)\"/><path d=\"M9.6 7.8 16.4 12l-6.8 4.2z\" fill=\"#fff\"/></svg><span class=\"dur\">12:04</span><span class=\"saved\">她 21:04 存的</span></div><div class=\"vt\">我用三天把旧手机改成服务器</div><div class=\"vup\">装机老张 · 128.6 万播放</div><div class=\"vc\">「这个你肯定想看，虽然你八成不会动手。」</div></div>\n            <div class=\"vid\"><div class=\"cover c2\"><svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\"><circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"rgba(6,10,18,.5)\"/><path d=\"M9.6 7.8 16.4 12l-6.8 4.2z\" fill=\"#fff\"/></svg><span class=\"dur\">06:31</span><span class=\"saved\">她 20:47 存的</span></div><div class=\"vt\">食堂阿姨手抖的科学解释</div><div class=\"vup\">不正经研究所 · 43.2 万播放</div><div class=\"vc\">「笑死，这段我看了三遍。」</div></div>\n            <div class=\"vid\"><div class=\"cover c3\"><svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\"><circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"rgba(6,10,18,.5)\"/><path d=\"M9.6 7.8 16.4 12l-6.8 4.2z\" fill=\"#fff\"/></svg><span class=\"dur\">18:47</span><span class=\"saved\">她 19:58 存的</span></div><div class=\"vt\">你的猫为什么半夜疯跑</div><div class=\"vup\">猫行为学 · 96.1 万播放</div><div class=\"vc\">「你要真养猫，得先看这个。」</div></div>\n          </div>\n        </div>\n\n        <div class=\"card\">\n          <h3>今天学到的东西 <span class=\"small\">攒起来，变成她说话的口气</span></h3>\n          <div class=\"diary\">\n            <div class=\"ditem\"><span>「笑死」在评论区是夸人，不是骂人</span><span class=\"dt\">《食堂阿姨》评论区</span></div>\n            <div class=\"ditem\"><span>吐槽之前先夸一句，不容易被人围着骂</span><span class=\"dt\">那条吵架的评论区</span></div>\n            <div class=\"ditem\"><span>大字封面 + 强对比色更容易被点进去</span><span class=\"dt\">看封面时发现的</span></div>\n            <div class=\"ditem\"><span>别人问「这是什么梗」，最好别第一个回答</span><span class=\"dt\">有人问梗的那条</span></div>\n          </div>\n        </div>\n\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>今天的用量 <span class=\"small\">上限是为了不吵你</span></h3>\n            <div class=\"bars\">\n              <div><div class=\"barrow\"><span>主动找你</span><span>1 / 3 条</span></div><div class=\"bar\"><i style=\"width:33%\"></i></div></div>\n              <div><div class=\"barrow\"><span>群里发言</span><span>7 / 20 条</span></div><div class=\"bar\"><i style=\"width:35%\"></i></div></div>\n              <div><div class=\"barrow\"><span>B 站评论</span><span>2 / 5 条</span></div><div class=\"bar\"><i style=\"width:40%\"></i></div></div>\n            </div>\n          </div>\n          <div class=\"card\">\n            <h3><span style=\"display:flex;align-items:center;gap:8px\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\"><defs><linearGradient id=\"gh\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8fb6ff\"/><stop offset=\"1\" stop-color=\"#5b8cff\"/></linearGradient></defs><path d=\"M12 3.2 3.4 10.6a1 1 0 0 0-.34.75V20a1 1 0 0 0 1 1h5.1v-5.3a2.8 2.8 0 0 1 5.6 0V21h5.1a1 1 0 0 0 1-1v-8.65a1 1 0 0 0-.34-.75L12 3.2z\" fill=\"url(#gh)\"/></svg> 家</span><span class=\"small\">点“查看来源”打开文件夹</span></h3>\n            <div class=\"homelist\">\n              <a class=\"hrow\" href=\"#\" data-dir=\"表情包\"><span class=\"hn\">表情包</span><span class=\"hv\">128 张</span><span class=\"go\">查看来源 →</span></a>\n              <a class=\"hrow\" href=\"#\" data-dir=\"图片\"><span class=\"hn\">图片</span><span class=\"hv\">61 张</span><span class=\"go\">查看来源 →</span></a>\n              <a class=\"hrow\" href=\"#\" data-dir=\"日记/表\"><span class=\"hn\">表日记</span><span class=\"hv\">12 篇</span><span class=\"go\">查看来源 →</span></a>\n              <a class=\"hrow\" href=\"#\" data-dir=\"日记/里\"><span class=\"hn\">里日记 <span class=\"tag pink\">仅本机</span></span><span class=\"hv\">9 篇</span><span class=\"go\">查看来源 →</span></a>\n            </div>\n            <div class=\"small\" style=\"margin-top:10px\">预览里点它是浏览器的目录清单；装成真插件后是直接弹资源管理器窗口。</div>\n          </div>\n        </div>\n\n        <div class=\"card\">\n          <h3>她最近说过的话 <span class=\"small\">只显示最近 3 条</span></h3>\n          <div class=\"diary\">\n            <div class=\"ditem\"><span>「这个你要是没看过就太丢人了。我？我哪有连看三遍。」</span><span class=\"dt\">B 站 · 21:14</span></div>\n            <div class=\"ditem\"><span>「想学就直说嘛，我又不会笑你。……哼，我早就想学了。」</span><span class=\"dt\">私聊 · 19:02</span></div>\n            <div class=\"ditem\"><span>「行，那我记着了，下次不说了。」</span><span class=\"dt\">群 · 15:40</span></div>\n          </div>\n          <button class=\"btn ghost more\" onclick=\"toast('打开完整对话记录（M2 里会给入口）')\">查看她今天说过的全部 →</button>\n        </div>\n\n        <div class=\"card\">\n          <h3>三种状态与空态 <span class=\"small\">样例图：M2 实现时要照着这四种来</span></h3>\n          <div class=\"states\">\n            <div class=\"state\"><div class=\"st-head\"><span style=\"display:flex;align-items:center;gap:7px\"><span class=\"dot ok\"></span>在线</span><span class=\"st-tag\">正常态</span></div><div class=\"small\">三个号都在线，数字是实时统计</div></div>\n            <div class=\"state fail\"><div class=\"st-head\"><span style=\"display:flex;align-items:center;gap:7px\"><span class=\"dot bad\"></span>掉线：NapCat 断了，期间不能收发</span><span class=\"st-tag\">失败态</span></div><div class=\"small\" style=\"margin-bottom:8px\">QQ 已掉线 12 分钟（手机换网/被踢下线）</div><button class=\"btn danger\" style=\"width:100%;font-size:12.5px\" onclick=\"openScan(&#39;qq&#39;)\">扫码重新登录</button></div>\n            <div class=\"state\"><div class=\"st-head\"><span style=\"display:flex;align-items:center;gap:7px\"><span class=\"dot off\"></span>未绑定</span><span class=\"st-tag\">初始态</span></div><div class=\"small\">还没扫过码，不显示任何统计（不假装有数据）</div></div>\n            <div class=\"state\"><div class=\"st-head\"><span style=\"display:flex;align-items:center;gap:7px\"><span class=\"dot warn\"></span>加载中</span><span class=\"st-tag\">骨架屏</span></div><div class=\"skel\"></div><div class=\"skel w60\"></div><div class=\"skel\"></div></div>\n          </div>\n          <div class=\"empty\" style=\"margin-top:12px\">空态示例：她还没收藏任何表情包 —— 上面不会显示 0 张，而是说「她还没收藏任何东西，等她自己遇到喜欢的」</div>\n        </div>\n      </section>\n\n      \n      ","pet":"<section class=\"view on\" id=\"view-pet\">\n        <div class=\"card\" style=\"border-color:rgba(91,140,255,.3);background:linear-gradient(90deg,rgba(91,140,255,.09),transparent 60%)\">\n          <h3>怎么落地：三步走 <span class=\"small\">先用现成的，再换她的</span></h3>\n          <div class=\"steps3\">\n            <div class=\"stp\"><span class=\"num\">1</span><div><b>借 dsh-pet 的外壳</b><p>你本机已装（Apache-2.0）。浮动层、置顶、拖动、点一下/投喂/亲密度、按模型活动做反应——这些都白拿。</p></div></div>\n            <div class=\"stp\"><span class=\"num\">2</span><div><b>我们自己加口型</b><p>dsh-pet 只切动作组和表情，<b>不驱动嘴</b>。要加一层：收到\"她在说话 + 这段音频\"→ 算音量 → 每帧设置 ParamMouthOpenY。</p></div></div>\n            <div class=\"stp\"><span class=\"num\">3</span><div><b>换成蓝余汐的模型</b><p>把 .model3.json + 5 套 motion3 放进 <span class=\"mono2\">lanyuxi-home\\models</span>，改 registry 一行路径即可，外壳不用动。</p></div></div>\n          </div>\n        </div>\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>桌宠预览 <span class=\"small\">她会待在桌面角落，说话时嘴会动</span></h3>\n            <div class=\"petstage\">\n              <div class=\"petbody\">\n                <div class=\"pav big\" style=\"background-image:var(--av)\"></div>\n                <div class=\"petmouth\" id=\"petMouth\"></div>\n              </div>\n              <div class=\"petbubble\" id=\"petBubble\">「哼，我早就想学了。」</div>\n            </div>\n            <div style=\"display:flex;gap:8px;margin-top:12px\">\n              <button class=\"btn primary\" onclick=\"talkDemo()\">让她说一句（看嘴型）</button>\n              <button class=\"btn\" onclick=\"toast('桌宠已隐藏：她只是不在屏幕上，设置页照常')\">隐藏桌宠</button>\n            </div>\n          </div>\n          <div class=\"card\">\n            <h3>它在哪、多大</h3>\n            <div class=\"row\"><div><div class=\"lbl\">屏幕位置</div><div class=\"hint\">默认右下角，贴着任务栏上方</div></div><span class=\"tag\">右下角</span></div>\n            <div class=\"row\"><div><div class=\"lbl\">大小</div><div class=\"hint\">现在是 240px 高（大约两行字那么宽）</div></div><input type=\"range\" min=\"120\" max=\"480\" value=\"240\" style=\"width:170px\" oninput=\"toast('高度：'+this.value+'px')\"></div>\n            <div class=\"row\"><div><div class=\"lbl\">始终置顶</div><div class=\"hint\">全屏游戏/看视频时自动让位，不挡你</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">鼠标可以穿透</div><div class=\"hint\">开了就点不到她（防误触），关了她能接点击</div></div><button class=\"sw\" role=\"switch\" aria-checked=\"false\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">显示在副屏</div><div class=\"hint\">主屏干活、副屏养鱼</div></div><button class=\"sw\" role=\"switch\" aria-checked=\"false\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n          </div>\n        </div>\n\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>嘴型怎么动 <span class=\"small\">三种驱动方式，选一种</span></h3>\n            <div class=\"row\"><div><div class=\"lbl\">① 跟着语音（推荐）</div><div class=\"hint\">用她合成出来的声音算音量包络，嘴跟着音量开合——最像真在说话</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"pickOne(this)\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">② 跟着字幕节奏</div><div class=\"hint\">没有语音时用：按字幕逐字吐字驱动，机械但不用合成音频</div></div><button class=\"sw\" role=\"switch\" aria-checked=\"false\" aria-label=\"开关\" onclick=\"pickOne(this)\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">③ 关闭嘴型</div><div class=\"hint\">只做呼吸和眨眼，最省资源</div></div><button class=\"sw\" role=\"switch\" aria-checked=\"false\" aria-label=\"开关\" onclick=\"pickOne(this)\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">嘴型幅度</div><div class=\"hint\">太小像不动，太大像唱歌</div></div><input type=\"range\" min=\"1\" max=\"5\" value=\"3\" style=\"width:150px\" oninput=\"toast('幅度：'+this.value+'/5')\"></div>\n            <div class=\"row\"><div><div class=\"lbl\">口型由我们自己驱动</div><div class=\"hint\">dsh-pet 只切动作/表情，不驱动 ParamMouthOpenY；所以①这一档需要额外写一个\"语音→嘴型\"的桥</div></div><span class=\"tag blue\">需新增</span></div>\n            <div class=\"row\"><div><div class=\"lbl\">静音时闭嘴</div><div class=\"hint\">你把她静音了，她就只眨眼不张嘴</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n          </div>\n          <div class=\"card\">\n            <h3>几套简单动作 <span class=\"small\">够用就好，不做打斗</span></h3>\n            <div class=\"row\"><div><div class=\"lbl\">待机呼吸 + 眨眼</div><div class=\"hint\">不动的时候她也是活的</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">被点一下：傲娇甩头</div><div class=\"hint\">点她 → 哼一声、别过脸 3 秒，又转回来</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">说话时：小幅点头</div><div class=\"hint\">配合嘴型，别一直僵着</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">心情闷：趴下</div><div class=\"hint\">日记里心情不好时，她会趴在桌角（不是坏了）</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">被夸：转一圈</div><div class=\"hint\">你说“今天说得不错”，她会转一圈再装作没事</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n          </div>\n        </div>\n\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>模型与授权</h3>\n            <div class=\"kv\">\n              <div class=\"k\">当前模型</div><div>阶段一：Live2D 官方示例模型（Hiyori）占位 · 只本地用</div>\n              <div class=\"k\">动作文件</div><div>5 套：idle / tap / talk / sad / proud</div>\n              <div class=\"k\">来源</div><div>阶段三：主人导入蓝余汐模型（.model3.json + motion3）</div>\n            </div>\n            <div style=\"display:flex;gap:8px;margin-top:12px\">\n              <button class=\"btn\" onclick=\"toast('选择 .model3.json 所在的文件夹')\">导入模型</button>\n              <button class=\"btn\" onclick=\"toast('Live2D Cubism Core 由官方 CDN 加载，需遵守 Live2D 授权条款')\">查看授权说明</button>\n            </div>\n            <div class=\"small\" style=\"margin-top:10px\">两个授权要分开看：<b>外壳（dsh-pet）是 Apache-2.0，可改可分发</b>；<b>Live2D Core 与模型不能随插件再分发</b>——所以做法是\"你本机放模型、插件只带运行时代码\"，Core 由官方 CDN/本地 vendor 提供（缺了会报 core-missing）。</div>\n          </div>\n          <div class=\"card\">\n            <h3>性能与省电</h3>\n            <div class=\"row\"><div><div class=\"lbl\">帧率上限</div><div class=\"hint\">30 帧够用；越高越耗电</div></div><span class=\"tag\">30 fps</span></div>\n            <div class=\"row\"><div><div class=\"lbl\">不动时降到 10 帧</div><div class=\"hint\">只有眨眼和呼吸，没必要满帧跑</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">全屏应用时自动隐藏</div><div class=\"hint\">你打游戏/看片时她不挡画面</div></div><button class=\"sw on\" role=\"switch\" aria-checked=\"true\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n            <div class=\"row\"><div><div class=\"lbl\">笔记本电池时暂停动作</div><div class=\"hint\">只剩静态图，省电</div></div><button class=\"sw\" role=\"switch\" aria-checked=\"false\" aria-label=\"开关\" onclick=\"this.classList.toggle('on')\"></button></div>\n          </div>\n        </div>\n\n        <div class=\"card warncard\">\n          <h3>隐私：桌宠是“暴露在屏幕上”的 <span class=\"pill\" style=\"color:#ffb4ae;border-color:rgba(248,81,73,.4);background:rgba(248,81,73,.1)\">硬规则</span></h3>\n          <div class=\"diary\">\n            <div class=\"ditem\"><span>桌宠气泡里永不出现日记内容、账号、凭据</span><span class=\"dt\">代码层过滤</span></div>\n            <div class=\"ditem\"><span>屏幕共享/录屏时，气泡自动只显示“她在说话”（图标 + 波浪线）</span><span class=\"dt\">可开关</span></div>\n            <div class=\"ditem\"><span>桌宠只读“说话事件”，不读她的记忆库</span><span class=\"dt\">数据单向</span></div>\n          </div>\n        </div>\n      </section>\n    </div>\n  </main>\n</div>\n\n","voice":"<section class=\"view on\" id=\"view-voice\">\n        <div class=\"grid g2\">\n          <div class=\"card\">\n            <h3>语音引擎 <span class=\"pill ok\">已加载</span></h3>\n            <div class=\"kv\">\n              <div class=\"k\">状态</div><div>模型随 DSH 启动，无需另开窗口</div>\n              <div class=\"k\">占用</div><div>1.8 GB 内存 · 首次合成 3.2 秒</div>\n              <div class=\"k\">模型</div><div class=\"mono\">lanyuxi_v4.pth ＋ lanyuxi_v4.ckpt</div>\n              <div class=\"k\">参考音频</div><div class=\"mono\">reference_aow_10s.wav（傲娇嘴硬）</div>\n            </div>\n            <div style=\"display:flex;gap:10px;margin-top:14px\">\n              <button class=\"btn primary\" onclick=\"tryVoice(this)\">试听一句</button>\n              <button class=\"btn\" onclick=\"toast('已卸载模型，释放 1.8 GB；下次发语音会重新加载')\">暂时卸载</button>\n            </div>\n            <div class=\"small\" id=\"tv-hint\" style=\"margin-top:10px\">试听内容：「哼，我早就想学了。」</div>\n          </div>\n          <div class=\"card\">\n            <h3>声音设置</h3>\n            <div class=\"row\"><div><div class=\"lbl\">情绪档位</div><div class=\"hint\">两段参考音频切换语气</div></div>\n              <div class=\"radio\"><i class=\"on\" onclick=\"pick(this)\">傲娇嘴硬</i><i onclick=\"pick(this)\">正经温柔</i></div></div>\n            <div class=\"row\"><div><div class=\"lbl\">短句缓存</div><div class=\"hint\">「哼」「主人」「晚安」预先做好，零延迟</div></div><div class=\"sw on\" onclick=\"tg(this)\"></div></div>\n            <div class=\"row\"><div><div class=\"lbl\">超长句自动改文字</div><div class=\"hint\">超过 30 字改发文字，别让她念半天</div></div><div class=\"sw on\" onclick=\"tg(this)\"></div></div>\n            <div class=\"row\"><div><div class=\"lbl\">群里默认发语音</div><div class=\"hint\">建议关闭：群里语音容易招人烦</div></div><div class=\"sw\" onclick=\"tg(this)\"></div></div>\n          </div>\n        </div>\n      </section>\n\n      "}
;

    /* 第八页：成长档案 —— 只读 GET /lanyuxi/growth 的时间线 + 人格档案 */
    VIEWS.growth = `
      <section class="view on" id="view-growth">
        <div class="card">
          <h3>成长时间线 <span class="small">最近的记在最上面</span></h3>
          <div id="lyx-growth-counts" class="small" style="margin-bottom:8px"></div>
          <div id="lyx-growth-timeline"><div class="small">正在读取…</div></div>
        </div>
        <div class="card">
          <h3>人格档案 <span class="small">她变成什么样了</span></h3>
          <div id="lyx-growth-traits"><div class="small">正在读取…</div></div>
          <div id="lyx-growth-history" style="margin-top:12px"></div>
          <div id="lyx-growth-card" style="margin-top:12px"></div>
        </div>
      </section>
`;

    /* 原型是宽屏设计，设置面板只有 ~576px：强制单列 + 禁止横向溢出 */
    const OVERRIDES = `
.lyx-scope.scan-open .lyx-rail{visibility:hidden !important}
.lyx-scope .mask{z-index:9999 !important}
.lyx-scope{width:100%;max-width:100%;min-width:0;overflow-x:hidden;box-sizing:border-box;background:transparent !important}
.lyx-scope .content{padding:0 2px}
.lyx-scope .g2,.lyx-scope .g3,.lyx-scope .grid,.lyx-scope .cols{grid-template-columns:1fr !important}
.lyx-scope{--card2:rgba(255,255,255,.055);--card:rgba(255,255,255,.02)}
.lyx-scope .card{min-width:0;background:linear-gradient(135deg,rgba(91,140,255,.16),rgba(160,107,255,.10) 62%,rgba(91,140,255,.04)) !important;border-color:rgba(91,140,255,.24) !important}
.lyx-scope .verify,.lyx-scope .napcat,.lyx-scope .mono,.lyx-scope .mono2,.lyx-scope .acc{background:rgba(255,255,255,.06) !important;border-color:rgba(91,140,255,.18) !important}
.lyx-scope .card .card{background:rgba(255,255,255,.03) !important}
.lyx-scope .btn[style*="width:100%"]{width:auto !important;display:block;margin:8px 0 0 auto !important;padding:5px 12px;font-size:12px;border-radius:8px}
.lyx-scope .btn[onclick*="openScan"]{background:linear-gradient(140deg,#3f6fe0,#5b8cff) !important;border-color:transparent !important;color:#fff !important;font-weight:600}
.lyx-scope .btn:disabled{opacity:.55;cursor:progress}
.lyx-scope .lyx-roll{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px;padding:8px 12px;border:1px solid rgba(91,140,255,.22);border-radius:10px;background:linear-gradient(135deg,rgba(91,140,255,.12),rgba(160,107,255,.07));font-size:12.5px;color:#a9b8cc}
.lyx-scope .lyx-roll select{background:#141b26;color:#dfe7ff;border:1px solid rgba(91,140,255,.35);border-radius:8px;padding:3px 8px;font-size:12.5px;cursor:pointer}
.lyx-scope .btn[data-bound="1"]{background:linear-gradient(140deg,#e5484d,#c62b30) !important}
.lyx-scope .qrbox{padding:8px}
.lyx-scope .qrbox img{display:block;border-radius:8px}
.lyx-scope .mexp{margin:12px 0 2px;font-size:12px;color:#9fb2cc}
.lyx-scope .mexp .top{display:flex;justify-content:space-between;margin-bottom:6px;font-weight:600}
.lyx-scope .mexp .bar{height:6px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
.lyx-scope .mexp .bar i{display:block;height:100%;background:linear-gradient(90deg,#3f6fe0,#5b8cff);transition:width .3s linear}
.lyx-scope .mono2,.lyx-scope .row,.lyx-scope .lrow{min-width:0;word-break:break-all}
.lyx-scope .plat{flex-wrap:wrap}
.lyx-scope .navbtn{font-size:13px;padding:7px 11px}
.lyx-scope.lyx-layout{display:block}
.lyx-scope .lyx-rail{display:flex;flex-wrap:wrap;gap:4px;align-items:center;background:linear-gradient(135deg,rgba(30,45,80,.97),rgba(38,42,80,.97) 62%,rgba(28,40,70,.97));border:1px solid rgba(91,140,255,.26);border-radius:14px;padding:8px 10px;margin-bottom:14px;position:sticky;top:-1px;z-index:30;box-shadow:0 8px 18px rgba(0,0,0,.35)}
.lyx-scope .lyx-rail #nav{display:flex;flex-direction:row;flex-wrap:wrap;gap:4px}
.lyx-scope .lyx-rail .navbtn{width:auto;text-align:left;padding:6px 10px;font-size:12.5px;display:flex;align-items:center;gap:6px}
.lyx-scope .lyx-rail .ic{display:inline-flex;width:16px;height:16px;flex:0 0 auto}
.lyx-scope .lyx-rail .ic svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.lyx-scope .lyx-main{min-width:0}
@keyframes lyxspin{to{transform:rotate(360deg)}}
.lyx-scope .lyx-spin{display:inline-block;width:12px;height:12px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:lyxspin .8s linear infinite;vertical-align:-2px;margin-right:6px}
.lyx-scope .lyx-spin.dark{border-color:rgba(91,140,255,.35);border-top-color:#5b8cff}
.lyx-scope .legend{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 12px;max-width:560px;margin:0 auto}
.lyx-scope .legend .lg{flex:0 1 46%;min-width:0;white-space:normal;line-height:1.4;font-size:12px;justify-content:flex-start}
.lyx-scope .lyx-rail .navbtn.on{border-color:rgba(91,140,255,.45)}
.lyx-scope .lyx-main .card{padding:13px 14px}
.lyx-scope .lyx-main .sub,.lyx-scope .lyx-main .meta{min-width:0;white-space:normal;word-break:break-word}
.lyx-scope .lyx-main .napcat .nhint{display:none}
.lyx-scope .lyx-main .napcat .mono2{white-space:nowrap}
`;

    const TABS = [
      ['overview', '总览驾驶舱'],
      ['platforms', '平台接入'],
      ['persona', '人格与说话'],
      ['assets', '素材与日记'],
      ['voice', '语音引擎'],
      ['growth', '成长档案'],
      ['guard', '权限与刹车'],
      ['pet', '桌宠'],
    ];

    function ensureToast() {
      let el = document.getElementById('lyx-toast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'lyx-toast';
        el.className = 'toast';
        (document.querySelector('.lyx-scope') || document.body).appendChild(el);
      }
      return el;
    }
    let toastTimer;
    function lyxToast(message) {
      const el = ensureToast();
      el.textContent = message;
      el.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2400);
    }

    function LanyuxiSettings() {
      const [tab, setTab] = React.useState('overview');
      const [scan, setScan] = React.useState(null);
      // B 站扫码登录用独立弹框（和 QQ 那个一致的形态：说明 + 二维码 + 倒计时 + 刷新/关闭）
      const [biliScan, setBiliScan] = React.useState(null);
      const [roll, setRoll] = React.useState({ percent: 50, backupHours: 24, backupEnabled: true, used: 0, limit: 0, segment: 0, echoSystemPrompt: false });
      React.useEffect(function () {
        let dead = false;
        function load() {
          fetch('/lanyuxi/settings', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
            if (!d || dead) return;
            setRoll({ percent: d.rolloverPercent, backupHours: d.backupHours || 24, backupEnabled: d.backupEnabled !== false, used: d.usedChars || 0, limit: d.limitChars || 0, segment: d.segment || 0, echoSystemPrompt: d.echoSystemPrompt === true });
          }).catch(function () {});
        }
        load();
        const timer = setInterval(load, 15000);
        return function () { dead = true; clearInterval(timer); };
      }, []);
      const boundRef = React.useRef(false);
      const [tick, setTick] = React.useState(Date.now());
      React.useEffect(function () {
        // 哪个弹框开着就让秒针走：之前只盯 QQ 的 scan，导致 B 站弹框的倒计时和进度条不动
        const qqOpen = Boolean(scan && !scan.done);
        const biliOpen = Boolean(biliScan && !biliScan.done);
        if (!qqOpen && !biliOpen) return;
        const timer = setInterval(function () { setTick(Date.now()); }, 1000);
        return function () { clearInterval(timer); };
      }, [scan, biliScan]);

      // 弹窗的"自动关闭"单独兜一层：不依赖 alert 里那条轮询，也不依赖 .scan-open 这个 class
      // （那个 class 是手动加的，React 一重渲染就可能被覆盖掉，导致关了不关的假象）
      React.useEffect(function () {
        if (!scan || scan.done) return;
        let stopped = false;
        const t = setInterval(function () {
          if (stopped) return;
          fetch('/lanyuxi/status', { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (s) {
              if (stopped || !s) return;
              if (!s.connected && s.reconnecting) {
                setScan(function (prev) {
                  if (!prev || prev.done) return prev;
                  if (prev.status === 'NapCat 已登录，正在建立连接…') return prev;
                  return { open: true, done: false, qr: null, confirmed: true, expiresAt: prev.expiresAt, status: 'NapCat 已登录，正在建立连接…' };
                });
                return;
              }
              if (!s.connected) return;
              stopped = true;
              clearInterval(t);
              setScan({ open: true, done: true, qr: null, status: '登录成功 · 已连接 ' + (s.selfId || '') });
              lyxToast('已登录 · QQ ' + (s.selfId || ''));
              setTimeout(function () { window.dispatchEvent(new CustomEvent('lyx-scan-close')); }, 1200);
            })
            .catch(function () {});
        }, 1500);
        return function () { stopped = true; clearInterval(t); };
      }, [scan && scan.done, scan && scan.open]);

      React.useEffect(function () {
        const style = document.createElement('style');
        style.setAttribute('data-lanyuxi', '');
        style.textContent = '.lyx-scope{' + CSS + '}' + OVERRIDES +
          // 这两条必须放在全局层：@keyframes 写在 .lyx-scope{…} 里是无效的（CSS 嵌套规则）
          '.lyx-spin{width:34px;height:34px;border:3px solid rgba(91,140,255,.35);border-top-color:#5b8cff;border-radius:50%;animation:lyxspin .9s linear infinite}' +
          '@keyframes lyxspin{to{transform:rotate(360deg)}}' +
          '.lyx-scope .qrbox.loading{background:#0b0e14;border:1px solid rgba(91,140,255,.25)}' +
          '.lyx-scope .qrbox.clickable{cursor:pointer}';
        document.head.appendChild(style);

        /* 原型里的按钮都靠全局函数，这里补上（没接上的就明说） */
        window.toast = window.toast || lyxToast;
        window.openNapcat = function () {
          fetch('/lanyuxi/webui', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
            window.open((d && d.url) || 'http://127.0.0.1:6100/webui', '_blank', 'noopener');
            if (d && d.token) lyxToast('已用 token 直接登录 NapCat 面板');
          }).catch(function () { window.open('http://127.0.0.1:6100/webui', '_blank', 'noopener'); });
        };
        window.runTest = window.runTest || function () { lyxToast('收发测试还没接上（M2 做）'); };
        window.openScan = function (which) {
          if (which && which !== 'qq') { lyxToast('这个平台还没接（M5 / M6）'); return; }
          if (boundRef && boundRef.current) {
            const buttons = document.querySelectorAll('.lyx-scope button[data-bound="1"]');
            for (let i = 0; i < buttons.length; i++) { buttons[i].disabled = true; buttons[i].textContent = '正在退出…'; }
            fetch('/lanyuxi/stop', { method: 'POST' }).then(function (r) {
              if (!r.ok) throw new Error('http ' + r.status);
            }).catch(function () {
              lyxToast('退出绑定失败：面板接口不可用');
            }).then(function () {
              let tries = 0;
              const timer = setInterval(function () {
                tries += 1;
                fetch('/lanyuxi/status', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
                  const still = Boolean(s && s.connected);
                  if (!still || tries >= 20) {
                    clearInterval(timer);
                    boundRef.current = still;
                    for (let i = 0; i < buttons.length; i++) buttons[i].disabled = false;
                    window.dispatchEvent(new CustomEvent('lyx-refresh'));
                    lyxToast(still ? 'NapCat 还没关掉，请再试一次或手动关闭' : '已退出绑定');
                  }
                }).catch(function () {});
              }, 1000);
            });
            return;
          }
          window.dispatchEvent(new CustomEvent('lyx-scan'));
        };
        window.tryVoice = window.tryVoice || function () { lyxToast('语音还没接（M4 做）'); };
        window.closeScan = window.closeScan || function () {};
        window.openDiary = window.openDiary || function () { lyxToast('日记还没接（M3 做）'); };

        return function () {
          if (style.parentNode) style.parentNode.removeChild(style);
          const t = document.getElementById('lyx-toast');
          if (t && t.parentNode) t.parentNode.removeChild(t);
        };
      }, []);

      React.useEffect(function () {
        let stopped = false; let t1 = null; let t2 = null;
        function open() {
          setBiliScan({ open: true, key: '', url: '', status: '正在向 B 站要一张登录二维码…', expiresAt: Date.now() + 180000, done: false });
          fetch('/lanyuxi/bili/qr', { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (d) {
              if (stopped) return;
              if (!d || d.ok !== true || !d.key) throw new Error((d && d.error) || '拿不到二维码');
              setBiliScan(function (prev) { return { ...(prev || {}), open: true, key: d.key, url: String(d.url || ''), status: '用手机扫码登录', expiresAt: Date.now() + 180000, done: false }; });
              t1 = setTimeout(poll, 2500);
            })
            .catch(function (e) {
              if (stopped) return;
              const why = (e && e.message) ? e.message : '接口不可用';
              setBiliScan(function (prev) { return { ...(prev || {}), open: true, status: '拿不到二维码：' + why, done: true }; });
            });
        }
        function poll() {
          if (stopped) return;
          fetch('/lanyuxi/bili/qr/poll', { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (d) {
              if (stopped) return;
              const s = String((d && d.status) || '');
              if (s === 'ok') {
                const nm = (d.profile && d.profile.name) || '已登录';
                setBiliScan(function (prev) { return { ...(prev || {}), open: true, done: true, status: '登录成功：' + nm }; });
                lyxToast('B 站登录成功：' + nm);
                setTimeout(function () { window.dispatchEvent(new CustomEvent('lyx-refresh')); }, 300);
                t2 = setTimeout(function () { setBiliScan(null); }, 1200);
                return;
              }
              if (s === 'expired' || s === 'error') {
                setBiliScan(function (prev) { return { ...(prev || {}), open: true, done: true, status: s === 'expired' ? '二维码过期了，点「换一张」' : ('B 站那边报错：' + (d.message || '')) }; });
                return;
              }
              t1 = setTimeout(poll, 2500);
            })
            .catch(function () { if (!stopped) t1 = setTimeout(poll, 3000); });
        }
        window.addEventListener('lyx-bili-scan', open);
        return function () { stopped = true; if (t1) clearTimeout(t1); if (t2) clearTimeout(t2); window.removeEventListener('lyx-bili-scan', open); };
      }, []);

      React.useEffect(function () {
        let timer; let stopped = false; let lastUrl; let lastRestart = 0;
        function poll() {
          fetch('/lanyuxi/status', { cache: 'no-store' }).then(function (r) {
            if (!r.ok) throw new Error('http ' + r.status);
            return r.json();
          }).then(function (s) {
            if (stopped || !s) return;
            if (s.connected) {
              clearInterval(timer); timer = null;
              window.dispatchEvent(new CustomEvent('lyx-refresh'));
              setScan({ open: true, done: true, qr: null, status: '登录成功 · 已连接 ' + (s.selfId || '') });
              setTimeout(function () { window.dispatchEvent(new CustomEvent('lyx-scan-close')); }, 1200);
            }
          }).catch(function () {
            if (stopped) return;
            setScan(function (prev) {
              if (!prev || prev.done) return prev;
              return { open: true, done: false, qr: prev.qr, expiresAt: prev.expiresAt || (Date.now() + 300000), status: '面板接口没响应 · 需要重启一次 DSH' };
            });
          });
          fetch('/lanyuxi/qr?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
            const wsDown = r.headers.get('x-ws-up') === '0';
            const mtime = Number(r.headers.get('x-qr-mtime') || 0);
            const qrAge = mtime ? Date.now() - mtime : 0;
            if (r.ok) return r.blob().then(function (b) { return { ok: true, blob: b, wsDown, qrAge }; });
            return r.json().catch(function () { return {}; }).then(function (j) { return { ok: false, error: (j && j.error) || '', wsDown }; });
          }).then(function (res) {
            if (!res || stopped) return;
            // 注意：不能因为"WS 没监听"就不给码 —— 登录成功之前 WS 永远是关的，
            // 那样会把 NapCat 正在展示的有效二维码也一起屏蔽掉（上一版就是这么错的）。
            // 判据只看两件事：后端有没有给到图（新鲜度由后端按 5 分钟判）。
            if (!res.ok) {
              setScan(function (prev) {
                if (!prev || prev.done) return prev;
                return { open: true, done: false, qr: null, confirmed: prev.confirmed, expiresAt: prev.expiresAt, status: (res.error || '拿不到二维码') + ' · 正在重启 NapCat…' };
              });
              if (!lastRestart || Date.now() - lastRestart > 8000) {
                lastRestart = Date.now();
                fetch('/lanyuxi/start', { method: 'POST' }).catch(function () {});
              }
              return;
            }
            const url = URL.createObjectURL(res.blob);
            const old = lastUrl; lastUrl = url;
            setScan(function (prev) {
              if (prev && (prev.done || prev.confirmed)) return prev;   // 已点"手机上确认"后不要再把码显示出来
              if (prev && prev.confirmed) return prev;   // 已判定"扫过了"：别再让二维码冒出来诱导重扫
              // 二维码文件 70 秒没再刷新 → 多半已经被扫过（NapCat 大约每分钟换一次码），
              // 这时自动进入"等待登录"态，避免用户对着过期码反复扫。
              if (prev && res.qrAge > 70000) {
                return { open: true, done: false, qr: null, confirmed: true, expiresAt: prev.expiresAt, status: '二维码已 70 秒没刷新，多半已经扫过了 —— 正在等 NapCat 登录，请不要重复扫码' };
              }
              const stillValid = prev && prev.expiresAt && prev.expiresAt - Date.now() > 5000;
              return { open: true, done: false, qr: url, expiresAt: stillValid ? prev.expiresAt : Date.now() + 300000, status: '用手机 QQ 扫一下' };
            });
            if (old) URL.revokeObjectURL(old);
          }).catch(function () {});
        }
        function onScan() {
          const scope = document.querySelector('.lyx-scope');
          if (scope) scope.classList.add('scan-open');
          if (boundRef && boundRef.current) { setScan({ open: true, done: true, qr: null, status: '已经登录了 · ' + '' }); window.dispatchEvent(new CustomEvent('lyx-refresh')); return; }
          setScan({ open: true, done: false, qr: null, expiresAt: Date.now() + 300000, status: '正在启动 NapCat…' });
          fetch('/lanyuxi/start', { method: 'POST' }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
              // 后端现在会真检查启动结果：失败就把原因（退出码 / 端口没起来 / QQ 已登录）照实带回来
              if (!r.ok || !d || d.ok === false) throw new Error((d && d.error) || ('接口返回 ' + r.status));
              return d;
            });
          }).then(function (d) {
            const already = Boolean(d && d.already)
            setScan(function (prev) {
              if (!prev || prev.done) return prev;
              return { open: true, done: false, qr: prev.qr, expiresAt: prev.expiresAt, status: already ? 'NapCat 已在运行 · 正在取二维码…' : 'NapCat 已启动 · 正在取二维码…' };
            });
            lyxToast(already ? 'NapCat 已在运行' : 'NapCat 已启动，正在取二维码');
          }).catch(function (e) {
            const why = e && e.message ? e.message : '面板接口不可用'
            setScan({ open: true, done: false, qr: null, status: '启动 NapCat 失败：' + why });
            lyxToast('启动 NapCat 失败：' + why);
          });
          clearInterval(timer);
          timer = setInterval(poll, 1500);
          setTimeout(poll, 900);
        }
        function onClose() {
          const scope = document.querySelector('.lyx-scope');
          if (scope) scope.classList.remove('scan-open');
          setScan(null); clearInterval(timer); timer = null;
          if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
        }
        function onRefresh() {
          setScan(function (prev) {
            if (!prev || prev.done) return prev;
            return { open: true, done: false, qr: null, expiresAt: Date.now() + 300000, status: '正在重新获取二维码…' };
          });
          if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
          poll();
          fetch('/lanyuxi/start', { method: 'POST' }).catch(function () {});
        }
        window.addEventListener('lyx-scan', onScan);
        window.addEventListener('lyx-scan-close', onClose);
        window.addEventListener('lyx-scan-refresh', onRefresh);
        return function () {
          stopped = true; clearInterval(timer);
          window.removeEventListener('lyx-scan', onScan);
          window.removeEventListener('lyx-scan-close', onClose);
          window.removeEventListener('lyx-scan-refresh', onRefresh);
          if (lastUrl) URL.revokeObjectURL(lastUrl);
        };
      }, []);

      React.useEffect(function () {
        let dead = false;
        function sync() {
        fetch('/lanyuxi/status', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
          if (dead) return;
          boundRef.current = Boolean(s && s.connected);
          // 不管哪条链先发现登录成功，弹窗都自己关掉
          if (s && s.connected && document.querySelector('.lyx-scope.scan-open')) {
            window.dispatchEvent(new CustomEvent('lyx-scan-close'));
            lyxToast('已登录 · QQ ' + (s.selfId || ''));
          }
          const nodes = document.querySelectorAll('.lyx-scope button[onclick*="openScan"]');
          for (let i = 0; i < nodes.length; i++) {
            const isQq = (nodes[i].getAttribute('onclick') || '').indexOf("'qq'") >= 0;
            const bound = Boolean(s && s.connected && isQq);
            nodes[i].textContent = bound ? '退出绑定' : '扫码绑定';
            if (bound) nodes[i].setAttribute('data-bound', '1');
            else nodes[i].removeAttribute('data-bound');
          }
          function paint(id, cls, text) {
            const el = document.querySelector('.lyx-scope #' + id);
            if (!el) return;
            el.className = cls;
            el.textContent = text;
          }
          if (s && s.connected && s.verified) {
            paint('st-qq', 'pill ok', '未接入');
            paint('ov-qq', 'pill ok', '未接入');
          } else if (s && s.connected) {
            paint('st-qq', 'pill warn', '待测试');
            paint('ov-qq', 'pill warn', '待测试');
          } else {
            paint('st-qq', 'pill off', '未绑定');
            paint('ov-qq', 'pill off', '未绑定');
          }
          // QQ 卡片按真实状态填：没有示例账号，连不上就明说
          const qqNm = document.querySelector('.lyx-scope #qq-nm');
          const qqAcc = document.querySelector('.lyx-scope #qq-acc');
          const qqSub = document.querySelector('.lyx-scope #qq-sub');
          if (qqNm && qqAcc && qqSub) {
            if (s && s.connected) {
              qqNm.textContent = s.selfId || '已连接';
              qqAcc.textContent = s.selfId || '—';
              const groupCount = Array.isArray(s.allowGroups) ? s.allowGroups.length : 0;
              qqSub.textContent = groupCount + ' 个白名单群 · 今日发言 ' + (s.todaySent || 0) + ' 条';
            } else {
              qqNm.textContent = '还没绑定';
              qqAcc.textContent = '—';
              qqSub.textContent = '先在手机上扫码登录一次';
            }
          }
          const vs = document.querySelector('.lyx-scope #vs-qq');
          if (vs) vs.textContent = s && s.connected && s.verified ? ('收发正常 · QQ ' + (s.selfId || '')) : '凭据已保存，但还没验证过能不能收发';
          const vt = document.querySelector('.lyx-scope #vt-qq');
          if (vt && vt.dataset.wired !== '1') {
            vt.dataset.wired = '1';
            vt.onclick = function () {
              vt.disabled = true; vt.textContent = '测试中…';
              fetch('/lanyuxi/test', { method: 'POST' }).then(function (r) {
                return r.json().catch(function () { return { ok: false, detail: 'http ' + r.status }; });
              }).then(function (d) {
                vt.disabled = false; vt.textContent = '测试收发';
                window.dispatchEvent(new CustomEvent('lyx-refresh'));
                lyxToast(d && d.ok ? (d.sent ? ('测试消息已发到你的 QQ · ' + d.selfId) : ('收发正常 · QQ ' + d.selfId)) : ('测试失败：' + ((d && d.detail) || '未知')));
              }).catch(function () {
                vt.disabled = false; vt.textContent = '测试收发';
                lyxToast('测试失败：接口不可用');
              });
            };
          }
          const cards = document.querySelectorAll('.lyx-scope .card');
          for (let i = 0; i < cards.length; i++) {
            const text = cards[i].textContent || '';
            if (text.indexOf('第一次用') >= 0) cards[i].style.display = 'none';
          }
        }).catch(function () {});
        }
        sync();
        const poll = setInterval(sync, 5000);
        window.addEventListener('lyx-refresh', sync);
        return function () { dead = true; clearInterval(poll); window.removeEventListener('lyx-refresh', sync); };
      }, [tab]);

      const bar = h('div', { style: { display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 14 } },
        TABS.map(function (t) {
          return h('button', {
            key: t[0],
            className: 'navbtn' + (t[0] === tab ? ' on' : ''),
            style: { border: '1px solid transparent' },
            onClick: function () { setTab(t[0]); },
          }, t[1]);
        }));

      const notice = null;

      const remain = scan && scan.expiresAt ? Math.max(0, scan.expiresAt - tick) : 0;
      const mmss = String(Math.floor(remain / 60000)).padStart(2, '0') + ':' + String(Math.floor((remain % 60000) / 1000)).padStart(2, '0');
      const pct = Math.max(0, Math.min(100, remain / 3000));
      // 二维码失效：图片还在但倒计时已归零 —— 这时候必须把码遮掉并提示刷新，不能让人去扫一个死码
      const qrExpired = Boolean(scan && !scan.done && scan.qr && remain <= 0);

      const modal = scan ? h('div', { className: 'mask on' },
        h('div', { className: 'modal' },
          h('h2', null, 'QQ 扫码'),
          h('div', { className: 'm-sub' }, '扫这一次就够：登录后账号、WS 端口、token 全部自动写回'),
          h('div', { className: 'qrwrap' },
            h('div', {
              className: 'qrbox clickable' + (scan.qr && !qrExpired ? '' : ' loading'),
              title: '点一下重新获取二维码',
              onClick: function () { window.dispatchEvent(new CustomEvent('lyx-scan-refresh')); },
            },
              scan.confirmed && !scan.done
                ? h('div', { style: { width: 180, height: 180, display: 'grid', placeItems: 'center', gap: 10 } },
                    h('div', { className: 'lyx-spin' }),
                    h('div', { style: { fontSize: 12, color: '#8b98a8', textAlign: 'center', lineHeight: 1.6 } }, '已确认，正在等\nNapCat 登录…'))
                : qrExpired
                ? h('div', { style: { width: 180, height: 180, display: 'grid', placeItems: 'center', gap: 8, background: 'rgba(11,14,20,.72)', borderRadius: 10 } },
                    h('div', { style: { fontSize: 13, fontWeight: 600, color: '#ffb4ae' } }, '二维码已失效'),
                    h('div', { style: { fontSize: 12, color: '#8b98a8' } }, '点这里重新获取'))
                : scan.qr
                  ? h('img', { src: scan.qr, width: 180, height: 180, alt: '二维码' })
                  : h('div', { style: { width: 180, height: 180, display: 'grid', placeItems: 'center', gap: 10 } },
                      h('div', { className: 'lyx-spin' }),
                      h('div', { style: { color: '#8b98a8', fontSize: 12, textAlign: 'center', lineHeight: 1.5 } }, 'NapCat 还没就绪 · 正在等二维码…'))),
            h('div', { style: { marginTop: 8, color: '#8b98a8', fontSize: 12, textAlign: 'center' } },
              '二维码过期或没反应？点二维码重新获取'),
            h('div', { style: { marginTop: 4, color: '#ffb4ae', fontSize: 12, textAlign: 'center', lineHeight: 1.5 } },
              '⚠ 手机上点「确认」后请等 5~10 秒，不要重复扫码 —— 反复扫会被 QQ 判为登录异常')),
          scan.done ? null : h('div', { className: 'mexp' },
            h('div', { className: 'top' }, h('span', null, '当前二维码有效时间'), h('span', null, remain > 0 ? mmss : '已失效 · 点二维码刷新')),
            h('div', { className: 'bar' }, h('i', { style: { width: pct + '%' } }))),
          h('div', { className: 'mstate' + (scan.done ? ' ok' : '') },
            qrExpired ? '二维码已失效 —— 点一下上面的二维码重新获取' : scan.status),
          h('div', { className: 'mact' },
            h('button', { className: 'btn', onClick: function () { window.dispatchEvent(new CustomEvent('lyx-scan-close')); } }, '关闭'),
            h('button', { className: 'btn primary', onClick: function () { window.openNapcat(); } }, '打开 NapCat 面板'),
            scan.done
              ? h('button', { className: 'btn primary', onClick: function () { window.openNapcat(); } }, '打开 NapCat 面板')
              : null))) : null;

      const biliRemain = biliScan && biliScan.expiresAt ? Math.max(0, biliScan.expiresAt - tick) : 0;
      const biliMmss = String(Math.floor(biliRemain / 60000)).padStart(2, '0') + ':' + String(Math.floor((biliRemain % 60000) / 1000)).padStart(2, '0');
      const biliPct = Math.max(0, Math.min(100, biliRemain / 1800));
      const biliModal = biliScan ? h('div', { className: 'mask on' },
        h('div', { className: 'modal' },
          h('h2', null, 'B 站扫码登录'),
          h('div', { className: 'm-sub' }, '拿手机扫这张码就行 —— 扫开就是 B 站官方登录页，确认一次，插件这边自动拿到登录信息'),
          h('div', { className: 'qrwrap' },
            h('div', { className: 'qrbox clickable', title: '点一下换一张', onClick: function () { window.dispatchEvent(new CustomEvent('lyx-bili-scan')); } },
              biliScan.key
                ? h('img', { src: '/lanyuxi/bili/qr.svg?k=' + encodeURIComponent(biliScan.key), width: 180, height: 180, alt: 'B 站登录二维码' })
                : h('div', { style: { width: 180, height: 180, display: 'grid', placeItems: 'center', gap: 10 } },
                    h('div', { className: 'lyx-spin' }),
                    h('div', { style: { color: '#8b98a8', fontSize: 12, textAlign: 'center' } }, '正在生成二维码…'))),
            h('div', { style: { marginTop: 8, color: '#8b98a8', fontSize: 12, textAlign: 'center' } }, '二维码过期或没反应？点二维码换一张')),
          biliScan.done ? null : h('div', { className: 'mexp' },
            h('div', { className: 'top' }, h('span', null, '当前二维码有效时间'), h('span', null, biliRemain > 0 ? biliMmss : '已失效 · 点二维码刷新')),
            h('div', { className: 'bar' }, h('i', { style: { width: biliPct + '%' } }))),
          h('div', { className: 'mstate' + (biliScan.done ? ' ok' : '') }, biliScan.status),
          h('div', { className: 'mact' },
            h('button', { className: 'btn', onClick: function () { setBiliScan(null); } }, '关闭'),
            h('button', { className: 'btn primary', onClick: function () { window.dispatchEvent(new CustomEvent('lyx-bili-scan')); } }, '换一张'))))
        : null;

      React.useEffect(function () {
        const rail = document.querySelector('.lyx-rail');
        if (!rail) return;
        const btns = rail.querySelectorAll('.navbtn');
        for (let i = 0; i < btns.length; i++) {
          const b = btns[i];
          b.classList.toggle('on', b.getAttribute('data-tab') === tab);
          b.onclick = function () { setTab(b.getAttribute('data-tab')); };
        }
      }, [tab]);

      React.useEffect(function () {
        if (tab !== 'platforms') return;
        const root = document.querySelector('.lyx-scope #view-platforms');
        if (!root) return;
        let dead = false;
        const cards = Array.prototype.slice.call(root.querySelectorAll('.card'));
        const biliPill = root.querySelector('#st-bili');
        const biliCard = biliPill ? biliPill.closest('.card') : cards[1];
        if (!biliCard) return;
        // —— B 站扫码登录（M5）：真接 /lanyuxi/bili/qr（顺带把链接发到主人 QQ）与 /lanyuxi/bili/qr/poll ——
        let qrTimer = null;
        let qrStopped = true;
        let qrActive = false;
        const QR_MAX_POLLS = 90;   // 上限 90 次 × 2 秒 = 3 分钟，到点就停
        const QR_POLL_MS = 2000;
        // 卡片里有**两颗**扫码按钮（底部那颗、以及折叠区「① 扫码登录」旁边那颗）。
        // 之前只接第一颗，用户点到底部那颗时走的还是原型 openScan()，所以看起来"B 站扫码没实现"。
        const qrBtns = Array.prototype.slice.call(biliCard.querySelectorAll('button')).filter(function (b) {
          if (b.getAttribute('data-lyx-qr') === 'bili') return true;
          if ((b.textContent || '').indexOf('扫码') >= 0) return true;
          // 全局同步会把文案改成「退出绑定」，那时只能靠 onclick 认出来
          return /openScan/.test(b.getAttribute('onclick') || '');
        });
        qrBtns.forEach(function (b) {
          b.setAttribute('data-lyx-qr', 'bili');
          b.removeAttribute('onclick'); // 掀掉原型里 openScan(...)（它不认平台，一律弹 QQ 的码）
          b.textContent = '扫码绑定';
        });
        const qrBtn = qrBtns[0] || null;
        // —— QQ 卡片：扫码登录同样放最上面（和 B 站一致）；NapCat 面板 + 会话切换收进折叠 ——
        try {
          const qqPill = root.querySelector('#st-qq');
          const qqCard = qqPill ? qqPill.closest('.card') : null;
          if (qqCard) {
            let qqRow = qqCard.querySelector('#lyx-qq-login');
            if (!qqRow) {
              qqRow = document.createElement('div');
              qqRow.id = 'lyx-qq-login';
              qqRow.className = 'lyx-roll';
              qqRow.style.cssText = 'margin:10px 0 0;align-items:center';
              const l = document.createElement('span');
              l.className = 'lbl';
              l.style.cssText = 'margin-right:auto';
              l.textContent = '扫码登录';
              qqRow.appendChild(l);
              const vr = qqCard.querySelector('.verify');
              if (vr && vr.parentNode) vr.parentNode.insertBefore(qqRow, vr);
              else qqCard.appendChild(qqRow);
            }
            const qqScanBtns = Array.prototype.slice.call(qqCard.querySelectorAll('button')).filter(function (b) {
              return !qqRow.contains(b) && (b.textContent || '').indexOf('扫码') >= 0;
            });
            if (qqScanBtns.length) {
              qqRow.appendChild(qqScanBtns[0]);
              qqScanBtns[0].textContent = '扫码绑定';
              qqScanBtns[0].className = 'btn primary';
            }
            qqScanBtns.slice(1).forEach(function (b) { b.style.display = 'none'; });
            const det = qqCard.querySelector('details');
            const inner = det ? (det.querySelector('.inner') || det) : null;
            if (inner) {
              ['#napcat-qq', '#seg-roll', '#seg-tip'].forEach(function (sel) {
                const el = qqCard.querySelector(sel);
                if (el && !inner.contains(el)) inner.appendChild(el);
              });
            }
            // NapCat 是插件在后台拉起来的，token 在它自己的 webui.json 里，主人看不到——
            // 这里给一条"已经带上 token"的直达链接，省得他去找配置文件。
            if (inner) {
              fetch('/lanyuxi/webui', { cache: 'no-store' })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (d) {
                  if (!d || !d.url || !inner) return;
                  const row = inner.querySelector('#napcat-qq');
                  if (!row) return;
                  // 地址栏直接显示"带 token 的那一条"，打开按钮也用它——不用再额外加一行链接
                  const mono = row.querySelector('.mono2');
                  if (mono) {
                    mono.textContent = String(d.url);
                    mono.title = String(d.url);
                    mono.style.whiteSpace = 'nowrap';
                    mono.style.overflow = 'hidden';
                    mono.style.textOverflow = 'ellipsis';
                  }
                  Array.prototype.slice.call(row.querySelectorAll('button')).forEach(function (b) {
                    if ((b.textContent || '').indexOf('打开') < 0) return;
                    b.onclick = function (ev) {
                      if (ev && ev.preventDefault) ev.preventDefault();
                      window.open(String(d.url), '_blank', 'noopener');
                    };
                  });
                  // token 必须能看见：NapCat 的 WebUI 不认 URL 参数，只认登录框里粘进去的这串
                  if (!inner.querySelector('[data-lyx-token]') && d.token) {
                    const line = document.createElement('div');
                    line.className = 'small';
                    line.setAttribute('data-lyx-token', '1');
                    line.style.cssText = 'margin:6px 0 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap';
                    const label = document.createElement('span');
                    label.textContent = '登录 token：';
                    const code = document.createElement('code');
                    code.className = 'mono2';
                    code.textContent = String(d.token);
                    code.style.cssText = 'user-select:all;padding:2px 6px;border-radius:6px;background:rgba(91,140,255,.12)';
                    const copy = document.createElement('button');
                    copy.className = 'btn ghost';
                    copy.style.cssText = 'padding:3px 9px;font-size:12px';
                    copy.textContent = '复制';
                    copy.onclick = function () {
                      const t = String(d.token);
                      if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(t).then(function () { lyxToast('token 已复制'); }, function () { lyxToast('复制失败，手动选中复制'); });
                      } else {
                        lyxToast('浏览器不给剪贴板权限，手动选中复制：' + t);
                      }
                    };
                    line.appendChild(label);
                    line.appendChild(code);
                    line.appendChild(copy);
                    const row2 = inner.querySelector('#napcat-qq');
                    if (row2 && row2.parentNode) row2.parentNode.insertBefore(line, row2.nextSibling);
                    else inner.appendChild(line);
                  }
                  const oldLine = inner.querySelector('[data-lyx-wui]');
                  if (oldLine && oldLine.parentNode) oldLine.parentNode.removeChild(oldLine);
                })
                .catch(function () {});
            }
            // 会话切换那一行挤成两行了：强制不换行，并让下拉自己收缩
            const segRow = qqCard.querySelector('#seg-roll');
            if (segRow) {
              segRow.style.flexWrap = 'nowrap';
              segRow.style.alignItems = 'center';
              const segNow = segRow.querySelector('#seg-now');
              if (segNow) segNow.style.display = 'none';   // 下拉里本来就写着当前是哪一段，不必重复
              const segPick = segRow.querySelector('#seg-pick');
              if (segPick) { segPick.style.flex = '1 1 auto'; segPick.style.minWidth = '0'; }
              const segGo = segRow.querySelector('#seg-go');
              if (segGo) segGo.style.flex = '0 0 auto';
            }
          }
        } catch (qqError) {}
        // 扫码登录要排在「测试收发」前面（先扫码再测试），凭据仍留在最下面的折叠里
        let loginRow = biliCard.querySelector('#lyx-bili-login');
        if (!loginRow) {
          loginRow = document.createElement('div');
          loginRow.id = 'lyx-bili-login';
          loginRow.className = 'lyx-roll';
          loginRow.style.cssText = 'margin:10px 0 0;align-items:center';
          const lbl = document.createElement('span');
          lbl.className = 'lbl';
          lbl.style.cssText = 'margin-right:auto';
          lbl.textContent = '扫码登录';
          loginRow.appendChild(lbl);
          const verifyRow = biliCard.querySelector('.verify');
          if (verifyRow && verifyRow.parentNode) verifyRow.parentNode.insertBefore(loginRow, verifyRow);
          else biliCard.appendChild(loginRow);
        }
        if (qrBtn) loginRow.appendChild(qrBtn);
        // 卡片里多余的旧扫码按钮（原来指向 QQ 扫码弹框）直接移除：B 站登录只走自己的弹框
        qrBtns.slice(1).forEach(function (b) {
          b.removeAttribute('onclick');
          if (b.parentNode) b.parentNode.removeChild(b);
        });
        let biliLogged = false;
        function setLoginUi(logged) {
          biliLogged = Boolean(logged);
          if (!qrBtn) return;
          qrBtn.disabled = false;
          qrBtn.textContent = biliLogged ? '退出登录' : '扫码绑定';
          qrBtn.className = biliLogged ? 'btn exit' : 'btn primary';
        }
        // 微信卡片还没做（M6）：把它的扫码按钮明确禁用，别让人点了以为有反应
        try {
          const wxPill = root.querySelector('#st-wx');
          const wxCard = wxPill ? wxPill.closest('.card') : null;
          if (wxCard) {
            Array.prototype.slice.call(wxCard.querySelectorAll('button')).forEach(function (b) {
              if ((b.textContent || '').indexOf('扫码') < 0) return;
              b.removeAttribute('onclick');
              b.textContent = '微信还没接（M6）';
              b.disabled = true;
            });
          }
        } catch (wxError) {}
        const qrLine = biliCard.querySelector('[data-lyx-qr-status]') || document.createElement('div');
        if (!qrLine.parentNode) {
          qrLine.className = 'small';
          qrLine.setAttribute('data-lyx-qr-status', 'bili');
          qrLine.style.cssText = 'margin-top:8px;word-break:break-all;display:none';
          const platRow = biliCard.querySelector('.plat');
          if (platRow && platRow.parentNode) platRow.parentNode.insertBefore(qrLine, platRow.nextSibling);
          else biliCard.appendChild(qrLine);
        }
        function qrSay() {
          while (qrLine.firstChild) qrLine.removeChild(qrLine.firstChild);
          if (!arguments.length) { qrLine.style.display = 'none'; return; }
          for (let i = 0; i < arguments.length; i++) {
            const a = arguments[i];
            qrLine.appendChild(typeof a === 'string' ? document.createTextNode(a) : a);
          }
          qrLine.style.display = '';
        }
        function qrStop() {
          qrStopped = true;
          qrActive = false;
          if (qrTimer) { clearTimeout(qrTimer); qrTimer = null; }
        }
        function qrIdle() {
          if (qrBtn) { qrBtn.disabled = false; }
          setLoginUi(typeof biliLogged === 'boolean' ? biliLogged : false);
        }
        function qrBusy(text) {
          if (qrBtn) { qrBtn.disabled = true; qrBtn.textContent = text; }
        }
        function qrEnd(text) {
          qrStop();
          qrIdle();
          if (text) qrSay(text);
        }
        function qrPoll(n) {
          if (qrStopped || dead || !qrBtn) return;
          if (!document.body.contains(qrBtn)) { qrStop(); return; }   // 切页签/卸载后按钮不在页面里了就停
          if (n >= QR_MAX_POLLS) { qrEnd('二维码失效了，再点一次扫码绑定'); return; }
          qrTimer = setTimeout(function () {
            qrTimer = null;
            if (qrStopped || dead || !qrBtn) return;
            if (!document.body.contains(qrBtn)) { qrStop(); return; }
            fetch('/lanyuxi/bili/qr/poll', { cache: 'no-store' })
              .then(function (r) { return r.json().catch(function () { return { ok: false, status: 'error', message: '接口返回 ' + r.status }; }); })
              .then(function (d) {
                if (qrStopped || dead) return;
                if (!d || d.ok === false) throw new Error((d && (d.error || d.message)) || '轮询失败');
                const s = String(d.status || '');
                if (s === 'ok') {
                  const nm = (d.profile && d.profile.name) || '已登录';
                  qrEnd('登录成功：' + nm);
                  setLoginUi(true);
                  lyxToast('B 站登录成功：' + nm);
                  fetch('/lanyuxi/bili', { cache: 'no-store' })
                    .then(function (r) { return r.json(); })
                    .then(function (x) { paint(x); })
                    .catch(function () {});
                  return;
                }
                if (s === 'expired') { qrEnd('二维码失效了，再点一次扫码绑定'); return; }
                if (s === 'error') throw new Error(d.message || 'B 站那边报错');
                if (s === 'scanned') qrSay('已扫到，等你在手机上确认…');
                else if (s === 'waiting') qrSay('还没扫…');
                else qrSay('状态：' + (s || '未知') + '（继续等）');
                qrPoll(n + 1);
              })
              .catch(function (e) {
                if (qrStopped || dead) return;
                const why = (e && e.message) ? e.message : '接口不可用';
                qrEnd('扫码没跑通：' + why);
                lyxToast('扫码没跑通：' + why);
              });
          }, QR_POLL_MS);
        }
        if (qrBtn) {
          const startQr = function () {
            if (qrActive) return;
            if (biliLogged) {
              qrActive = true;
              qrBusy('正在退出…');
              fetch('/lanyuxi/bili', { method: 'DELETE' })
                .then(function (r) { return r.json(); })
                .then(function () {
                  lyxToast('已退出 B 站登录');
                  qrSay('已经退出登录了，想再登就点「扫码绑定」。');
                  setLoginUi(false);
                })
                .catch(function () { lyxToast('退出没成功，再试一次'); })
                .then(function () {
                  qrActive = false;
                  if (qrBtn) { qrBtn.disabled = false; }
                  setLoginUi(biliLogged);
                });
              return;
            }
            qrActive = true;
            qrStopped = false;
            qrBusy('生成中…');
            qrSay('正在向 B 站要一张登录二维码…');
            fetch('/lanyuxi/bili/qr', { cache: 'no-store' })
              .then(function (r) { return r.json().catch(function () { return { ok: false, error: '接口返回 ' + r.status }; }); })
              .then(function (d) {
                if (dead) { qrEnd(); return; }
                if (!d || d.ok !== true || !d.url) throw new Error((d && d.error) || '没拿到二维码');
                qrBusy('等待扫码…');
                // 直接把 url 渲染成二维码：手机扫它 = 打开那个登录链接（和 QQ 扫码一个体验）
                const qrImg = document.createElement('img');
                qrImg.src = '/lanyuxi/bili/qr.svg?k=' + encodeURIComponent(String(d.key || Date.now()));
                qrImg.width = 180;
                qrImg.height = 180;
                qrImg.alt = 'B 站登录二维码';
                qrImg.style.cssText = 'display:block;margin:8px 0;border-radius:8px;background:#fff';
                const fallback = document.createElement('a');
                fallback.href = String(d.url);
                fallback.target = '_blank';
                fallback.rel = 'noopener';
                fallback.textContent = '二维码扫不动？点这里在浏览器打开';
                fallback.style.cssText = 'font-size:12px';
                qrSay('用手机扫码登录（3 分钟内有效）：', qrImg, fallback);
                qrPoll(0);
              })
              .catch(function (e) {
                if (dead) { qrEnd(); return; }
                const why = (e && e.message) ? e.message : '接口不可用';
                qrEnd('二维码没生成出来：' + why);
                lyxToast('扫码没跑通：' + why);
              });
          };
          // B 站登录走弹框（和 QQ 一致的形态）：按钮只负责把弹框叫出来
          qrBtns.forEach(function (b) {
            b.onclick = function () {
              if (biliLogged) { startQr(); return; }   // 已登录时这颗是"退出登录"
              window.dispatchEvent(new CustomEvent('lyx-bili-scan'));
            };
          });
        }
        function paint(d) {
          if (dead || !d) return;
          setLoginUi(d.loggedIn);
          const pill = biliCard.querySelector('#st-bili');
          if (pill) {
            pill.className = 'pill ' + (d.loggedIn ? 'ok' : 'off');
            pill.textContent = d.loggedIn ? '已登录' : '未接入';
          }
          const nm = biliCard.querySelector('.nm');
          const acc = biliCard.querySelector('.nm .acc');
          const sub = biliCard.querySelector('.sub');
          const pav = biliCard.querySelector('.pav');
          if (d.loggedIn && d.profile) {
            if (nm) {
              const first = Array.prototype.slice.call(nm.childNodes).filter(function (n) { return n.nodeType === 3; })[0];
              if (first) first.textContent = d.profile.name + ' ';
            }
            if (acc) acc.textContent = 'UID ' + d.profile.uid;
            if (sub) sub.textContent = 'Lv' + (d.profile.level || 0) + ' · Cookie 登录';
            if (pav && d.profile.avatar) {
              const original = pav.innerHTML;
              const badge = pav.querySelector('.pbadge');
              pav.innerHTML = '';
              const img = document.createElement('img');
              // 走插件代理（同源 + 带 Referer）：直接引 B 站外链会被面板 CSP 或防盗链拦掉，表现就是"头像没获取到"
            img.src = '/lanyuxi/bili/avatar?t=' + Date.now();
              img.referrerPolicy = 'no-referrer';
              img.style.cssText = 'width:100%;height:100%;border-radius:10px;object-fit:cover;display:block';
              img.onerror = function () { pav.innerHTML = original; };
              pav.appendChild(img);
              if (badge) pav.appendChild(badge);
            }
          } else if (sub) {
            sub.textContent = d.hasCookie ? 'Cookie 已保存，但校验没过（可能过期）' : '未接入：粘贴 Cookie 就能用';
          }
          const btns = Array.prototype.slice.call(biliCard.querySelectorAll('button'));
          btns.forEach(function (b) {
            if (b.getAttribute('data-lyx-qr')) return; // 扫码按钮归上面那段管
            if (b.textContent.indexOf('扫码') >= 0 || b.textContent.indexOf('绑定') >= 0) {
              b.textContent = d.loggedIn ? '退出登录' : '粘贴 Cookie 登录';
              b.onclick = function () {
                if (d.loggedIn) {
                  fetch('/lanyuxi/bili', { method: 'DELETE' }).then(function (r) { return r.json(); }).then(function (x) { paint({ loggedIn: false, profile: null }); lyxToast('已退出 B 站'); }).catch(function () {});
                  return;
                }
                const cookie = window.prompt('粘贴 B 站 Cookie（至少包含 SESSDATA=...）');
                if (!cookie) return;
                b.disabled = true;
                b.textContent = '校验中…';
                fetch('/lanyuxi/bili', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cookie: cookie }) })
                  .then(function (r) { return r.json(); })
                  .then(function (x) {
                    b.disabled = false;
                    if (x && x.ok && x.loggedIn) { paint(x); lyxToast('登录成功：' + x.profile.name); }
                    else { paint({ loggedIn: false, profile: null, hasCookie: true }); lyxToast('Cookie 校验没过，看看是不是过期了'); }
                    b.textContent = x && x.ok && x.loggedIn ? '退出登录' : '粘贴 Cookie 登录';
                  })
                  .catch(function () { b.disabled = false; b.textContent = '粘贴 Cookie 登录'; lyxToast('接口不可用'); });
              };
            }
          });
        }
        fetch('/lanyuxi/bili', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          paint(d);
        }).catch(function () {});
        return function () { dead = true; qrStop(); if (qrTimer) clearTimeout(qrTimer); };
      }, [tab]);

      // —— 全局：所有页面里的三张平台卡片都按真实数据刷新 ——
      // 原型把卡片复制到了多个页面，且带假数据（submitmate / 2484026025 / 今日发言 0 条 / 已登录）。
      // 这里统一口径：没接入就只显示「未接入 / 未登录 / —」，接入了才显示对应信息。
      React.useEffect(function () {
        const scope = document.querySelector('.lyx-scope');
        if (!scope) return;
        let dead = false;
        // 按卡片标题认平台：原型复制出来的卡片有的带 id、有的没有，不能只认 id
        function kindOf(card) {
          const t = (card.textContent || '').slice(0, 120);
          if (/B\s*站|bilibili/i.test(t)) return 'bili';
          if (/微信|wechat/i.test(t)) return 'wx';
          if (/QQ/.test(t)) return 'qq';
          return '';
        }
        function paintOne(id, info) {
          const byId = Array.prototype.slice.call(scope.querySelectorAll('#' + id));
          const byKind = Array.prototype.slice.call(scope.querySelectorAll('.card')).filter(function (c) { return kindOf(c) === id.replace('st-', ''); });
          const cards = byId.map(function (p) { return p.closest('.card'); }).concat(byKind);
          cards.filter(Boolean).forEach(function (card) {
            const pill = card.querySelector('.pill');
            if (!pill) return;
            const ok = Boolean(info.ok);
            pill.className = 'pill ' + (ok ? 'ok' : 'off');
            pill.textContent = ok ? (info.pill || '已登录') : '未接入';
            const nm = card.querySelector('.nm');
            const sub = card.querySelector('.sub');
            if (nm) {
              nm.innerHTML = ok
                ? String(info.name || '已登录') + ' <span class="acc">' + String(info.acc || '—') + '</span>'
                : '未登录 <span class="acc">—</span>';
            }
            if (sub) sub.textContent = ok ? String(info.sub || '') : String(info.offText || '还没接入，不显示任何数据');
          });
        }
        function paintCards(qq, bili) {
          paintOne('st-qq', {
            ok: Boolean(qq && qq.connected && qq.verified),
            name: qq && (qq.selfNickname || '已登录'),
            acc: qq && qq.selfId ? qq.selfId : '—',
            sub: '今日发言 ' + ((qq && qq.todaySent) || 0) + ' 条',
            offText: '还没扫码登录，绑不上就不算接入',
          });
          paintOne('st-bili', {
            ok: Boolean(bili && bili.loggedIn && bili.profile),
            name: bili && bili.profile ? bili.profile.name : '已登录',
            acc: bili && bili.profile ? 'UID ' + bili.profile.uid : '—',
            sub: bili && bili.profile ? ('Lv' + (bili.profile.level || 0)) : '',
            offText: '还没扫码，不显示任何资料（不假装有数据）',
          });
          paintOne('st-wx', { ok: false, offText: '未绑定' });
        }
        function run() {
          Promise.all([
            fetch('/lanyuxi/overview', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
            fetch('/lanyuxi/bili', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
          ]).then(function (res) {
          if (dead) return;
          paintCards(res[0], res[1]);
          try {
            const n = Array.prototype.slice.call(scope.querySelectorAll('.card')).filter(function (c) { return Boolean(kindOf(c)); }).length;
            console.info('[lanyuxi] 平台卡片刷新：' + n + ' 张（QQ/B站/微信都按真实登录态显示）');
          } catch (e) {}
          });
        }
        run();
        // 登录成功那一刻就要变「已登录」，不能等用户关面板再开：
        // 弹窗关闭/扫码成功都会派发 lyx-refresh，这里跟着重画；另外每 5 秒兜一次底。
        window.addEventListener('lyx-refresh', run);
        const poll = setInterval(run, 5000);
        return function () {
          dead = true;
          clearInterval(poll);
          window.removeEventListener('lyx-refresh', run);
        };
      }, [tab]);

      // —— 全局：其它页面里的扫码按钮（原型把它们复制到了总览/人格/权限页）——
      // 只做一件事：掀掉死 onclick，改成"跳到平台接入页"，不再让用户点了只看到「这个平台还没接」。
      React.useEffect(function () {
        const scope = document.querySelector('.lyx-scope');
        if (!scope) return;
        const platformsView = scope.querySelector('#view-platforms');
        const navs = Array.prototype.slice.call(scope.querySelectorAll('button'));
        const platformTab = navs.filter(function (b) { return (b.textContent || '').indexOf('平台接入') >= 0; })[0] || null;
        let fixed = 0;
        Array.prototype.slice.call(scope.querySelectorAll('button')).forEach(function (b) {
          const t = b.textContent || '';
          if (t.indexOf('扫码') < 0) return;
          if (platformsView && platformsView.contains(b)) return;  // 平台接入页里的交给那一页自己的接线
          if (b.getAttribute('data-lyx-jump') === '1') return;
          b.setAttribute('data-lyx-jump', '1');
          b.removeAttribute('onclick');
          b.textContent = '去平台接入页扫码';
          b.className = 'btn primary';
          b.disabled = false;
          b.onclick = function () { if (platformTab) platformTab.click(); };
          fixed += 1;
        });
        if (fixed) console.info('[lanyuxi] 已把 ' + fixed + ' 个非平台页的扫码按钮改成跳转');
      }, [tab]);

      React.useEffect(function () {
        if (tab !== 'voice') return;
        const root = document.querySelector('.lyx-scope #view-voice');
        if (!root) return;
        let dead = false;
        let synthesizing = false;
        let lastVoice = null;
        const card1 = root.querySelector('.card');
        if (!card1) return;
        function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
        function labelEngine(e) {
          return { 'gpt-sovits': 'GPT-SoVITS（音色最像，慢）', 'edge-tts': 'edge-tts（免费在线，快）', 'sapi': 'Windows SAPI（离线，机器音）', auto: '自动（按顺序降级）' }[e] || e;
        }
        function statusText(d) {
          if (d.selectedEngine === 'sapi') return '不需要引擎进程，随叫随到';
          if (d.selectedEngine === 'edge-tts') return '在线合成，不需要本地引擎';
          if (d.process.status === 'running') return '正在运行（端口 ' + (d.process.pid ? 'pid ' + d.process.pid : '9880') + '）';
          if (d.process.status === 'starting') return '启动中（模型加载约 40–60 秒）';
          if (d.process.status === 'missing') return '找不到引擎文件，检查下面的安装路径';
          if (d.process.status === 'failed') return '启动失败：' + d.process.error;
          return '未运行';
        }
        function paint(d) {
          if (dead || !d || synthesizing) return;
          card1.innerHTML =
            '<h3>语音引擎 <span class="pill ' + (d.process.status === 'running' || d.selectedEngine !== 'gpt-sovits' ? 'ok' : 'warn') + '">' + esc(statusText(d)) + '</span></h3>' +
            '<div style="margin-top:10px"><div class="lbl">用哪个引擎</div><div class="hint" style="margin-bottom:6px">GPT-SoVITS 需要本机安装；换台电脑就选 edge-tts 或 SAPI</div>' +
              '<select id="lyx-voice-engine" style="width:100%;box-sizing:border-box;background:#141b26;color:#dfe7ff;border:1px solid rgba(91,140,255,.35);border-radius:8px;padding:5px 8px;font-size:12.5px">' +
                ['gpt-sovits', 'edge-tts', 'sapi', 'auto'].map(function (e) {
                  return '<option value="' + e + '"' + (d.selectedEngine === e ? ' selected' : '') + '>' + esc(labelEngine(e)) + '</option>';
                }).join('') +
              '</select></div>' +
            '<div style="margin-top:12px"><div class="lbl">参考音频的原文</div><div class="hint" style="margin-bottom:4px">这段文字必须与 ref.wav 里真实说的话一致；存在 lanyuxi-home\\voice\\ref.txt，可以直接改文件</div>' +
              '<div style="padding:8px 10px;border-radius:8px;background:#0f1520;color:#dfe7ff;font-size:13px">' + esc(d.refText || '（ref.txt 还是空的）') + '</div></div>' +
            '<div class="row" style="margin-top:12px;align-items:center;gap:10px"><div><div class="lbl">合成语言</div><div class="hint">中文是跨语种（带点口音）；日语最贴宫园薰原声</div></div>' +
              '<button id="lyx-voice-lang" style="padding:7px 16px;min-width:104px;font-size:13px;font-weight:600;color:#fff;background:linear-gradient(140deg,#3f6fe0,#5b8cff);border:1px solid rgba(91,140,255,.7);border-radius:9px;cursor:pointer">' + ({ zh: '中文 ⇄', ja: '日语 ⇄', en: '英语 ⇄' }[d.voiceLang] || '中文 ⇄') + '</button></div>' +
            '<div style="margin-top:12px"><div class="lbl">GPT-SoVITS 安装路径</div><div class="hint" style="margin-bottom:6px">' + (d.installOk ? '已找到 runtime\\python.exe 与 api_v2.py' : '这个路径下没找到引擎文件') + '</div>' +
              '<input id="lyx-voice-dir" type="text" value="' + esc(d.installDir) + '" style="width:100%;box-sizing:border-box;text-align:left" /></div>' +
            '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center">' +
              '<span class="lbl" style="margin:0">引擎开关</span>' +
              '<button class="sw' + (d.process.status === 'running' ? ' on' : '') + '" id="lyx-voice-switch" role="switch" aria-label="引擎开关"></button>' +
              '<button class="btn" id="lyx-voice-test" style="margin-left:12px">试听</button>' +
              '<button class="btn ghost" id="lyx-voice-speaker" title="再放一次" style="display:none;padding:6px 10px">🔊 播放</button>' +
              '<span class="small" style="margin-left:auto">缓存 ' + (d.cache || 0) + ' 句 · 参考音频 ' + (d.samples || 0) + ' 个</span>' +
            '</div>' +
            (d.warm && d.warm.total ? '<div class="small" style="margin-top:8px">预热：' + d.warm.done + ' / ' + d.warm.total + (d.warm.running ? '<span class="lyx-spin dark" style="width:10px;height:10px;vertical-align:-1px"></span>进行中' : '已完成') + (d.warm.error ? ' · ' + esc(d.warm.error) : '') + '</div>' : '') +
            '<div style="margin-top:14px"><div class="lbl">试听内容 <span class="small" id="lyx-voice-count" style="font-weight:400">0 / 30</span></div>' +
              '<div class="hint" style="margin-bottom:6px" id="lyx-voice-hint">留空就挑一句已录好的；自己写的话要现场合成（CPU 约 150 秒）</div>' +
              '<input id="lyx-voice-text" type="text" maxlength="30" placeholder="比如：早啊，今天想我了吗" style="width:100%;box-sizing:border-box;text-align:left" /></div>';
          const sel = root.querySelector('#lyx-voice-engine');
          if (sel) sel.onchange = function () {
            fetch('/lanyuxi/voice/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ engine: sel.value }) })
              .then(function (r) { return r.json(); }).then(function () { load(); });
          };
          const sp = root.querySelector('#lyx-voice-speaker');
          if (sp && lastVoice) {
            sp.style.display = 'inline-flex';
            sp.title = lastVoice.text || lastVoice.name;
            sp.onclick = function () {
              audioEl.src = '/lanyuxi/voice/audio?name=' + encodeURIComponent(lastVoice.name);
              audioEl.play().catch(function () { lyxToast('播放失败，再点一次'); });
            };
          }
          const langBtn = root.querySelector('#lyx-voice-lang');
          if (langBtn) langBtn.onclick = function () {
            const order = ['zh', 'ja', 'en'];
            const names = { zh: '中文', ja: '日语', en: '英语' };
            const cur = order.indexOf(d.voiceLang || 'zh');
            const next = order[(cur < 0 ? 0 : cur + 1) % order.length];
            langBtn.disabled = true;
            fetch('/lanyuxi/voice/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: next }) })
              .then(function (r) { return r.json(); })
              .then(function () { langBtn.textContent = names[next] + ' ⇄'; langBtn.disabled = false; lyxToast('合成语言：' + names[next] + '（下一步试听会换语言）'); load(); })
              .catch(function () { langBtn.disabled = false; });
          };
          const dir = root.querySelector('#lyx-voice-dir');
          const saveDir = function () {
            if (!dir) return;
            fetch('/lanyuxi/voice/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gptSovitsDir: dir.value }) })
              .then(function (r) { return r.json(); }).then(function (x) { lyxToast(x && x.ok ? '路径已保存，正在尝试启动' : '保存失败'); setTimeout(load, 1500); });
          };
          if (dir) dir.onblur = saveDir;
          const sw = root.querySelector('#lyx-voice-switch');
          if (sw) sw.onclick = function () {
            const running = d.process.status === 'running' || d.process.status === 'starting';
            sw.disabled = true;
            fetch('/lanyuxi/voice/engine?action=' + (running ? 'stop' : 'start'), { method: 'POST' })
              .then(function (r) { return r.json(); })
              .then(function () { lyxToast(running ? '已关闭引擎' : '正在启动，约 40–60 秒'); setTimeout(load, 3000); load(); })
              .catch(function () { lyxToast('接口不可用'); });
            setTimeout(function () { sw.disabled = false; }, 4000);
          };
          const hintEl = root.querySelector('#lyx-voice-hint');
          if (hintEl) {
            hintEl.textContent = (d.voiceLang === 'en'
              ? '英语模式：请用英文输入，输入中文会合成出静音'
              : d.voiceLang === 'ja'
                ? '日语模式：请用日文输入（汉字+假名），输入纯中文可能失真'
                : '中文模式：留空就挑一句已录好的；自己写的话要现场合成（CPU 约 150 秒）');
          }
          const textInput = root.querySelector('#lyx-voice-text');
          const counter = root.querySelector('#lyx-voice-count');
          if (textInput && counter) textInput.oninput = function () { counter.textContent = textInput.value.length + ' / 30'; };
          let audioEl = document.getElementById('lyx-voice-audio');
          if (!audioEl) {
            audioEl = document.createElement('audio');
            audioEl.id = 'lyx-voice-audio';
            audioEl.style.display = 'none';
            document.body.appendChild(audioEl);
          }
          function playVoice(name, text) {
            lastVoice = { name: name, text: text };
            const speaker = root.querySelector('#lyx-voice-speaker');
            if (speaker) {
              speaker.style.display = 'inline-flex';
              speaker.title = text || name;
              speaker.onclick = function () {
                audioEl.src = '/lanyuxi/voice/audio?name=' + encodeURIComponent(name);
                audioEl.play().catch(function () {});
              };
            }
            audioEl.src = '/lanyuxi/voice/audio?name=' + encodeURIComponent(name);
            audioEl.play().catch(function () { lyxToast('浏览器拦了自动播放，点「🔊 播放」听'); });
          }
          const testBtn = root.querySelector('#lyx-voice-test');
          if (testBtn) testBtn.onclick = function () {
            const want = textInput ? textInput.value.trim() : '';
            synthesizing = true;
            testBtn.disabled = true;
            const started = Date.now();
            let prog = root.querySelector('#lyx-voice-progress');
            if (!prog) {
              prog = document.createElement('div');
              prog.id = 'lyx-voice-progress';
              prog.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:9px;background:rgba(91,140,255,.12);border:1px solid rgba(91,140,255,.35);color:#dfe7ff;font-size:12.5px;display:flex;align-items:center;gap:8px';
              card1.appendChild(prog);
            }
            function tick() {
              const sec = Math.round((Date.now() - started) / 1000);
              const pct = Math.min(96, Math.round(sec / 150 * 100));
              testBtn.innerHTML = '<span class="lyx-spin"></span>合成中 ' + sec + 's';
              prog.innerHTML = '<span class="lyx-spin"></span><span>正在合成语音…已用 ' + sec + ' 秒（预计 150 秒）</span>' +
                '<span style="margin-left:auto;color:#8ea6c9">' + pct + '%</span>';
            }
            tick();
            const ticker = setInterval(tick, 1000);
            const stopTicker = function () { clearInterval(ticker); synthesizing = false; testBtn.textContent = '试听'; testBtn.disabled = false; const p = root.querySelector('#lyx-voice-progress'); if (p) p.remove(); };
            const target = want || '早啊，起床了没。';
            fetch('/lanyuxi/voice/cached?text=' + encodeURIComponent(target)).then(function (r) { return r.json(); }).then(function (c) {
              if (c && c.ok && c.cached) {
                stopTicker();
                playVoice(c.name, target);
                lyxToast('已录过这句，直接播放（不用再生成）');
                return;
              }
              startJob(target);
            }).catch(function () { startJob(target); });
            function startJob(target) {
            fetch('/lanyuxi/voice/synth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: target }) })
              .then(function (r) { return r.json(); })
              .then(function (job) {
                if (!job || !job.ok) { stopTicker(); lyxToast('起步失败：' + ((job && job.error) || '未知')); return; }
                const poll = setInterval(function () {
                  fetch('/lanyuxi/voice/synth?id=' + encodeURIComponent(job.id)).then(function (r) { return r.json(); }).then(function (s) {
                    if (!s || !s.ok) { clearInterval(poll); stopTicker(); lyxToast('查询失败'); return; }
                    const progEl = root.querySelector('#lyx-voice-progress');
                    if (progEl && s.state === 'running') {
                      progEl.innerHTML = '<span class="lyx-spin"></span><span>正在合成语音…已用 ' + s.elapsed + ' 秒</span>' +
                        '<span style="margin-left:auto;color:#8ea6c9">' + s.percent + '%</span>';
                    }
                    if (s.state === 'done') {
                      clearInterval(poll); stopTicker();
                      const name = s.file.split(/[\\/]/).pop();
                      playVoice(name, s.text);
                      const langName = { zh: '中文', ja: '日语', en: '英语' }[s.lang] || '中文';
                      lyxToast('用 ' + s.engine + ' · ' + langName + ' 合成：' + s.text);
                    } else if (s.state === 'error') {
                      clearInterval(poll); stopTicker();
                      lyxToast('失败：' + s.error);
                    }
                  }).catch(function () { clearInterval(poll); stopTicker(); });
                }, 2000);
              })
              .catch(function () { stopTicker(); lyxToast('接口不可用'); });
            }
          };
        }
        function load() {
          fetch('/lanyuxi/voice', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () {});
        }
        load();
        const timer = setInterval(load, 8000);
        return function () { dead = true; clearInterval(timer); };
      }, [tab]);
      /* 第八页：成长档案 —— 只读接口，接口不在也必须能打开，绝不白屏 */
      React.useEffect(function () {
        if (tab !== 'growth') return;
        const root = document.querySelector('.lyx-scope #view-growth');
        if (!root) return;
        const tl = root.querySelector('#lyx-growth-timeline');
        const cnt = root.querySelector('#lyx-growth-counts');
        const traitsEl = root.querySelector('#lyx-growth-traits');
        const histEl = root.querySelector('#lyx-growth-history');
        const cardEl = root.querySelector('#lyx-growth-card');
        if (!tl || !traitsEl || !histEl || !cardEl) return;
        let dead = false;
        const TRAIT_LABELS = [['initiative', '主动'], ['curiosity', '好奇'], ['humor', '幽默'], ['clinging', '黏人'], ['tsundere', '嘴硬']];
        const NO_DATA = '还没有数据（记忆 v0 还没接上）';
        function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
        function fmtAt(s) { return s ? String(s).replace('T', ' ').slice(0, 19) : '时间没记'; }
        function platName(p) { return { qq: 'QQ', bilibili: 'B 站', wechat: '微信', local: '本机' }[p] || (p ? String(p) : '未知'); }
        function kindName(k) { return { message: '消息', diary: '日记', learning: '学习', action: '行动', milestone: '里程碑' }[k] || String(k || '事件'); }
        function fail(why) {
          if (dead) return;
          if (cnt) cnt.textContent = '';
          tl.innerHTML = '<div class="ditem"><span>' + NO_DATA + '</span><span class="dt">' + esc(why) + '</span></div>' +
            '<div class="small" style="margin-top:8px">这一页要等记忆 v0 的只读接口上线才有内容；在那之前打开只会看到这句话，别的页签照常用。</div>';
          traitsEl.innerHTML = '<div class="ditem"><span>' + NO_DATA + '</span><span class="dt">' + esc(why) + '</span></div>';
          histEl.innerHTML = '<div class="lbl" style="margin-bottom:6px">变更历史</div><div class="small">' + NO_DATA + '</div>';
          cardEl.innerHTML = '<div class="lbl" style="margin-bottom:6px">人格卡</div><div class="small">' + NO_DATA + '</div>';
        }
        function draw(d) {
          if (dead) return;
          const items = Array.isArray(d.timeline) ? d.timeline : [];
          const c = d.counts || {};
          if (cnt) cnt.textContent = '事件 ' + (c.events || 0) + ' · 记忆 ' + (c.memories || 0) + ' · 技能 ' + (c.skills || 0) + ' · 人格采样 ' + (c.personalitySamples || 0);
          if (items.length) {
            tl.innerHTML = items.slice(0, 50).map(function (it) {
              const row = it || {};
              return '<div class="row"><div style="min-width:0"><div class="lbl">' + esc(row.summary || '（没写内容）') + '</div>' +
                '<div class="hint">' + esc(fmtAt(row.at)) + ' · ' + esc(row.who || '她') + ' · ' + esc(kindName(row.kind)) + '</div></div>' +
                '<span class="pill off">' + esc(platName(row.platform)) + '</span></div>';
            }).join('') + (items.length > 50 ? '<div class="small" style="margin-top:8px">还有 ' + (items.length - 50) + ' 条没显示</div>' : '');
          } else {
            tl.innerHTML = '<div class="ditem"><span>今天还没记事</span><span class="dt">—</span></div>' +
              '<div class="small" style="margin-top:8px">她收下的话、每天第一次写日记，都会先记在这里；现在是空的，说明还一条都没记。</div>';
          }
          const p = d.personality || {};
          const samples = Number(p.samples) || 0;
          if (samples < 3) {
            traitsEl.innerHTML = '<div class="ditem"><span>还没有采样，画了也是假数据</span><span class="dt">' + (samples > 0 ? '只采到 ' + samples + ' 条' : '零采样') + '</span></div>' +
              '<div class="small" style="margin-top:8px">五维（主动/好奇/幽默/黏人/嘴硬）要攒够 3 条观察才画，不够就先空着。</div>';
          } else {
            const tr = p.traits || {};
            traitsEl.innerHTML = '<div class="small" style="margin-bottom:6px">采样 ' + samples + ' 条' + (p.latestAt ? ' · 最近 ' + esc(fmtAt(p.latestAt)) : '') + '（0 到 1，越高越明显）</div>' +
              TRAIT_LABELS.map(function (t) {
                const v = typeof tr[t[0]] === 'number' ? tr[t[0]] : null;
                const pct = v == null ? 0 : Math.max(0, Math.min(100, Math.round(v * 100)));
                return '<div class="mexp"><div class="top"><span>' + t[1] + '</span><span>' + (v == null ? '还没有数' : pct + '%') + '</span></div>' +
                  '<div class="bar"><i style="width:' + pct + '%"></i></div></div>';
              }).join('');
          }
          const hist = Array.isArray(p.history) ? p.history : [];
          histEl.innerHTML = '<div class="lbl" style="margin-bottom:6px">变更历史</div>' + (hist.length
            ? hist.slice(0, 10).map(function (x) {
                const it = x || {};
                return '<div class="ditem" style="margin-top:6px"><span>' + esc(it.why || (it.kind === 'change' ? '正式动过一次' : '采过一次')) + '</span><span class="dt">' + esc(fmtAt(it.at)) + '</span></div>';
              }).join('')
            : '<div class="small">还没有变更记录 —— 她还没被正式改过。</div>');
          const card = p.card || null;
          let cardHtml = '<div class="lbl" style="margin-bottom:6px">人格卡</div>';
          if (!card || !card.exists) {
            cardHtml += '<div class="small">人格卡还没生成（' + esc((card && card.path) || 'lanyuxi-home/persona/人格卡.md') + '），她先按默认设定说话。</div>';
          } else {
            const bytes = Number(card.bytes) || 0;
            cardHtml += '<div class="mono">' + esc(card.path) + '</div>' +
              '<div class="small" style="margin:6px 0 8px">' + (bytes >= 1024 ? (bytes / 1024).toFixed(1) + ' KB' : bytes + ' 字节') + ' · 只读前 300 字</div>' +
              '<div class="mono" style="white-space:pre-wrap;max-height:220px;overflow:auto">' + esc(card.head || '（文件是空的）') + '</div>';
          }
          cardEl.innerHTML = cardHtml;
        }
        fetch('/lanyuxi/growth', { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            if (dead) return;
            if (!d) return fail('接口返回 404 / 500');
            if (d.ok === false) return fail('接口说还没准备好' + (d.error ? '：' + d.error : ''));
            draw(d);
          })
          .catch(function () { fail('接口请求失败'); });
        return function () { dead = true; };
      }, [tab]);

      React.useEffect(function () {
        if (tab !== 'assets') return;
        const root = document.querySelector('.lyx-scope #view-assets');
        if (!root) return;
        let dead = false;
        function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
        function fmtSize(n) { return n > 1048576 ? (Math.round(n / 1048576) + ' MB') : (Math.max(1, Math.round(n / 1024)) + ' KB'); }
        function fmtDay(ms) { const d = new Date(ms); return (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); }
        function cardBy(kw) {
          const cards = Array.prototype.slice.call(root.querySelectorAll('.card'));
          return cards.filter(function (c) { const h = c.querySelector('h3'); return h && h.textContent.indexOf(kw) >= 0; })[0];
        }
        function preview(kind, monthDay, fileName) {
          const parts = String(monthDay).split('/')
          const month = parts[0]
          const name = parts[1] || fileName
          fetch('/lanyuxi/diary?kind=' + encodeURIComponent(kind) + '&month=' + encodeURIComponent(month) + '&name=' + encodeURIComponent(name))
            .then(function (r) { return r.json(); })
            .then(function (d) {
              if (!d || !d.ok) { lyxToast(d && d.error ? d.error : '读不到这篇'); return; }
              let box = document.getElementById('lyx-diary-view');
              if (!box) {
                box = document.createElement('div');
                box.id = 'lyx-diary-view';
                box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(6,10,18,.82);display:flex;align-items:center;justify-content:center;padding:40px';
                box.onclick = function (e) { if (e.target === box) box.remove(); };
                document.body.appendChild(box);
              }
              box.innerHTML = '<div style="max-width:640px;max-height:70vh;overflow:auto;background:#0f1520;border:1px solid rgba(91,140,255,.35);border-radius:14px;padding:20px 22px;color:#dfe7ff;font-size:14px;line-height:1.75;white-space:pre-wrap">' +
                esc(d.content) +
                '<div style="margin-top:14px;text-align:right"><button class="btn" id="lyx-diary-close">关闭</button></div></div>';
              const btn = document.getElementById('lyx-diary-close');
              if (btn) btn.onclick = function () { box.remove(); };
            })
            .catch(function () { lyxToast('接口不可用'); });
        }
        function fillDiary(card, items, emptyText, tagger) {
          if (!card) return;
          const diary = card.querySelector('.diary');
          if (!diary) return;
          if (!items || !items.length) {
            diary.innerHTML = '<div class="ditem"><span>' + esc(emptyText) + '</span><span class="dt">—</span></div>';
            return;
          }
          diary.innerHTML = items.map(function (it) {
            const label = String(it.name).indexOf('/') >= 0 ? String(it.name).split('/')[1] : String(it.name);
            return '<div class="ditem" data-day="' + esc(it.name) + '" style="cursor:pointer"><span>' + esc(label) + '</span><span class="dt">' + esc(tagger ? tagger(it) : '') + '</span></div>';
          }).join('');
          Array.prototype.slice.call(diary.querySelectorAll('.ditem[data-day]')).forEach(function (row) {
            row.onclick = function () {
              const raw = row.getAttribute('data-day');
              const kind = card.querySelector('h3').textContent.indexOf('表日记') >= 0 ? 'to-owner' : 'private';
              preview(kind, raw, raw);
            };
          });
        }
        function att(s) { return esc(s).replace(/"/g, '&quot;'); }
        function fillImages(card, items) {
          if (!card) return;
          const diary = card.querySelector('.diary');
          if (!diary) return;
          if (!items || !items.length) {
            diary.innerHTML = '<div class="ditem"><span>图片库还是空的</span><span class="dt">—</span></div>';
            return;
          }
          function rowHtml(it) {
            const name = String(it.name == null ? '' : it.name);
            const label = name.length > 24 ? name.slice(0, 24) + '…' : name;
            const on = it.canSend !== false;
            return '<div class="ditem" data-file="' + att(it.file) + '" style="gap:8px">' +
              '<span style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(label) + '</span>' +
              '<span class="pill ' + (on ? 'ok' : 'warn') + '">' + (on ? '可外发' : '禁外发') + '</span>' +
              '<button class="btn" style="padding:4px 9px;font-size:12px">' + (on ? '设为禁外发' : '设为可外发') + '</button></div>';
          }
          diary.innerHTML = items.map(rowHtml).join('');
          Array.prototype.slice.call(diary.querySelectorAll('.ditem[data-file]')).forEach(function (row) {
            const btn = row.querySelector('button');
            if (!btn) return;
            btn.onclick = function () {
              const file = row.getAttribute('data-file') || '';
              const pill = row.querySelector('.pill');
              const want = pill ? pill.textContent !== '可外发' : true;
              btn.disabled = true;
              fetch('/lanyuxi/assets?file=' + encodeURIComponent(file) + '&canSend=' + (want ? '1' : '0'), { method: 'POST', cache: 'no-store' })
                .then(function (r) { return r.json(); })
                .then(function (x) {
                  btn.disabled = false;
                  if (!x || !x.ok) { lyxToast('标记没保存上，再试一次'); return; }
                  const on = x.canSend !== false;
                  if (pill) { pill.className = 'pill ' + (on ? 'ok' : 'warn'); pill.textContent = on ? '可外发' : '禁外发'; }
                  btn.textContent = on ? '设为禁外发' : '设为可外发';
                })
                .catch(function () { btn.disabled = false; lyxToast('标记没保存上，再试一次'); });
            };
          });
        }

        function auditErr(e) {
          const m = (e && (e.error || e.message)) ? (e.error || e.message) : (e == null ? '未知错误' : String(e));
          return String(m).slice(0, 80);
        }
        function auditCount(done) {
          const line = root.querySelector('#lyx-audit-line');
          const btnMove = root.querySelector('#lyx-audit-move');
          fetch('/lanyuxi/stickers/audit', { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (d) {
              if (!d || !d.ok) { if (done) done(false); lyxToast('体检没跑通：' + auditErr(d)); return; }
              const total = Number(d.total) || 0;
              const n = (d.suspects || []).length;
              if (line) line.textContent = '共 ' + total + ' 张，可疑 ' + n + ' 张';
              if (btnMove) {
                btnMove.disabled = false;
                btnMove.textContent = '移出这 ' + n + ' 张';
                btnMove.style.display = n > 0 ? '' : 'none';
              }
              if (done) done(true);
            })
            .catch(function (e) { if (done) done(false); lyxToast('体检没跑通：' + auditErr(e)); });
        }
        function wireStickerAudit() {
          const card = cardBy('表情包');
          if (!card) return;
          const btnCount = card.querySelector('#lyx-audit-count');
          const btnMove = card.querySelector('#lyx-audit-move');
          if (!btnCount || !btnMove) return;
          btnCount.disabled = false;
          btnCount.textContent = '清点';
          btnMove.disabled = false;
          btnCount.onclick = function () {
            if (btnCount.disabled) return;
            btnCount.disabled = true;
            btnCount.textContent = '清点中…';
            btnMove.disabled = true;
            auditCount(function () { btnCount.disabled = false; btnCount.textContent = '清点'; btnMove.disabled = false; });
          };
          btnMove.onclick = function () {
            if (btnMove.disabled) return;
            const label = btnMove.textContent;
            btnMove.disabled = true;
            btnMove.textContent = '移出中…';
            fetch('/lanyuxi/stickers/audit?apply=1', { method: 'POST', cache: 'no-store' })
              .then(function (r) { return r.json(); })
              .then(function (d) {
                if (!d || !d.ok) {
                  btnMove.disabled = false;
                  btnMove.textContent = label;
                  lyxToast('体检没跑通：' + auditErr(d));
                  return;
                }
                lyxToast('已移出 ' + (Number(d.moved) || 0) + ' 张到 _quarantine（没删）');
                auditCount(function (ok) {
                  if (!ok) { btnMove.disabled = false; btnMove.textContent = label; }
                });
              })
              .catch(function (e) { btnMove.disabled = false; btnMove.textContent = label; lyxToast('体检没跑通：' + auditErr(e)); });
          };
        }
        wireStickerAudit();

        fetch('/lanyuxi/assets', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          if (dead || !d) return;
          const st = d.stickers || {};
          const stickerCard = cardBy('表情包');
          if (stickerCard) {
            const tags = stickerCard.querySelector('.tags');
            if (tags) {
              tags.innerHTML =
                '<span class="tag green">开心 ' + (st.happy || 0) + '</span>' +
                '<span class="tag blue">无语 ' + (st.speechless || 0) + '</span>' +
                '<span class="tag pink">撒娇 ' + (st.coy || 0) + '</span>' +
                '<span class="tag">凶 ' + (st.fierce || 0) + '</span>';
            }
            fillDiary(stickerCard, d.recentStickers, '还没有表情包，等她存了才显示', function (x) { return fmtSize(x.size); });
          }
          fillImages(cardBy('图片'), d.images || []);
          fillDiary(cardBy('表日记'), (d.diary && d.diary.toOwner) || [], '还没写过表日记', function (x) { return fmtDay(x.mtime); });
          const writeCard = cardBy('表日记');
          if (writeCard) {
            Array.prototype.slice.call(writeCard.querySelectorAll('button')).forEach(function (b) {
              if (b.textContent.indexOf('发一篇') < 0) return;
              b.onclick = function () {
                b.disabled = true;
                const label = b.textContent;
                b.textContent = '让她写…';
                fetch('/lanyuxi/diary/write', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (x) {
                  b.disabled = false;
                  b.textContent = label;
                  lyxToast(x && x.ok ? '已让她写今天的日记，几十秒后再刷新看看' : ('没写成：' + ((x && x.error) || '未知')));
                }).catch(function () { b.disabled = false; b.textContent = label; lyxToast('接口不可用'); });
              };
            });
          }
          fillDiary(cardBy('里日记'), (d.diary && d.diary.private) || [], '还没写过里日记', function (x) { return fmtDay(x.mtime); });
        }).catch(function () {});
        return function () { dead = true; };
      }, [tab]);

      React.useEffect(function () {
        if (tab !== 'platforms') return;
        const root = document.querySelector('.lyx-scope #view-platforms');
        if (!root) return;
        let dead = false;
        fetch('/lanyuxi/overview', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          if (dead || !d) return;
          const qqPill = root.querySelector('#st-qq');
          const qqCard = qqPill ? qqPill.closest('.card') : root.querySelector('.card');
          if (!qqCard) return;
          const nm = qqCard.querySelector('.nm');
          if (nm && d.selfNickname) {
            const first = Array.prototype.slice.call(nm.childNodes).filter(function (n) { return n.nodeType === 3; })[0];
            if (first) first.textContent = d.selfNickname + ' ';
          }
          const acc = qqCard.querySelector('.nm .acc');
          if (acc && d.selfId) acc.textContent = d.selfId;
          const pav = qqCard.querySelector('.pav');
          if (pav && d.selfId && d.connected) {
            const original = pav.innerHTML;
            const badge = pav.querySelector('.pbadge');
            pav.innerHTML = '';
            const img = document.createElement('img');
            img.src = 'https://q1.qlogo.cn/g?b=qq&nk=' + d.selfId + '&s=640';
            img.alt = d.selfNickname || d.selfId;
            img.style.cssText = 'width:100%;height:100%;border-radius:10px;object-fit:cover;display:block';
            img.onerror = function () { pav.innerHTML = original; };
            pav.appendChild(img);
            if (badge) pav.appendChild(badge);
          }
          const chips1 = qqCard.querySelector('.gchips');
          if (chips1) chips1.style.display = 'none';
          const sub = qqCard.querySelector('.sub');
          if (sub) {
            const groups = (d.allowGroups || []).length;
            sub.textContent = '今日发言 ' + (d.sentToday || 0) + ' 条';
          }
        }).catch(function () {});
        return function () { dead = true; };
      }, [tab]);

      /* 她现在的会话：列段 → 选段 → 切换（切完按服务端返回的 current 重画，别只改本地变量） */
      React.useEffect(function () {
        if (tab !== 'platforms') return;
        const root = document.querySelector('.lyx-scope #view-platforms');
        if (!root) return;
        const nowEl = root.querySelector('#seg-now');
        const pick = root.querySelector('#seg-pick');
        const go = root.querySelector('#seg-go');
        if (!pick || !go) return;
        let dead = false;
        function stamp(ms) {
          const n = Number(ms);
          if (!Number.isFinite(n) || n <= 0) return '没写过';
          const d = new Date(n);
          function p2(x) { return (x < 10 ? '0' : '') + x; }
          return p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
        }
        function paint(list, current) {
          let cur = current || '';
          if (!cur) {
            for (let i = 0; i < list.length; i++) if (list[i].isCurrent) cur = list[i].id;
          }
          pick.innerHTML = '';
          for (let i = 0; i < list.length; i++) {
            const s = list[i];
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = s.id + ' · ' + stamp(s.mtime) + (s.id === cur ? '（当前）' : '');
            pick.appendChild(opt);
          }
          if (cur) pick.value = cur;
          if (nowEl) nowEl.textContent = cur || '没有可切换的段';
        }
        function load() {
          return fetch('/lanyuxi/segments', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
            if (dead || !d) return;
            paint(d.segments || [], d.current || '');
          }).catch(function () {
            if (dead) return;
            if (nowEl) nowEl.textContent = '读不到会话列表';
          });
        }
        function idle() {
          if (dead) return;
          go.textContent = '切换';
          go.disabled = pick.options.length === 0;
        }
        go.onclick = function () {
          const use = pick.value;
          if (!use) { lyxToast('先挑一段再切'); return; }
          go.disabled = true;
          go.textContent = '切换中…';
          fetch('/lanyuxi/segment?use=' + encodeURIComponent(use), { method: 'POST' }).then(function (r) {
            return r.json().catch(function () { return null; });
          }).then(function (d) {
            if (dead) return;
            if (d && d.ok) {
              lyxToast('已切到 ' + (d.current || use) + '，下一条消息就进这段');
              return load().then(idle, idle);
            }
            lyxToast('切换没成功：' + ((d && d.error) || '接口没给原因'));
            idle();
          }).catch(function () {
            if (dead) return;
            lyxToast('切换没成功：接口不可用');
            idle();
          });
        };
        load().then(idle, idle);
        return function () { dead = true; };
      }, [tab]);

      React.useEffect(function () {
        if (tab !== 'overview') return;
        const root = document.querySelector('.lyx-scope #view-overview');
        if (!root) return;
        let dead = false;
        const cards = Array.prototype.slice.call(root.querySelectorAll('.card'));
        function cardBy(kw) {
          return cards.filter(function (c) {
            const h = c.querySelector('h3');
            return h && h.textContent.indexOf(kw) >= 0;
          })[0];
        }
        function setText(el, text) { if (el) el.textContent = text; }
        function load() {
        fetch('/lanyuxi/overview', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          if (dead || !d) return;

          const hero = root.querySelector('.card.hero');
          if (hero) {
            const pill = hero.querySelector('h3 .pill');
            if (pill) pill.style.display = 'none';
            if (d.mood) setText(hero.querySelector('.quote'), '「' + d.mood + '」');
            const when = (d.recent || [])[0];
            const m = when ? when.match(/^- (\d{2}:\d{2})/) : null;
            setText(hero.querySelector('.who'), m ? ('刚才 ' + m[1] + ' · 今天聊了 ' + (d.receivedToday || 0) + ' 句') : '今天还没聊过');
          }

          const qqCard = cardBy('QQ');
          if (qqCard) {
            const nm = qqCard.querySelector('.nm');
            const acc = qqCard.querySelector('.nm .acc');
            if (acc && d.selfId) { acc.textContent = d.selfId; acc.setAttribute('onclick', "toast('已复制 QQ 号：" + d.selfId + "')"); }
            if (nm && d.selfNickname) {
              const first = Array.prototype.slice.call(nm.childNodes).filter(function (n) { return n.nodeType === 3; })[0];
              if (first) first.textContent = d.selfNickname + ' ';
            }
            const pav = qqCard.querySelector('.pav');
            if (pav && d.selfId && d.connected) {
              const original = pav.innerHTML;
              const badge = pav.querySelector('.pbadge');
              pav.innerHTML = '';
              const img = document.createElement('img');
              img.src = 'https://q1.qlogo.cn/g?b=qq&nk=' + d.selfId + '&s=640';
              img.alt = d.selfNickname || d.selfId;
              img.style.cssText = 'width:100%;height:100%;border-radius:10px;object-fit:cover;display:block';
              img.onerror = function () { pav.innerHTML = original; };
              pav.appendChild(img);
              if (badge) pav.appendChild(badge);
            }
            setText(qqCard.querySelector('.sub'), '今日发言 ' + (d.sentToday || 0) + ' 条');
            const chips0 = qqCard.querySelector('.gchips');
            if (chips0) chips0.style.display = 'none';
          }

          const timeline = cardBy('她今天怎么过的');
          if (timeline) {
            const diary = timeline.querySelector('.diary');
            if (diary) {
              const items = (d.recent || []).map(function (l) {
                const mm = l.match(/^- (\d{2}:\d{2}) \*\*(.+?)\*\*：(.*)$/);
                if (!mm) return '';
                return '<div class="ditem"><span>' + mm[2] + '：' + String(mm[3]).slice(0, 30) + '</span><span class="dt">' + mm[1] + '</span></div>';
              }).filter(Boolean);
              diary.innerHTML = items.length ? items.join('') : '<div class="ditem"><span>今天还没有聊天记录</span><span class="dt">—</span></div>';
            }
          }

          const tokenCard = cardBy('今天花了多少 token');
          if (tokenCard) {
            Array.prototype.slice.call(tokenCard.querySelectorAll('.k, .v, b, strong')).forEach(function (el) {
              if (/^[\d.,+%¥$]+/.test(el.textContent.trim())) el.textContent = '—';
            });
          }
        }).catch(function () {});
        }
        load();
        const timer = setInterval(load, 10000);
        return function () { dead = true; clearInterval(timer); };
      }, [tab]);
      React.useEffect(function () {
        if (tab !== 'guard') return;
        const root = document.querySelector('.lyx-scope #view-guard');
        if (!root) return;
        let dead = false;

        // —— 能力开关：后端给清单（cap/label/desc/enabled），这里动态生成，新增能力自动多一个开关 ——
        function renderPerms(list) {
          let box = root.querySelector('[data-lyx-perms]');
          if (!box) {
            box = document.createElement('div');
            box.className = 'card';
            box.setAttribute('data-lyx-perms', '1');
            box.style.cssText = 'margin-top:14px';
            const h = document.createElement('h3');
            h.textContent = '她可以申请的能力';
            box.appendChild(h);
            const tip = document.createElement('div');
            tip.className = 'hint';
            tip.textContent = '她要越界干活时会主动开口要（在 QQ 里问）。这里同意就一直开着，直到你在这里关掉，或者在 QQ 里说「关命令 / 关写文件」。';
            box.appendChild(tip);
            root.appendChild(box);
          }
          Array.prototype.slice.call(box.querySelectorAll('[data-cap-row]')).forEach(function (n) { n.remove(); });
          (list || []).forEach(function (item) {
            const row = document.createElement('div');
            row.setAttribute('data-cap-row', item.cap);
            row.className = 'lyx-roll';
            row.style.cssText = 'margin-top:10px;align-items:center;flex-wrap:nowrap';
            const left = document.createElement('div');
            left.style.cssText = 'flex:1 1 auto;min-width:0';
            const name = document.createElement('div');
            name.className = 'lbl';
            name.textContent = item.label + (item.enabled ? '　已开' : '　已关');
            const desc = document.createElement('div');
            desc.className = 'hint';
            desc.style.cssText = 'white-space:normal';
            desc.textContent = item.desc || '';
            left.appendChild(name);
            left.appendChild(desc);
            const btn = document.createElement('button');
            btn.className = 'btn ' + (item.enabled ? 'danger' : 'primary');
            btn.style.cssText = 'flex:0 0 auto';
            btn.textContent = item.enabled ? '关闭' : '开启';
            btn.onclick = function () {
              btn.disabled = true;
              fetch('/lanyuxi/perms?' + item.cap + '=' + (item.enabled ? '0' : '1'), { method: 'POST' })
                .then(function (r) { return r.json(); })
                .then(function (d) {
                  if (!d || !d.ok) throw new Error('接口没给 ok');
                  lyxToast((item.enabled ? '已关闭：' : '已开启：') + item.label);
                  renderPerms(d.list || []);
                })
                .catch(function (e) { btn.disabled = false; lyxToast('没保存上：' + ((e && e.message) || '接口不可用')); });
            };
            row.appendChild(left);
            row.appendChild(btn);
            box.appendChild(row);
          });
        }
        function loadPerms() {
          fetch('/lanyuxi/perms', { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (d) { if (!dead && d && d.list) renderPerms(d.list); })
            .catch(function () {});
        }
        function post(action) {
          return fetch('/lanyuxi/brakes?action=' + action, { method: 'POST' }).then(function (r) { return r.json(); });
        }
        function paint(d) {
          // 这里原本写的是 if (dead || !d || synthesizing) —— 但 synthesizing 只在 voice 那个 effect 里声明，
          // 跨 effect 取不到，paint 每次都抛 ReferenceError 再被吞掉，于是三颗刹车按钮从来没显示过真实状态。
          if (dead || !d) return;
          const btns = Array.prototype.slice.call(root.querySelectorAll('button'));
          const muteBtn = btns.filter(function (b) { return b.textContent.indexOf('静音') >= 0 || b.textContent.indexOf('取消静音') >= 0; })[0];
          const socialBtn = btns.filter(function (b) { return b.textContent.indexOf('社交') >= 0; })[0];
          const biliBtn = btns.filter(function (b) { return b.textContent.indexOf('B 站') >= 0; })[0];
          if (muteBtn) {
            if (d.muted) {
              const left = Math.max(1, Math.round((d.muteUntil - Date.now()) / 60000));
              muteBtn.textContent = '取消静音（还剩 ' + left + ' 分钟）';
              muteBtn.className = 'btn danger';
              muteBtn.onclick = function () { post('unmute').then(paint); };
            } else {
              muteBtn.textContent = '静音 2 小时（一句都不说）';
              muteBtn.className = 'btn';
              muteBtn.onclick = function () { post('mute').then(paint); };
            }
          }
          if (socialBtn) {
            socialBtn.textContent = d.socialPaused ? '恢复社交（现在只看不说）' : '暂停社交（群里只看不说）';
            socialBtn.className = d.socialPaused ? 'btn danger' : 'btn';
            socialBtn.onclick = function () { post(d.socialPaused ? 'social-off' : 'social-on').then(paint); };
          }
          if (biliBtn) {
            biliBtn.textContent = d.biliPaused ? '恢复 B 站' : '停掉 B 站';
            biliBtn.className = d.biliPaused ? 'btn danger' : 'btn';
            biliBtn.onclick = function () { post(d.biliPaused ? 'bili-off' : 'bili-on').then(paint); };
          }
          const kv = root.querySelector('.kv');
          if (kv) {
            const vals = Array.prototype.slice.call(kv.querySelectorAll('div')).filter(function (el) { return !el.className; });
            if (vals.length >= 6) {
              vals[1].textContent = '拦下 ' + (d.guardBlocked || 0) + ' 次';
              vals[3].textContent = '拦下 ' + ((d.mutedSkip || 0) + (d.socialSkip || 0)) + ' 次（静音/暂停社交）';
            }
          }
        }
        fetch('/lanyuxi/brakes', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () {});
        loadPerms();
        return function () { dead = true; };
      }, [tab]);

      React.useEffect(function () {
        if (tab !== 'persona') return;
        const root = document.querySelector('.lyx-scope #view-persona');
        if (!root) return;
        let dead = false;
        function esc(s) {
          return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
        function paintFixes(fixes) {
          const card = Array.prototype.slice.call(root.querySelectorAll('.card')).filter(function (c) { return c.textContent.indexOf('纠正记录') >= 0; })[0];
          if (!card) return;
          const diary = card.querySelector('.diary');
          if (!diary) return;
          diary.innerHTML = (fixes && fixes.length)
            ? fixes.map(function (x) { return '<div class="ditem"><span>「' + esc(x) + '」</span><span class="dt">生效中</span></div>'; }).join('')
            : '<div class="ditem"><span>还没有纠正记录</span><span class="dt">—</span></div>';
        }
        function post(payload) {
          return fetch('/lanyuxi/persona', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }).then(function (r) { return r.json(); }).then(function (d) {
            if (d && d.ok && d.card !== undefined) { const ta2 = root.querySelector('textarea'); if (ta2) ta2.value = d.card; }
            if (d && d.ok) paintFixes(d.fixes);
            return d;
          });
        }

        const ta = root.querySelector('textarea');
        const aliasRow = Array.prototype.slice.call(root.querySelectorAll('.row')).filter(function (r) { return r.textContent.indexOf('她怎么叫你') >= 0; })[0];
        const aliasInput = aliasRow ? aliasRow.querySelector('input') : null;

        const echoBox = root.querySelector('input[data-lyx-echo]');
        if (echoBox) {
          echoBox.onchange = function () {
            const next = Boolean(echoBox.checked);
            echoBox.disabled = true;
            setRoll(function (prev) { return { ...prev, echoSystemPrompt: next }; });
            fetch('/lanyuxi/settings?echoSystemPrompt=' + (next ? '1' : '0'), { method: 'POST' }).then(function (r) {
              if (!r.ok) throw new Error('http ' + r.status);
              lyxToast(next ? '已打开回显：下一条消息里就能看到她拿到的系统提示' : '已关掉回显');
            }).catch(function () {
              echoBox.checked = !next;
              setRoll(function (prev) { return { ...prev, echoSystemPrompt: !next }; });
              lyxToast('设置没保存上，再试一次');
            }).then(function () { echoBox.disabled = false; });
          };
        }

        Array.prototype.slice.call(root.querySelectorAll('button')).forEach(function (b) {
          const label = b.textContent.trim();
          if (label === '保存人格卡' || label === '只在这次会话生效') {
            b.onclick = function () {
              const value = ta ? ta.value : '';
              b.disabled = true;
              b.textContent = '保存中…';
              post({ card: value }).then(function (d) {
                b.disabled = false;
                b.textContent = label;
                lyxToast(d && d.ok ? '已保存，下一条消息生效' : '保存失败');
              }).catch(function () { b.disabled = false; b.textContent = label; lyxToast('保存失败：接口不可用'); });
            };
          }
          if (label === '加一条纠正') {
            const card = b.parentElement;
            const input = card ? card.querySelector('input[type=text]') : null;
            b.onclick = function () {
              const value = input ? input.value.trim() : '';
              if (!value) { lyxToast('先写一句纠正'); return; }
              post({ addFix: value }).then(function (d) {
                if (d && d.ok && input) input.value = '';
                lyxToast(d && d.ok ? '已记下，她会按这句改' : '没记上');
              }).catch(function () { lyxToast('接口不可用'); });
            };
          }
        });

        fetch('/lanyuxi/persona', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          if (dead || !d) return;
          if (ta) ta.value = d.card || '';
          if (aliasInput) {
            aliasInput.value = (d.aliases || []).join('/');
            aliasInput.onchange = function () {
              post({ aliases: aliasInput.value }).then(function (x) {
                if (x && x.ok && x.aliases) aliasInput.value = x.aliases.join('/');
                lyxToast(x && x.ok ? '已记住新的称呼' : '没保存上');
              }).catch(function () { lyxToast('接口不可用'); });
            };
          }
          paintFixes(d.fixes);
        }).catch(function () {});

        return function () { dead = true; };
      }, [tab]);

      /* 回显开关的勾选状态跟着 /lanyuxi/settings 走（进入页签与每轮刷新都同步一次） */
      React.useEffect(function () {
        const box = document.querySelector('.lyx-scope #view-persona input[data-lyx-echo]');
        if (box) box.checked = Boolean(roll.echoSystemPrompt);
      }, [tab, roll.echoSystemPrompt]);

      function savePercent(value) {
        const pct = Math.round(Number(value));
        if (!Number.isFinite(pct) || pct < 10 || pct > 90) return;
        setRoll(function (prev) { return { ...prev, percent: pct }; });
        fetch('/lanyuxi/settings?rolloverPercent=' + pct, { method: 'POST' }).catch(function () {});
      }
      const inputStyle = { width: 62, background: '#141b26', color: '#dfe7ff', border: '1px solid rgba(91,140,255,.35)', borderRadius: 8, padding: '3px 6px', fontSize: 12.5 };
      const rollRow1 = h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', width: '100%' } },
        h('span', null, '上下文用到'),
        h('input', {
          type: 'number', min: 10, max: 90, step: 5,
          value: roll.percent,
          style: inputStyle,
          onChange: function (e) { setRoll(function (prev) { return { ...prev, percent: e.target.value }; }); },
          onBlur: function (e) { savePercent(e.target.value); },
          onKeyDown: function (e) { if (e.key === 'Enter') savePercent(e.target.value); },
        }),
        h('span', null, '% 就开新一段'),
        h('span', { style: { marginLeft: 'auto' } }),
        h('span', null, '备份间隔'),
        h('input', {
          type: 'number', min: 1, max: 72, step: 1,
          value: roll.backupHours,
          style: { ...inputStyle, width: 52 },
          onChange: function (e) { setRoll(function (prev) { return { ...prev, backupHours: e.target.value }; }); },
          onBlur: function (e) {
            const hours = Math.round(Number(e.target.value));
            if (!Number.isFinite(hours) || hours < 1 || hours > 72) return;
            setRoll(function (prev) { return { ...prev, backupHours: hours }; });
            fetch('/lanyuxi/settings?backupHours=' + hours, { method: 'POST' }).catch(function () {});
          },
        }),
        h('span', null, '小时'),
        h('button', {
          className: 'btn ghost',
          style: { marginLeft: 10, padding: '4px 10px', fontSize: 12, color: roll.backupEnabled ? '#9fe0a0' : '#8899aa' },
          onClick: function () {
            const next = !roll.backupEnabled;
            setRoll(function (prev) { return { ...prev, backupEnabled: next }; });
            fetch('/lanyuxi/settings?backupEnabled=' + (next ? '1' : '0'), { method: 'POST' }).catch(function () {});
            lyxToast(next ? '自动备份已开启' : '自动备份已关闭（只保留换段与手动）');
          },
        }, roll.backupEnabled ? '自动备份：开' : '自动备份：关'));
      const rollRow2 = h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, width: '100%', marginTop: 8 } },
        h('button', {
          className: 'btn ghost',
          style: { padding: '4px 10px', fontSize: 12 },
          onClick: function () {
            fetch('/lanyuxi/open?target=backup').then(function (r) { return r.json(); }).then(function (d) {
              lyxToast(d && d.ok ? ('已打开：' + d.dir) : ('打不开：' + ((d && d.error) || '未知')));
            }).catch(function () { lyxToast('接口不可用'); });
          },
        }, '打开备份文件夹'),
        h('span', { style: { marginLeft: 'auto', fontSize: 11.5, color: '#7f8ea3' } },
          roll.limit ? ('第 ' + (roll.segment || 0) + ' 段 · 已用 ' + Math.round(roll.used / roll.limit * 100) + '%') : ''),
        h('button', {
          className: 'btn',
          style: { padding: '5px 14px', fontSize: 12, fontWeight: 600, color: '#fff', background: 'linear-gradient(140deg,#3f6fe0,#5b8cff)', border: '1px solid rgba(91,140,255,.6)', borderRadius: 8, cursor: 'pointer' },
          onClick: function () {
            lyxToast('正在备份…');
            fetch('/lanyuxi/backup', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (d) {
              lyxToast(d && d.ok ? ('已备份 ' + d.copied + ' 个文件') : ('备份失败：' + ((d && d.error) || '未知')));
            }).catch(function () { lyxToast('备份失败：接口不可用'); });
          },
        }, '立即备份'));
      const rollBar = h('div', { className: 'lyx-roll', style: { flexDirection: 'column', alignItems: 'stretch' } }, rollRow1, rollRow2);

      return h('div', { className: 'lyx-scope lyx-layout' },
        h('aside', { className: 'lyx-rail', dangerouslySetInnerHTML: { __html: NAV } }),
        h('div', { className: 'lyx-main' },
          tab === 'overview' ? rollBar : null,
          notice,
          h('div', { dangerouslySetInnerHTML: { __html: VIEWS[tab] || '' } })),
        modal,
        biliModal);
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('settings.section', function () {
          return ctx.slots.register({
            name: 'settings.section',
            id: 'lanyuxi',
            order: 40,
            label: '蓝余汐',
          }, LanyuxiSettings);
        });
      },
    };
  },
});