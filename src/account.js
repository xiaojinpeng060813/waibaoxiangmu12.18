// Companion account, offline inventory, settings, server-backed demo orders.
const online = !STATIC_DEMO && location.protocol.startsWith("http");
let connected = false,
  order = null,
  requesting = false;
function historyList(n = 50) {
  return (
    s.history
      .slice(0, n)
      .map(
        (a) =>
          '<div class="line row">' +
          textBlock(esc(a.label), esc(a.day) + " · " + esc(a.time)) +
          '<b class="purple">' +
          (a.v ? "+" + a.v + " XP " : "") +
          bolt +
          " " +
          (a.e > 0 ? "+" : "") +
          a.e +
          "</b></div>",
      )
      .join("") ||
    '<p class="inset desc">' +
      t("完成任务后，第一条成长记录会出现在这里。", "Complete a task to start your log.") +
      "</p>"
  );
}
function shareAddress() {
  return location.protocol.startsWith("http")
    ? location.origin + location.pathname
    : "https://mimo-pocket-music.cjx3619799731.chatgpt.site/";
}
function accountPanel(id, v) {
  if (id === "shareDemo") {
    const url = shareAddress();
    const q = qrcode(0, "M");
    q.addData(url);
    q.make();
    return panel("分享演示", "Share demo", '<div class="stack mid"><div class="qr">' +
      q.createSvgTag(5,4) + '</div><p>' +
      t("扫码打开演示，每个浏览器的进度独立保存。", "Scan to open. Each browser has its own progress.") +
      '</p><div class="inset" style="overflow-wrap:anywhere">' + esc(url) + '</div>' +
      btn("copyURL","复制链接","Copy link","primary","Share2") + '</div>');
  }
  if (id === "drawer") {
    let rows = [
      ["edit", "UserRound", "个人资料", "Profile"],
      ["wear", "PawPrint", "伙伴与装扮", "Companion"],
      ["manage", "Bell", "任务与提醒", "Reminders"],
      ["display", "Sun", "显示与声音", "Display & sound"],
      ["language", "Globe", "语言与时间", "Language & time"],
      ...(STATIC_DEMO ? [["shareDemo", "QrCode", "分享演示", "Share demo"]] : []),
      ["device", "Smartphone", "网络与设备", "Device"],
      ["storage", "Database", "数据与隐私", "Data & privacy"],
      ["about", "Info", "关于 Mimo", "About Mimo"],
    ];
    return panel(
      "设置与管理",
      "Settings",
      rows.map(([a, ic, z, x], i) => line(a, ic, t(z, x), "", i % 6)).join("") +
        '<div class="sp"></div>' +
        btn("guide", "项目演示路线", "Demo guide", "soft wide", "Gamepad2"),
    );
  }
  if (id === "guide")
    return panel(
      "演示路线",
      "Demo guide",
      '<div class="stack">' +
        ["edit", "library", "moods", "tasks", "achieve", "wear", "testAlert", "vip"]
          .map((a, i) =>
            B(
              a,
              i +
                1 +
                " · " +
                A(
                  "建立画像|播放音乐|记录心情|完成喝水任务|领取成就|换上新装|预览提醒|体验会员",
                  "Profile|Play music|Mood|Drink water|Claim reward|Wardrobe|Alert|Membership",
                )[i],
              "btn soft",
            ),
          )
          .join("") +
        btn("sample", "重置演示进度", "Reset sample", "warning") +
        "</div>",
    );
  if (id === "language")
    return panel(
      "语言与时间",
      "Language & time",
      '<div class="stack"><div class="duo">' +
        B("lang:zh", "简体中文", "choice " + (!en() ? "chosen" : "")) +
        B("lang:en", "English", "choice " + (en() ? "chosen" : "")) +
        "</div>" +
        toggle("clock24", t("24 小时制", "24-hour clock")) +
        '<div class="inset mid">' +
        calendar() +
        " · " +
        now().toLocaleTimeString(en() ? "en-US" : "zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: !s.clock24,
        }) +
        "<small>" +
        Intl.DateTimeFormat().resolvedOptions().timeZone +
        " · " +
        t("跟随本机", "System clock") +
        "</small></div></div>",
    );
  if (id === "display")
    return panel(
      "显示与声音",
      "Display & sound",
      '<div class="stack"><b>' +
        t("界面亮度", "Brightness") +
        "</b>" +
        slider("bright", t("亮度", "Brightness"), s.bright) +
        "<b>" +
        t("播放音量", "Volume") +
        "</b>" +
        slider("vol", t("音量", "Volume"), s.vol) +
        "<small>" +
        t("部分手机只能通过实体按键调节音量。", "Some phones require hardware volume keys.") +
        "</small></div>" +
        toggle("sound", t("奖励与提醒音", "Chimes")) +
        toggle("motion", t("互动动画", "Animations")) +
        toggle("hello", t("主动问候", "Greetings")) +
        toggle("large", t("加大正文", "Larger body text")) +
        btn(
          "theme",
          s.theme === "light" ? "切换深色模式" : "切换浅色模式",
          s.theme === "light" ? "Dark mode" : "Light mode",
          "soft wide",
          "Moon",
        ) +
        line("scenes", "Image", t("切换场景", "Scene")) +
        line("dim", "MoonStar", t("模拟设备熄屏", "Simulate standby")),
    );
  if (id === "dim")
    return panel("待机演示", "Standby", B("close", I("Sun", 28) + t("轻触唤醒", "Tap to wake"), "wake"));
  if (id === "device")
    return panel(
      "网络与设备",
      "Device",
      '<div class="stack"><div class="inset">' +
        head("Mimo · " + s.id.slice(0, 8).toUpperCase()) +
        "<p>" +
        (connected
          ? t("演示服务已绑定此浏览器", "Paired to demo service")
          : t("独立模式 · 本地保存", "Standalone · saved locally")) +
        "</p></div>" +
        (STATIC_DEMO ? btn("shareDemo","分享演示","Share demo","soft","QrCode") : btn("sync", "连接并同步授权", "Connect & sync", "soft", "RefreshCw")) +
        (connected ? '<a class="btn soft center" href="/connect" rel="noopener" target="_blank" style="text-decoration:none">' + I('QrCode',19) + t("手机扫码打开","Mobile access") + '</a>' : "") +
        "<small>" +
        t(
          "下方为硬件状态预览，不会连接真实设备。音频实际通过浏览器输出。",
          "Hardware simulation only. Audio uses your browser.",
        ) +
        "</small>" +
        toggle("wireless", "Wi-Fi · " + t("模拟", "Demo")) +
        toggle("bt", t("蓝牙耳机 · 模拟", "Bluetooth · Demo")) +
        '<div class="inset row">' +
        I("BatteryFull") +
        " 86% · " +
        t("演示电量", "Demo battery") +
        "</div></div>",
    );
  if (id === "storage")
    return panel(
      "数据与隐私",
      "Data & privacy",
      '<div class="stack"><p class="inset desc">' +
        t(
          "画像、打卡、心情和音乐只存在当前浏览器。清理站点数据会丢失记录。备份含个人信息，不含音频、设备令牌和会员。",
          "Local browser data. Clearing site data erases progress. Backups contain private profile data, but no music, device key or Plus.",
        ) +
        "</p>" +
        toggle("record", t("保存心情记录", "Keep mood history")) +
        btn("export", "导出 JSON 备份", "Export JSON", "soft", "Download") +
        btn("restore", "恢复备份", "Restore backup", "soft", "Upload") +
        btn("clearJournal", "删除心情记录", "Clear journal", "warning") +
        btn("clearRecent", "清空最近播放", "Clear recent", "warning") +
        btn("sample", "重置为演示档案", "Reset sample", "warning") +
        btn("reset", "恢复出厂设置", "Factory reset", "warning") +
        "</div>",
    );
  if (id === "about")
    return panel(
      "关于 Mimo",
      "About Mimo",
      '<div class="stack">' +
        petCard("music") +
        head(t("口袋音乐伙伴", "Pocket companion")) +
        '<p class="desc">' +
        t(
          "网页原型 1.0 · 原创像素场景与合成音频。请点击播放开始听歌。记录功能用于日常自我观察。",
          "Web prototype 1.0 · Original pixel art and synthesized audio. Tap play to start listening.",
        ) +
        "</p><small>Lucide Icons · ISC / MIT<br>QR Code Generator · Kazuhiko Arase · MIT</small>" +
        btn("guide", "演示路线", "Demo guide", "soft") +
        "</div>",
    );
  if (id === "growth")
    return panel(
      "成长记录",
      "Growth log",
      '<div class="inset stack">' +
        head("Lv." + s.level, s.xp + " / " + need() + " EXP") +
        bar(s.xp, need()) +
        "<small>" +
        t(
          "完成任务获得经验与能量。2 级解锁小皇冠，能量可兑换耳机配色。",
          "Do tasks for XP and energy. Level 2 unlocks a crown. Spend energy on headphones.",
        ) +
        "</small></div>" +
        historyList(),
    );
  if (id === "achieve") {
    let details = A(
      "创建伙伴|完成一项任务|记录喝水 30 次|记录 7 次心情|完成 10 天专注|连续签到 7 天|达到 2 级|收藏 3 首歌|完成 5 天呼吸练习|达到 10 级",
      "Create a companion|Finish a task|Log 30 cups|Log 7 moods|Focus 10 days|7-day streak|Level 2|Like 3 tracks|Breathe on 5 days|Level 10",
    );
    return panel(
      "我的成就",
      "Achievements",
      achievements()
        .map(
          (a) =>
            '<div class="line row">' +
            tile("Award", a.v >= a.max ? 2 : 0) +
            textBlock(a.name, details[a.i]) +
            (a.got
              ? I("Check", 20, "var(--v)")
              : a.v >= a.max
                ? B("claim:" + a.i, bolt + " +20", "pill soft", t("领取", "Claim"))
                : "<small>" + a.v + "/" + a.max + "</small>") +
            "</div>",
        )
        .join(""),
    );
  }
  if (id === "wear" || id === "shop")
    return panel(
      id === "wear" ? "宠物装扮" : "奖励中心",
      id === "wear" ? "Wardrobe" : "Rewards",
      '<div class="stack">' +
        head(petName(), bolt + s.energy) +
        petCard("happy") +
        '<div class="duo">' +
        ["lilac", "peach", "mint", "gold"]
          .map((k, i) => {
            let equipped = skin() === k,
              owned = i === 3 ? vip() : s.items.includes(k);
            return B(
              "skin:" + k,
              pic("idle", 86, k) +
                skins()[i] +
                "<small>" +
                (equipped
                  ? t("使用中", "Equipped")
                  : owned
                    ? t("换上", "Wear")
                    : i === 3
                      ? "Mimo Plus"
                      : bolt + " 50 · " + t("兑换并穿戴", "Get & wear")) +
                "</small>",
              "choice " + (equipped ? "chosen" : ""),
            );
          })
          .join("") +
        "</div>" +
        btn("achieve", "领取成就奖励", "Claim achievements", "soft", "Trophy") +
        "</div>",
    );
  if (id === "journal") {
    let days = +v || 7,
      arr = s.moods.filter((x) => x.day >= shift(1 - days)),
      n = moods().map((x, i) => arr.filter((y) => y.i === i).length);
    return panel(
      "心情日记",
      "Mood journal",
      '<div class="pager">' +
        [7, 30]
          .map((i) => B("period:" + i, i + t(" 天", " days"), days === i ? "chosen" : ""))
          .join("") +
        '</div><div class="row wrap">' +
        n.map((x, i) => (x ? '<div class="chip">' + face(i, 29) + " × " + x + "</div>" : "")).join("") +
        "</div>" +
        (arr
          .map(
            (x) =>
              '<div class="line row">' +
              face(x.i, 38) +
              textBlock(moods()[x.i], esc(x.day) + " · " + esc(x.time)) +
              ib("deleteMood:" + s.moods.indexOf(x), "Trash2", "删除", "Remove") +
              "</div>",
          )
          .join("") || btn("moods", "记录今天的心情", "Log mood", "soft wide")),
    );
  }
  if (id === "favorites")
    return panel(
      "我的收藏",
      "Favorites",
      head(t("音乐", "Music")) +
        rows() +
        head(t("收藏的答案", "Saved answers")) +
        (s.quotes
          .map(
            (i) =>
              '<div class="line row"><div class="grow">' +
              quotes()[i] +
              "</div>" +
              heart("quote:" + i, true) +
              "</div>",
          )
          .join("") || btn("book", "去翻答案之书", "Open book", "soft wide")),
    );
  if (id === "vip")
    return panel(
      "会员体验",
      "Membership",
      '<div class="stack"><div class="vipBox">' +
        I("Crown", 32, "#ffe394", "#ffcf72") +
        textBlock(
          "Mimo Plus",
          vip()
            ? t("有效期至 ", "Until ") + dateKey(new Date(s.vip))
            : t("普通档案 · 演示体验", "Basic · Demo"),
        ) +
        '</div><div class="inset stack">' +
        head(t("会员权益", "Plus benefits")) +
        "<p>" +
        t(
          "成长值 1.5 倍，解锁蜜糖金耳机和闪光徽章。到期保留历史进度。",
          "1.5× XP, honey headphones and a sparkling badge. Progress is kept on expiry.",
        ) +
        "</p></div><small>" +
        t("仅模拟开通，无真实扣费。", "Demo activation. No payment or charge.") +
        "</small>" +
        (vip()
          ? btn("expire", "演示会员到期", "Simulate expiry", "soft")
          : btn("order", "体验开通 1 年", "Try one year", "primary", "Crown")) +
        (STATIC_DEMO ? "" : btn(
          "sync",
          connected ? "同步设备授权" : "尝试连接演示服务",
          connected ? "Refresh status" : "Connect demo server",
          "soft",
          "RefreshCw",
        )) +
        "<small>" +
        (connected
          ? t("已连接本地后端 · ", "Server connected · ") + s.id.slice(0, 8)
          : t("独立模式 · 可在本机模拟授权", "Local mode · simulation available")) +
        "</small></div>",
    );
  if (id === "checkout") {
    let svg = "";
    if (order?.token) {
      let q = qrcode(0, "M");
      q.addData(location.origin + "/activate/" + order.token);
      q.make();
      svg = '<div class="qr">' + q.createSvgTag(4, 4) + "</div>";
    }
    return panel(
      "模拟订单",
      "Demo order",
      '<div class="stack mid">' +
        (svg || '<div class="inset">' + I("Crown", 48, "#ec9b39") + "</div>") +
        "<h3>Mimo Plus · " +
        t("一年", "One year") +
        '</h3><p class="desc">' +
        (svg
          ? t(
              "同网络手机可扫码模拟激活，或直接在下方确认。若使用 localhost 请直接确认。",
              "Scan from the same LAN or confirm below. For localhost, confirm here.",
            )
          : t("本机模拟授权", "Local simulation")) +
        "</p><b>" +
        t("演示订单 · 无需付款", "Demo only · No charge") +
        "</b>" +
        btn("activate", "确认模拟开通", "Simulate payment") +
        "</div>",
    );
  }
}
async function api(route, payload = {}) {
  if (!online) throw Error("local");
  const ctrl = new AbortController(),
    id = setTimeout(() => ctrl.abort(), 3200);
  try {
    let res = await fetch("/api/" + route, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ device: s.id, ...payload }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw Error("unavailable");
    return await res.json();
  } finally {
    clearTimeout(id);
  }
}
async function sync(visible = false) {
  let device = s.id;
  try {
    let res = await api("bind");
    if (device !== s.id || typeof res.expires !== "number") return;
    connected = true;
    if (s.serverVip || res.expires > Date.now()) {
      s.vip = res.expires;
      s.serverVip = true;
      save();
    }
    if (modal === "checkout" && vip()) {
      openPanel("vip", "", true);
      toast(t("会员已同步", "Membership synced"));
    } else if (visible) toast(t("设备授权已同步", "Device synced"));
  } catch {
    connected = false;
    if (visible) toast(t("服务未连接，可继续本机演示", "Offline. Local demo available."));
  }
  if (visible || ["vip", "device", "checkout"].includes(modal)) refresh();
}
async function membership(a) {
  if (requesting) return;
  requesting = true;
  try {
    if (a === "order") {
      order = null;
      try {
        order = await api("order");
        connected = true;
      } catch {
        connected = false;
      }
      if (modal === "vip") openPanel("checkout");
      return;
    }
    let add = a === "activate";
    if ((add && order?.token) || (!add && connected)) {
      try {
        let r = await api(add ? "confirm" : "expire", { token: order?.token });
        s.vip = r.expires;
        s.serverVip = true;
      } catch {
        connected = false;
        s.vip = add ? Date.now() + 365 * 86400000 : 0;
        s.serverVip = false;
      }
    } else {
      s.vip = add ? Date.now() + 365 * 86400000 : 0;
      s.serverVip = false;
    }
    if (!add && s.skin === "gold") s.skin = "lilac";
    save();
    closeAll();
    render();
    openPanel("vip");
    toast(add ? t("已模拟开通", "Demo activated") : t("已模拟到期", "Expired"));
  } finally {
    requesting = false;
  }
}
function handleAccount(a, v) {
  switch (a) {
    case "copyURL":
      if (!navigator.clipboard) {toast(t("请手动复制网址","Select the address to copy"));return true;}
      navigator.clipboard.writeText(shareAddress()).then(()=>toast(t("已复制链接","Copied"))).catch(()=>toast(t("请手动复制网址","Copy manually")));
      return true;
    case "sync":
      sync(true);
      break;
    case "order":
    case "activate":
    case "expire":
      membership(a);
      break;
    case "theme":
      s.theme = s.theme === "light" ? "dark" : "light";
      break;
    case "lang":
      s.lang = v;
      break;
    case "period":
      param = v;
      break;
    case "deleteMood":
      if (confirm(t("删除这一条心情记录？", "Remove this mood?"))) s.moods.splice(+v, 1);
      break;
    case "clearJournal":
    case "clearRecent":
      if (confirm(t("确认清除？", "Clear records?"))) s[a === "clearRecent" ? "recent" : "moods"] = [];
      break;
    case "export": {
      let data = { ...s };
      for (let k of ["id", "vip", "serverVip", "alarms", "notified", "beforeSleep"]) delete data[k];
      let link = document.createElement("a");
      link.download = "Mimo-" + today() + ".json";
      link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      break;
    }
    case "restore":
      $("#restore").click();
      break;
    case "sample":
    case "reset": {
      let factory = a === "reset";
      if (
        !confirm(
          t(
            factory ? "清空进度、设备身份及导入音乐？" : "重置个人进度与设置？保留本地歌曲。",
            factory
              ? "Erase all progress and imported music?"
              : "Replace progress with sample? Imported songs stay.",
          ),
        )
      )
        break;
      if (factory) {
        db?.transaction("files", "readwrite").objectStore("files").clear();
        fileStore = [];
      }
      s = fresh(!factory);
      connected = false;
      resetRuntime();
      if (factory) openPanel("edit");
      sync();
      return true;
    }
    case "claim": {
      let x = achievements()[+v];
      if (!x.got && x.v >= x.max) {
        s.claimed.push(+v);
        s.energy += 20;
        log(x.name, 0, 20);
        toast(t("已领取 20 能量", "+20 energy"));
        ding();
      }
      break;
    }
    case "skin": {
      if (v === "gold" && !vip()) {
        openPanel("vip");
        return true;
      }
      if (v !== "gold" && !s.items.includes(v)) {
        if (s.energy < 50) {
          toast(t("还差一点能量，去完成任务吧", "Complete tasks for energy"));
          return true;
        }
        s.energy -= 50;
        s.items.push(v);
        log(t("兑换耳机", "Headphones"), 0, -50);
      }
      s.skin = v;
      toast(t("装扮已更新", "Equipped"));
      break;
    }
    default:
      return false;
  }
  save();
  refresh();
  return true;
}
function resetRuntime() {
  audio.pause();
  sleepEnd = 0;
  timer = null;
  pending = [];
  queue = [];
  listenSec = 0;
  save();
  loadAudio();
  go(0);
}
$("#restore").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    if (file.size > 3500000) throw Error();
    let o = JSON.parse(await file.text());
    if (o.version !== 1 || !Array.isArray(o.moods) || !Array.isArray(o.custom) || !o.done) throw Error();
    // Only load well-formed app data. Treat arbitrary user labels as plain text.
    function valid(x) {
      if (!x || typeof x !== "object") return typeof x !== "string" || !/[<>]/.test(x);
      return Object.entries(x).every(
        ([k, v]) => !["__proto__", "prototype", "constructor"].includes(k) && valid(v),
      );
    }
    if (
      !valid(o) ||
      !o.custom.every((a) => /^u[a-f0-9]{32}$/.test(a.id) && a.icon === "Star" && a.tone === 2) ||
      !o.moods.every((m) => Number.isInteger(m.i) && m.i >= 0 && m.i <= 8) ||
      !o.quotes.every((i) => Number.isInteger(i) && quotes()[i]) ||
      !["mint", "lilac", "peach", "gold"].includes(o.skin)
    )
      throw Error();
    for (let [k, v] of Object.entries(fresh()))
      if (k in o && (Array.isArray(v) !== Array.isArray(o[k]) || typeof o[k] !== typeof v))
        throw Error();
    if (!confirm(t("用备份覆盖当前进度？", "Replace progress?"))) return;
    const prev = s;
    try {
      s = { ...fresh(), ...o, id: s.id, vip: s.vip, serverVip: s.serverVip };
      home();
      profile();
      resetRuntime();
      toast(t("已恢复", "Restored"));
    } catch {
      s = prev;
      resetRuntime();
      throw Error();
    }
  } catch {
    toast(t("备份无效，请选择 Mimo 导出的 JSON 文件", "Invalid Mimo backup"));
  }
};
setInterval(() => {
  if (modal === "checkout" && connected && !requesting) sync();
}, 2200);
