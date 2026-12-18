const audio = $("#audio");
const playing = () => !audio.paused && !audio.ended;
const tracks = () =>
  A("星夜漫游|云端来信|窗边细雨|潮汐之间", "Starry walk|Sky letters|Window rain|Slow tide")
    .map((name, i) => ({
      id: String(i),
      name,
      artist: ["Mimo · Dream Pop", "Mimo · Soft Keys", "Mimo · Rain", "Mimo · Waves"][i],
      url: sources[i],
      art: [2, 0, 2, 1][i],
    }))
    .concat(fileStore);
const track = () => tracks().find((a) => a.id === s.track) || tracks()[0];
function cover(a, cls = "cover") {
  return '<img alt="" class="pixel ' + cls + '" src="' + landscape(a.art) + '">';
}
function controls() {
  let play = playing(),
    mode = s.mode;
  return (
    '<div class="controls">' +
    ib("shuffle", "Shuffle", "随机播放", "Shuffle", mode === 3 ? "purple" : "muted", 18) +
    B("prev", I("SkipBack", 21, "currentColor", "currentColor"), "", t("上一首", "Previous")) +
    B(
      "play",
      I(play ? "Pause" : "Play", 22, "white", "white"),
      "play",
      play ? t("暂停", "Pause") : t("播放", "Play"),
    ) +
    B("next", I("SkipForward", 21, "currentColor", "currentColor"), "", t("下一首", "Next")) +
    ib(
      "repeat",
      mode === 2 ? "Repeat1" : "Repeat",
      "切换循环",
      "Repeat",
      mode === 2 || mode === 1 ? "purple" : "muted",
      19,
    ) +
    "</div>"
  );
}
function seek() {
  return (
    '<div class="row seek"><span class="elapsed">0:00</span><input type="range" aria-label="' +
    t("播放进度", "Seek") +
    '" data-slider="seek" min="0" max="1000" value="0"><span class="duration">0:00</span></div>'
  );
}
function mini() {
  let a = track();
  return (
    '<section class="card mini">' +
    B("player", cover(a) + textBlock(esc(a.name), a.artist), "miniTitle") +
    heart("like:" + a.id, s.likes.includes(a.id)) +
    seek() +
    controls() +
    "</section>"
  );
}
const format = (sec) => Math.floor(sec / 60) + ":" + pad(Math.floor(sec % 60));
function updateMedia() {
  let v = audio.currentTime,
    d = audio.duration || 0;
  $$(".elapsed").forEach((x) => (x.textContent = format(v)));
  $$(".duration").forEach((x) => (x.textContent = format(d)));
  $$("[data-slider=seek]").forEach((x) => {
    x.value = d ? (v / d) * 1000 : 0;
    paint(x);
  });
}
function paint(x) {
  x.style.setProperty("--pct", (x.value / x.max) * 100 + "%");
}
let queue = [],
  listenSec = 0,
  db,
  search = "",
  listTab = "all";
const slider = (k, label, value) =>
  '<div class="row">' +
  (k === "vol" ? I("Volume2") : I("Sun")) +
  '<input type="range" data-slider="' +
  k +
  '" value="' +
  value +
  '" min="' +
  (k === "bright" ? 45 : 0) +
  '" max="100" aria-label="' +
  label +
  '"><small id="' +
  k +
  'Value">' +
  value +
  "%</small></div>";
const modes = () => A("顺序播放|列表循环|单曲循环|随机播放", "In order|Repeat list|Repeat one|Shuffle");
function fileTrack(row) {
  return {
    id: row.id,
    name: row.name,
    artist: t("本地导入", "Imported"),
    url: URL.createObjectURL(row.file || new Blob([row.bytes], { type: row.type })),
    art: hash(row.name) % 3,
  };
}
function loadDb() {
  try {
    const req = indexedDB.open("mimo-audio", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files", { keyPath: "id" });
    req.onsuccess = () => {
      db = req.result;
      const all = db.transaction("files").objectStore("files").getAll();
      all.onsuccess = () => {
        fileStore.push(...all.result.map(fileTrack));
        if (track().id !== lastId && !playing()) loadAudio(false, s.pos);
        refresh();
      };
    };
  } catch {}
}
function loadAudio(play = false, pos = 0) {
  let a = track();
  lastId = a.id;
  audio.src = a.url;
  audio.volume = s.vol / 100;
  if (pos > 0) audio.currentTime = pos;
  if (play) startAudio();
}
function startAudio() {
  audio.play().catch((e) => {
    if (e.name !== "AbortError") toast(t("请轻点播放，或选择其他音频", "Tap play or try another track"));
  });
}
function setTrack(id, play = true) {
  if (!tracks().some((x) => x.id === id)) return;
  s.track = id;
  s.pos = 0;
  save();
  loadAudio(play);
  mediaChanged();
}
function advance(step, ended = false) {
  let q = queue.filter((k) => tracks().some((x) => x.id === k));
  if (!q.includes(lastId)) q = tracks().map((x) => x.id);
  let i = q.indexOf(lastId),
    n = q.length;
  if (ended && s.mode === 2) {
    audio.currentTime = 0;
    startAudio();
    return;
  }
  if (ended && s.mode === 0 && i === n - 1) {
    audio.currentTime = 0;
    refresh();
    return;
  }
  if (s.mode === 3 && n > 1) step = 1 + ~~(Math.random() * (n - 1));
  setTrack(q[(i + step + n) % n]);
}
audio.onended = () => advance(1, true);
function mediaChanged() {
  if (modal && !["player", "library", "noise", "favorites"].includes(modal)) {
    render();
    document.body.classList.add("lock");
  } else refresh();
}
audio.onplaying = () => {
  s.recent = [lastId, ...s.recent.filter((x) => x !== lastId)].slice(0, 50);
  save();
  mediaChanged();
};
audio.onpause = () => {
  if (!audio.ended) mediaChanged();
};
audio.ontimeupdate = audio.onloadedmetadata = updateMedia;
audio.onerror = () => toast(t("音频无法解码，请换一首试试", "Unsupported audio. Try another file."));
function musicTick() {
  if (!playing()) return;
  if (++listenSec % 5 === 0) {
    s.pos = audio.currentTime;
    save();
  }
  if (listenSec >= 180 && !has("listen")) {
    let msg = grant("listen");
    if (msg) {
      toast(msg);
      refresh();
    }
  }
}
window.addEventListener("pagehide", () => {
  if (lastId === s.track) {
    s.pos = audio.currentTime;
    save();
  }
});
function displayed() {
  let list = tracks();
  if (modal === "noise") return list.slice(2, 4);
  if (modal === "favorites" || listTab === "likes") list = list.filter((a) => s.likes.includes(a.id));
  else if (listTab === "recent")
    list = s.recent.map((id) => list.find((a) => a.id === id)).filter(Boolean);
  else if (listTab === "list") list = s.lists.map((id) => list.find((a) => a.id === id)).filter(Boolean);
  if (modal === "favorites") return list;
  return list.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()));
}
function rows() {
  return (
    displayed()
      .map(
        (a) =>
          '<div class="line row">' +
          B(
            "song:" + a.id,
            cover(a) + textBlock(esc(a.name), a.artist),
            "grow miniTitle " + (a.id === lastId ? "purple" : ""),
          ) +
          heart("like:" + a.id, s.likes.includes(a.id)) +
          ib("moreSong:" + a.id, "Ellipsis", "歌曲选项", "Track options", "round") +
          "</div>",
      )
      .join("") ||
    '<p class="inset sub mid">' +
      t("这里暂时没有歌曲。点歌曲旁的 ··· 可加入歌单。", "No tracks. Use ··· to add a song.") +
      "</p>"
  );
}
function audioPanel(id, v) {
  let a = track();
  if (id === "player")
    return panel(
      "正在播放",
      "Now playing",
      '<div class="stack mid"><div class="artPanel album">' +
        cover(a, "land") +
        pic(playing() ? "music" : "idle") +
        '</div><div class="row">' +
        textBlock(esc(a.name), a.artist) +
        heart("like:" + a.id, s.likes.includes(a.id)) +
        "</div>" +
        seek() +
        controls() +
        "<small>" +
        modes()[s.mode] +
        "</small>" +
        slider("vol", t("音量", "Volume"), s.vol) +
        '<div class="duo">' +
        btn("library", "音乐库", "Library", "soft", "ListMusic") +
        btn("sleep", "定时关闭", "Sleep timer", "soft", "Moon") +
        "</div></div>",
    );
  if (id === "noise")
    return panel(
      "自然声景",
      "Soundscapes",
      '<div class="stack">' +
        rows() +
        '<p class="sub">' +
        t("选择后自动单曲循环，可设置停止时间。", "Select a sound for continuous playback.") +
        "</p>" +
        btn("sleep", "睡眠定时", "Sleep timer", "soft", "MoonStar") +
        "</div>",
    );
  if (id === "library")
    return panel(
      "音乐库",
      "Library",
      '<div class="stack">' +
        btn("import", "导入本地音乐", "Import music", "soft", "Plus") +
        '<input type="search" placeholder="' +
        t("搜索曲名", "Search songs") +
        '" id="search" value="' +
        esc(search) +
        '"><div class="pager">' +
        A("全部|收藏|最近|歌单", "All|Liked|Recent|Playlist")
          .map((n, i) => {
            let k = ["all", "likes", "recent", "list"][i];
            return B("list:" + k, n, k === listTab ? "chosen" : "");
          })
          .join("") +
        '</div></div><div id="songs">' +
        rows() +
        '</div><small class="space">' +
        t(
          "音乐只保存在本浏览器。内置两首原创短曲及两段合成环境音。",
          "Local to this browser. Two original tracks and two synthesized soundscapes included.",
        ) +
        "</small>",
    );
  if (id === "moreSong") {
    let x = tracks().find((a) => a.id === v),
      added = s.lists.includes(v);
    return panel(
      "歌曲选项",
      "Track options",
      '<div class="stack"><h3>' +
        esc(x?.name) +
        "</h3>" +
        btn(
          "playlist:" + v,
          added ? "从歌单移除" : "加入我的歌单",
          added ? "Remove from playlist" : "Add to playlist",
          "soft",
          "ListPlus",
        ) +
        (v.length > 3
          ? btn("deleteSong:" + v, "删除导入的歌曲", "Delete import", "warning", "Trash2")
          : "") +
        "</div>",
    );
  }
  if (id === "sleep")
    return panel(
      "睡眠与定时关闭",
      "Sleep timer",
      '<div class="stack">' +
        petCard("sleep") +
        '<div class="inset mid"><b id="sleepLeft">' +
        t("选择音乐与停止时间", "Choose audio and duration") +
        "</b><small>" +
        t("计时中暂停任务提醒。请保持页面打开。", "Mutes reminders while running. Keep the page open.") +
        '</small></div><form id="sleepForm" class="stack">' +
        select(
          t("播放内容", "Audio"),
          "song",
          [...tracks().map((x) => x.name), t("保持安静", "Silence")],
          tracks().indexOf(a) < 0
            ? Math.max(
                0,
                tracks().findIndex((x) => x.id === a.id),
              )
            : 0,
        ) +
        field(
          t("分钟（可输入 0.1 演示 6 秒）", "Minutes (0.1 for 6s demo)"),
          "minutes",
          15,
          'required type="number" min="0.1" max="600" step="0.1"',
        ) +
        '<button class="primary btn">' +
        t("开始定时", "Start timer") +
        "</button></form>" +
        (sleepEnd ? btn("stopSleep", "结束睡眠模式", "End sleep mode", "soft") : "") +
        "</div>",
    );
}
function handleAudio(a, v) {
  switch (a) {
    case "play":
      if (playing()) audio.pause();
      else startAudio();
      break;
    case "prev":
      advance(-1);
      break;
    case "next":
      advance(1);
      break;
    case "song":
      queue = displayed().map((x) => x.id);
      s.mode = modal === "noise" ? 2 : s.mode === 2 ? 0 : s.mode;
      setTrack(v);
      openPanel(
        "player",
        "",
        backStack.some((x) => x[0] === "player"),
      );
      break;
    case "repeat":
    case "shuffle":
      s.mode = a === "shuffle" ? (s.mode === 3 ? 0 : 3) : (s.mode + 1) % 3;
      save();
      refresh();
      toast(modes()[s.mode]);
      break;
    case "like":
    case "playlist": {
      let arr = a === "like" ? s.likes : s.lists,
        i = arr.indexOf(v);
      i < 0 ? arr.push(v) : arr.splice(i, 1);
      save();
      if (a === "playlist") back();
      refresh();
      toast(i < 0 ? t("已添加", "Added") : t("已移除", "Removed"));
      break;
    }
    case "list":
      listTab = v;
      search = "";
      draw();
      break;
    case "library":
      search = "";
      listTab = "all";
      return false;
    case "import":
      $("#files").click();
      break;
    case "deleteSong": {
      if (!confirm(t("确认从演示曲库移除？原文件不受影响。", "Remove from this library?"))) break;
      let x = fileStore.find((f) => f.id === v);
      if (v === lastId) setTrack("0", false);
      if (x) URL.revokeObjectURL(x.url);
      fileStore = fileStore.filter((f) => f.id !== v);
      for (let k of ["likes", "recent", "lists"]) s[k] = s[k].filter((i) => i !== v);
      db?.transaction("files", "readwrite").objectStore("files").delete(v);
      save();
      back();
      refresh();
      break;
    }
    case "stopSleep":
      endSleep(false);
      closeAll();
      break;
    default:
      return false;
  }
  return true;
}
function endSleep(award = true) {
  sleepEnd = 0;
  audio.pause();
  s.mode = s.beforeSleep ?? 0;
  delete s.beforeSleep;
  let msg = award ? grant("sleep") : "";
  save();
  refresh();
  toast(msg || t("睡眠模式已结束", "Sleep ended"));
}
$("#files").onchange = async (e) => {
  let n = 0;
  for (let f of e.target.files) {
    if (!f.size || (!f.type.startsWith("audio/") && !/\.(mp3|wav|ogg|flac|m4a)$/i.test(f.name)))
      continue;
    let row = { file: f, id: uid(), name: f.name.replace(/\.[^.]+$/, "") };
    fileStore.push(fileTrack(row));
    n++;
    if (db) {
      // WebKit private contexts may refuse IndexedDB transactions containing File objects.
      try {
        const bytes = await f.arrayBuffer();
        const tx = db.transaction("files", "readwrite");
        tx.onabort = () =>
          toast(t("浏览器未能保存，这首歌仅本次可用", "Unable to persist. Session only."));
        tx.objectStore("files").put({ id: row.id, name: row.name, type: f.type, bytes });
      } catch {
        toast(t("本次会话可用", "Session only"));
      }
    }
  }
  e.target.value = "";
  listTab = "all";
  search = "";
  draw();
  toast((db ? t("已导入 ", "Imported ") : t("本次会话导入 ", "Session only ")) + n);
};
document.addEventListener("input", (e) => {
  let x = e.target,
    k = x.dataset.slider;
  if (x.id === "search") {
    search = x.value;
    $("#songs").innerHTML = rows();
    return;
  }
  if (!k) return;
  paint(x);
  if (k === "seek") {
    if (audio.duration) audio.currentTime = (x.value * audio.duration) / 1000;
    return;
  }
  s[k] = +x.value;
  save();
  $("#" + k + "Value").textContent = x.value + "%";
  if (k === "vol") audio.volume = s.vol / 100;
  if (k === "bright") document.documentElement.style.setProperty("--brightness", s.bright / 100);
});
