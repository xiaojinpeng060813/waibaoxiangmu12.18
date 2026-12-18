// Local state and domain rules. No profile or journal data goes to the server.
const $ = (q) => document.querySelector(q),
  $$ = (q) => Array.from(document.querySelectorAll(q));
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const pad = (x) => String(x).padStart(2, "0"),
  dateKey = (d) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const now = () => new Date(),
  today = () => dateKey(now()),
  hm = () => pad(now().getHours()) + ":" + pad(now().getMinutes());
const shift = (n) => {
  let d = now();
  d.setDate(d.getDate() + n);
  return dateKey(d);
};
const key = "mimo.v1",
  uid = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) => v.toString(16).padStart(2, "0")).join(
      "",
    );
let persist = true;
function fresh(sample = true) {
  return {
    version: 1,
    id: uid(),
    lang: "zh",
    name: sample ? "小夏" : "",
    pet: "糯米",
    birth: sample ? "2004-08-16" : "",
    mbti: sample ? "INFP" : "",
    style: 0,
    skin: "lilac",
    scene: 0,
    theme: "light",
    bright: 100,
    motion: true,
    sound: true,
    vol: 62,
    quiet: false,
    record: true,
    hello: true,
    clock24: true,
    level: 1,
    xp: sample ? 90 : 0,
    energy: sample ? 80 : 0,
    started: today(),
    days: [today()],
    moods: [],
    history: [],
    claimed: [],
    items: ["lilac"],
    done: {},
    counts: {},
    water: 250,
    target: 1500,
    auto: false,
    vip: 0,
    custom: [],
    disabled: [],
    reminds: {},
    notified: {},
    likes: [],
    quotes: [],
    recent: [],
    track: "0",
    pos: 0,
    mode: 0,
    lists: [],
    sample,
    alarms: [],
    birthdayWish: "",
    seen: false,
  };
}
let s = fresh();
try {
  s = JSON.parse(localStorage.getItem(key)) || s;
} catch {
  persist = false;
}
let tab = 0,
  modal = "",
  param = "",
  backStack = [],
  timer = null,
  sleepEnd = 0,
  speech = "",
  pose = "",
  petHandle,
  drawer = false,
  day = today(),
  pending = [],
  fileStore = [],
  lastId = "",
  refreshVip = false;
const en = () => s.lang === "en",
  t = (cn, us) => (en() ? us : cn),
  A = (zh, us) => t(zh, us).split("|");
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    persist = false;
  }
};
function rollover() {
  if (!s.days.includes(today())) s.days.push(today());
  if (day !== today()) {
    day = today();
    pending = [];
    s.notified = {};
    render();
  }
  save();
}
const vip = () => s.vip > Date.now(),
  need = () => 80 + 20 * s.level,
  petName = () => esc(en() && s.pet === "糯米" ? "Mochi" : s.pet),
  nick = () => esc(en() && s.name === "小夏" ? "Summer" : s.name || t("朋友", "friend"));
const moods = () =>
  A(
    "开心|不错|平静|难过|烦躁|紧张|孤独|疲惫|迷茫",
    "Happy|Good|Calm|Sad|Upset|Anxious|Lonely|Tired|Unsure",
  );
const skins = () => A("星月紫|莓果粉|薄荷绿|蜜糖金", "Lilac|Berry|Mint|Honey");
const signs = () =>
  A(
    "摩羯|水瓶|双鱼|白羊|金牛|双子|巨蟹|狮子|处女|天秤|天蝎|射手",
    "Capricorn|Aquarius|Pisces|Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius",
  );
function zodiac() {
  let [, m, d] = s.birth.split("-").map(Number);
  return m
    ? signs()[(m - (d < [20, 19, 21, 20, 21, 22, 23, 23, 23, 24, 23, 22][m - 1] ? 1 : 0)) % 12] +
        t("座", "")
    : "";
}
const calendar = () =>
  now().toLocaleDateString(t("zh-CN", "en-US"), { month: "long", day: "numeric", weekday: "long" });
const signed = () => has("sign");
function streak() {
  let n = signed() ? 0 : 1,
    start = n;
  while (s.done[shift(-n)]?.includes("sign") && n < 9999) n++;
  return n - start;
}
function has(k) {
  return (s.done[today()] || []).includes(k);
}
function count(k) {
  return s.counts[k] || 0;
}
function tasks() {
  let names = A(
    "喝一杯水|起身活动一下|一分钟呼吸|记录心情|每日签到|专注时光|睡前放松|听歌三分钟|休息一下眼睛",
    "Drink water|Stretch break|Breathe · 1 min|Log a mood|Daily check-in|Focus session|Wind down|Listen · 3 min|Rest your eyes",
  );
  let main = ["water", "move", "breath", "mood", "sign", "focus", "sleep", "listen", "eyes"].map(
    (id, i) => ({
      id,
      name: names[i],
      xp: [10, 15, 10, 5, 5, 30, 15, 10, 5][i],
      icon: [
        "Droplet",
        "Dumbbell",
        "Wind",
        "Heart",
        "CalendarCheck",
        "Timer",
        "MoonStar",
        "Music",
        "Eye",
      ][i],
      tone: [1, 2, 3, 4, 0, 5, 0, 1, 3][i],
    }),
  );
  let n = Math.min(15, Math.ceil(s.target / s.water));
  if (s.multi)
    for (let j = 2; j <= n; j++) main.push({ ...main[0], id: "cup" + j, name: names[0] + " · " + j });
  return main.concat(s.custom);
}
const enabled = () => tasks().filter((a) => !s.disabled.includes(a.id)),
  task = (k) => tasks().find((a) => a.id === k),
  waterId = (k) => k === "water" || k.startsWith("cup");
function total() {
  return enabled().filter((a) => has(a.id)).length;
}
function log(label, v = 0, e = 0) {
  s.history.unshift({ day: today(), time: hm(), label, v, e });
  s.history.length = Math.min(s.history.length, 600);
  save();
}
function grant(k) {
  let a = task(k);
  if (!a || has(k) || s.disabled.includes(k)) return "";
  (s.done[today()] ??= []).push(k);
  s.counts[k] = count(k) + 1;
  if (waterId(k)) {
    s.ml ??= {};
    s.ml[today()] = (s.ml[today()] || 0) + s.water;
  }
  let xp = Math.floor(a.xp * (vip() ? 1.5 : 1));
  s.xp += xp;
  s.energy += a.xp;
  let lv = s.level;
  while (s.xp >= need()) {
    s.xp -= need();
    s.level++;
  }
  log(a.name, xp, a.xp);
  if (lv !== s.level) celebrate();
  return (
    (lv !== s.level ? t("升级啦！", "Level up! ") + "Lv." + s.level + " · " : "") +
    "+" +
    xp +
    " EXP  ⚡ +" +
    a.xp
  );
}
function achievements() {
  const rows = A(
    "初次相遇|迈出第一步|水滴收藏家|心情观察员|专注达人|七天之约|一起长大|旋律收藏家|深呼吸|星光守护者",
    "First hello|First step|Water lover|Reflect|Deep focus|A whole week|Growing up|Music fan|Breathe|Starlight",
  );
  return [
    [1, 1],
    [Object.values(s.counts).reduce((a, b) => a + b, 0), 1],
    [
      Object.keys(s.counts)
        .filter(waterId)
        .reduce((a, b) => a + count(b), 0),
      30,
    ],
    [s.moods.length, 7],
    [count("focus"), 10],
    [streak(), 7],
    [s.level, 2],
    [s.likes.length, 3],
    [count("breath"), 5],
    [s.level, 10],
  ].map(([v, max], i) => ({ v, max, name: rows[i], i, got: s.claimed.includes(i) }));
}
function sceneId() {
  return s.auto
    ? now().getHours() < 6 || now().getHours() > 18
      ? 2
      : now().getHours() < 16
        ? 1
        : 0
    : s.scene;
}
function skin() {
  return s.skin === "gold" && !vip() ? "lilac" : s.skin;
}
function pic(p = "", z = 0, style = skin()) {
  return (
    '<img class="pixel" ' +
    (z ? 'width="' + z + '" ' : "") +
    'alt="" src="' +
    cat(style, p || "idle", false, s.level >= 2) +
    '">'
  );
}
function hash(str) {
  return [...str].reduce((v, c) => (v * 31 + c.charCodeAt(0)) >>> 0, 7);
}
