const I = (name, size = 21, color = "currentColor", fill = "none") =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" stroke="' +
  color +
  '" fill="' +
  fill +
  '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name] +
  "</svg>";
function B(action, html, cls = "", label = "", attrs = "") {
  return (
    '<button type="button" class="' +
    cls +
    '" data-act="' +
    esc(action) +
    '" ' +
    (label ? 'aria-label="' + esc(label) + '" title="' + esc(label) + '" ' : "") +
    attrs +
    ">" +
    html +
    "</button>"
  );
}
const btn = (a, z, x, c = "primary", ic = "") => B(a, (ic ? I(ic, 18) : "") + t(z, x), c + " btn");
const ib = (a, ic, z, x, c = "round", size = 20) => B(a, I(ic, size), c, t(z, x));
const heart = (a, on) =>
  B(
    a,
    I("Heart", 22, "currentColor", on ? "currentColor" : "none"),
    on ? "heart" : "muted",
    on ? t("取消收藏", "Unlike") : t("收藏", "Like"),
  );
const bar = (x, y) =>
  '<div class="bar"><i style="width:' + Math.min(100, (100 * x) / Math.max(1, y)) + '%"></i></div>';
const bolt = I("Zap", 17, "#ed9b26", "#ffc14b");
function tile(ic, i = 0) {
  let [bg, ink, fill] = [
    ["#eee8ff", "#8154e6", "#bba8ff"],
    ["#e0f2ff", "#328de7", "#78caff"],
    ["#fff0db", "#ef8b26", "#ffc777"],
    ["#dcf7eb", "#22a788", "#8de2c8"],
    ["#ffe8ef", "#ef6e91", "#ffabc0"],
    ["#e4eeff", "#5276e4", "#a9c8ff"],
  ][i];
  return '<span class="tile" style="background:' + bg + '">' + I(ic, 25, ink, fill) + "</span>";
}
const textBlock = (title, sub = "") =>
  '<span class="grow text"><b class="clip title">' +
  title +
  "</b>" +
  (sub ? '<small class="clip">' + sub + "</small>" : "") +
  "</span>";
const line = (a, ic, title, sub = "", i = 0, tail = "") =>
  B(a, tile(ic, i) + textBlock(title, sub) + (tail || I("ChevronRight", 17, "var(--mut)")), "line");
const head = (title, extra = "") => '<div class="between"><h2>' + title + "</h2>" + extra + "</div>";
const more = (a, title) => B(a, title + I("ChevronRight", 15), "link");
function taskRow(a) {
  return B(
    "do:" + a.id,
    tile(a.icon, a.tone) +
      textBlock(esc(a.name), bolt + " " + a.xp + " " + t("能量", "energy")) +
      '<span class="check">' +
      (has(a.id) ? I("Check", 17) : "") +
      "</span>",
    "task " + (has(a.id) ? "done" : ""),
  );
}
function greeting() {
  let h = now().getHours();
  return h < 6
    ? t("夜深了", "Still up")
    : h < 12
      ? t("早上好", "Morning")
      : h < 18
        ? t("下午好", "Hello")
        : t("晚上好", "Evening");
}
function petPose() {
  return pose || (sleepEnd ? "sleep" : playing() ? "music" : "idle");
}
function phrase() {
  return (
    speech ||
    (!s.hello
      ? "♡"
      : s.birth.slice(5) === today().slice(5)
        ? t("生日快乐，许个愿吧！", "Happy birthday!")
        : sleepEnd
          ? t("晚安，做个好梦", "Sleep tight")
          : playing()
            ? t("和你一起听歌真好", "Our favorite song!")
            : A(
                "今天也有我陪你呀|等到你啦，击个掌！|先做一件小事吧|我就在这里|今天也一起加油！",
                "Right here with you|High five, friend!|One small step|Here with you|We’ve got this!",
              )[s.style])
  );
}
function hero() {
  return (
    '<section class="hero"><img class="land pixel" alt="" src="' +
    landscape(sceneId()) +
    '"><div class="tint"></div><div class="welcome"><p>' +
    calendar() +
    "</p><h1>" +
    greeting() +
    t("，", ", ") +
    nick() +
    "</h1></div>" +
    ib("scenes", "Image", "更换场景", "Scene", "round glass sceneSwitch") +
    [12, 31, 67, 86]
      .map(
        (x, i) =>
          '<span class="twinkle" style="left:' +
          x +
          "%;top:" +
          [56, 36, 50, 34][i] +
          "%;animation-delay:-" +
          i * 0.7 +
          's">✦</span>',
      )
      .join("") +
    '<div class="heroPet">' +
    B(
      "pet",
      '<span id="words">' + phrase() + "</span> " + I("Heart", 16, "#f57891", "#f57891"),
      "bubble",
    ) +
    B("pat", pic(petPose()), "petBtn " + (playing() ? "musicPet" : ""), t("摸摸", "Pet ") + petName()) +
    "</div>" +
    B(
      "growth",
      I("Star", 17, "#ffdb6c", "#ffdb6c") + petName() + " <b>Lv." + s.level + "</b>",
      "lv glass " + (vip() ? "shine" : ""),
    ) +
    ib("pet", "PawPrint", "伙伴互动", "My companion", "round heroAction glass") +
    "</section>"
  );
}
function home() {
  let list = enabled(),
    show = list
      .filter((a) => !has(a.id))
      .concat(list.filter((a) => has(a.id)))
      .slice(0, 4);
  return (
    '<main class="home">' +
    hero() +
    '<section class="card moodCard">' +
    head(t("现在心情怎么样？", "How are you feeling?"), more("moods", t("更多心情", "More"))) +
    '<div class="faces">' +
    moods()
      .slice(0, 5)
      .map((x, i) => B("feel:" + i, face(i) + x))
      .join("") +
    "</div></section>" +
    '<section class="card sideTasks">' +
    head(
      t("今日任务", "Today") + '<span class="purple count">' + total() + " / " + list.length + "</span>",
      more("tasks", t("全部", "View all")),
    ) +
    bar(total(), list.length) +
    show.map(taskRow).join("") +
    (!list.length ? btn("manage", "管理任务", "Edit tasks") : "") +
    "</section>" +
    mini() +
    "</main>"
  );
}
function explore() {
  let tools = A(
    "音乐播放|白噪音|睡眠模式|呼吸训练|每日任务|专注模式|答案之书|每日一签",
    "Music|Soundscapes|Sleep|Breathe|Daily tasks|Focus|Book of Answers|Daily card",
  );
  let notes = A(
    "曲库与收藏|细雨与海浪|伴你入眠|跟随节奏放松|自定义提醒|开启番茄钟|寻找一点灵感|今天的关键词",
    "Songs & likes|Rain and waves|Wind down|Find your rhythm|Custom reminders|Pomodoro timer|Find inspiration|Your word today",
  );
  return (
    '<main class="stack gap"><div class="between"><h1>' +
    t("功能", "Explore") +
    "</h1>" +
    ib("manage", "SlidersHorizontal", "任务管理", "Manage tasks") +
    "</div>" +
    B(
      "tasks",
      '<div class="grow text"><h2>' +
        t("今日小目标", "Today’s goals") +
        " · " +
        total() +
        "/" +
        enabled().length +
        "</h2><p>" +
        t("每一件小事，都在为", "Grow together with ") +
        petName() +
        t("积攒能量。", ".") +
        "</p>" +
        bar(total(), enabled().length) +
        "</div>" +
        pic("happy", 109),
      "banner",
    ) +
    '<div class="tools">' +
    tools
      .map((z, i) =>
        B(
          ["library", "noise", "sleep", "breath", "tasks", "focus", "book", "daily"][i],
          tile(
            [
              "Headphones",
              "CloudRain",
              "MoonStar",
              "Wind",
              "CalendarCheck",
              "Timer",
              "BookOpen",
              "Sparkles",
            ][i],
            [0, 1, 5, 3, 2, 4, 0, 2][i],
          ) + textBlock(z, notes[i]),
          "card tool",
        ),
      )
      .join("") +
    "</div>" +
    mini() +
    "</main>"
  );
}
function profile() {
  return (
    '<main class="stack gap"><div class="between"><h1>' +
    t("我的", "Me") +
    "</h1>" +
    ib("drawer", "Menu", "设置与管理", "Settings", "round", 24) +
    '</div><div class="account"><section class="card stack">' +
    B(
      "edit",
      '<span class="profilePet">' +
        pic("", 73) +
        "</span>" +
        textBlock(
          nick(),
          [s.mbti, zodiac()].filter(Boolean).join(" · ") || t("完善个人资料", "Edit profile"),
        ) +
        I("Pencil", 18),
      "row",
    ) +
    B(
      "growth",
      "<b>Lv." +
        s.level +
        " · " +
        t("星光守护员", "Starkeeper") +
        "</b><small>" +
        s.xp +
        " / " +
        need() +
        " EXP</small>",
      "between space",
    ) +
    bar(s.xp, need()) +
    '<div class="metrics">' +
    [s.days.length, s.energy, streak()]
      .map((v, i) =>
        B(
          ["growth", "shop", "sign"][i],
          "<b>" +
            v +
            "</b><small>" +
            A("陪伴天数|能量余额|连续签到", "Days|Energy|Streak")[i] +
            "</small>",
        ),
      )
      .join("") +
    "</div>" +
    btn(
      "sign",
      signed() ? "今天已签到" : "签到领能量",
      signed() ? "Checked in" : "Check in",
      signed() ? "soft" : "primary",
      "CalendarCheck",
    ) +
    B(
      "vip",
      I("Crown", 24, "#f7b341", "#ffdc7b") +
        textBlock(
          "Mimo Plus",
          vip()
            ? t("会员生效中 · 1.5 倍成长", "Active · 1.5× XP")
            : t("会员体验 · 演示", "Try membership · Demo"),
        ) +
        I("ChevronRight", 17),
      "vipBox",
    ) +
    "</section>" +
    '<section class="card">' +
    [
      ["achieve", "Trophy", "我的成就", "Achievements", 2],
      ["shop", "Gift", "奖励中心", "Reward shop", 4],
      ["wear", "Shirt", "宠物装扮", "Wardrobe", 0],
      ["growth", "ChartColumn", "成长记录", "Growth log", 1],
      ["journal", "BookHeart", "心情日记", "Mood journal", 3],
      ["favorites", "Heart", "我的收藏", "Favorites", 4],
    ]
      .map(([a, ic, z, x, i]) => line(a, ic, t(z, x), "", i))
      .join("") +
    "</section></div></main>"
  );
}
function render() {
  document.documentElement.lang = en() ? "en" : "zh-CN";
  document.body.className =
    (s.theme === "dark" ? "night " : "") + (!s.motion ? "still " : "") + (s.large ? "large " : "");
  document.documentElement.style.setProperty("--brightness", s.bright / 100);
  $("#app").innerHTML =
    '<div class="container"><header class="between">' +
    B("tab:0", "<i>" + I("PawPrint", 25, "white", "white") + "</i>Mimo", "logo") +
    '<div class="row right">' +
    B("shop", bolt + s.energy, "pill", t("奖励中心", "Rewards")) +
    ib("alerts", "Bell", "消息", "Notifications", "round " + (!s.seen ? "ping" : "")) +
    B("edit", pic(), "round avatar", t("生成专属伙伴", "Personalize")) +
    "</div></header>" +
    [home, explore, profile][tab]() +
    "</div><nav>" +
    A("首页|功能|我的", "Home|Explore|Me")
      .map((label, i) =>
        B("tab:" + i, I(["Home", "LayoutGrid", "UserRound"][i], 22) + label, tab === i ? "active" : ""),
      )
      .join("") +
    '</nav><div id="running"></div>';
  updateMedia();
  tick();
}
