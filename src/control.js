let toastTimer = 0;
function toast(msg) {
  if (!msg) return;
  let node = $("#toast");
  node.textContent = msg;
  node.className = "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (node.className = ""), 2700);
}
function openPanel(id, v = "", swap = false) {
  if (modal && !swap) backStack.push([modal, param, $(".content")?.scrollTop || 0]);
  modal = id;
  param = v;
  draw();
}
function closeAll() {
  modal = "";
  param = "";
  backStack = [];
  $("#shade").innerHTML = "";
  document.body.classList.remove("lock");
  $("#app").inert = false;
}
function back() {
  if (!backStack.length || modal === "drawer") {
    closeAll();
    return;
  }
  let [id, v, y] = backStack.pop();
  modal = id;
  param = v;
  draw(y);
}
const panel = (zh, us, body) => [t(zh, us), body];
function draw(y = 0) {
  if (!modal) return;
  let [title, html] =
    commonPanel(modal, param) ||
    audioPanel(modal, param) ||
    toolPanel(modal, param) ||
    accountPanel(modal, param);
  const isDrawer = modal === "drawer";
  let root = $("#shade");
  root.className = isDrawer ? "drawer" : "";
  root.innerHTML =
    '<section class="dialog" role="dialog" aria-modal="true" aria-label="' +
    esc(title) +
    '"><div class="topline">' +
    (backStack.length && !isDrawer ? ib("back", "ChevronLeft", "返回", "Back") : "") +
    '<h2 class="grow">' +
    title +
    "</h2>" +
    ib("close", "X", "关闭", "Close") +
    '</div><div class="content">' +
    html +
    "</div></section>";
  document.body.classList.add("lock");
  $("#app").inert = true;
  $(".content").scrollTop = y;
  $$("input[type=range]").forEach(paint);
  updateMedia();
  updateTimer();
}
function refresh() {
  let y = $(".content")?.scrollTop || 0;
  render();
  draw(y);
}
function go(i) {
  closeAll();
  tab = Number(i);
  render();
  window.scrollTo(0, 0);
}
function cheer(msg, p = "happy") {
  clearTimeout(petHandle);
  pose = p;
  speech = msg;
  let img = $(".petBtn img");
  if (img) {
    img.src = cat(skin(), p, false, s.level >= 2);
    $("#words").textContent = msg;
    img.classList.remove("jump");
    void img.offsetWidth;
    img.classList.add("jump");
  }
  petHandle = setTimeout(() => {
    pose = speech = "";
    if ($(".petBtn img")) {
      $(".petBtn img").src = cat(skin(), petPose(), false, s.level >= 2);
      $("#words").textContent = phrase();
    }
  }, 3200);
}
function tick() {
  if (typeof updateTimer === "function") updateTimer();
}
function commonPanel(id, v) {
  if (id === "scenes")
    return panel(
      "选择场景",
      "Scene",
      '<div class="stack">' +
        A("暮色花海|晴空湖畔|静谧星夜", "Twilight|Blue lake|Moonlight")
          .map((n, i) =>
            B(
              "scene:" + i,
              '<img class="pixel" alt="" style="width:100%;max-width:none;height:88px;object-position:50% 38%" src="' +
                landscape(i) +
                '">' +
                n,
              "choice " + (!s.auto && s.scene === i ? "chosen" : ""),
            ),
          )
          .join("") +
        toggle("auto", t("随本地时间切换", "Auto by local time")) +
        "</div>",
    );
  if (id === "pet" || id === "born")
    return panel(
      id === "pet" ? "我的伙伴" : "你好，新朋友",
      id === "pet" ? "Companion" : "Hello, friend",
      '<div class="stack">' +
        petCard("happy") +
        '<div class="inset mid"><h3>' +
        nick() +
        t("，我叫", ", I’m ") +
        petName() +
        "！</h3><p>" +
        styles()[s.style] +
        t(" · 我最喜欢和你一起听歌了。", " · Let’s share a song.") +
        '</p></div><div class="duo">' +
        btn("hug", "抱一抱", "Hug", "soft", "Heart") +
        btn("edit", "生成专属伙伴", "Personalize", "soft", "WandSparkles") +
        "</div>" +
        btn("home", "回到首页", "Go home") +
        "</div>",
    );
  if (id === "alerts")
    return panel(
      "消息中心",
      "Notifications",
      '<div class="stack"><div class="inset">' +
        head(t("欢迎来到 Mimo", "Welcome to Mimo")) +
        "<p>" +
        t(
          "点右上角头像，生成你的专属伙伴。先听一首歌，再选个心情。",
          "Tap your avatar to personalize. Start a track and tell me how you feel.",
        ) +
        "</p></div>" +
        btn("edit", "创建个人画像", "Personalize") +
        btn("manage", "管理提醒", "Manage reminders", "soft") +
        historyList(5) +
        "</div>",
    );
  if (id === "edit") {
    let options = [
      "",
      ...["I", "E"].flatMap((a) =>
        ["N", "S"].flatMap((b) => ["F", "T"].flatMap((c) => ["J", "P"].map((d) => a + b + c + d))),
      ),
    ];
    return panel(
      "生成专属伙伴",
      "Personalize",
      '<form id="profile" class="stack">' +
        '<div class="inset row">' +
        pic("happy", 67) +
        "<small>" +
        t(
          "根据生日和人格匹配配色，互动由你选择。可跳过任意资料，成长记录会保留。",
          "Birthday and type suggest a color. Optional details stay here. Progress is kept.",
        ) +
        '</small></div><div class="duo">' +
        field(t("你的昵称", "Nickname"), "name", s.name, 'maxlength="10"') +
        field(t("伙伴名字", "Pet name"), "pet", s.pet, 'maxlength="8"') +
        '</div><div class="duo">' +
        field(
          t("生日", "Birthday"),
          "birth",
          s.birth,
          'type="date" min="1900-01-01" max="' + today() + '"',
        ) +
        select(
          "MBTI",
          "mbti",
          options.map((x) => x || t("跳过", "Skip")),
          options.indexOf(s.mbti),
        ) +
        "</div>" +
        select(t("陪伴风格", "Personality"), "style", styles(), s.style) +
        select(
          t("耳机配色", "Headphones"),
          "skin",
          [t("根据画像匹配", "Personal match"), ...skins().slice(0, 3)],
          0,
        ) +
        select(
          t("习惯偏好", "Habit goals"),
          "goal",
          A(
            "保留当前任务|喝水与运动|学习与专注|情绪与放松|全部任务",
            "Keep current|Hydrate & move|Study & focus|Mood & rest|All goals",
          ),
          0,
        ) +
        '<button class="primary btn">' +
        I("Sparkles", 19) +
        t("生成我的伙伴", "Meet my companion") +
        "</button></form>",
    );
  }
  if (id === "moods")
    return panel(
      "现在心情怎么样？",
      "How are you?",
      '<div class="trio">' +
        moods()
          .map((x, i) => B("feel:" + i, face(i) + x, "choice"))
          .join("") +
        "</div>",
    );
  if (id === "feeling") {
    let i = +v,
      lines = A(
        "把这一刻存起来，以后我们可以一起回味。|今天有哪件小事让你笑了一下？|就这样安静坐一会儿也很好。|难过的时候，可以不用急着好起来。给你一个拥抱。|先放下手里的事，陪我听一小段海浪吧。|把肩膀放松一点，我们慢慢呼吸。|我陪你待一会儿。也可以给想念的人发条消息。|先休息一下，剩下的可以晚一点再做。|先不急着选答案，试试看从另一个角度想想。",
        "Let’s keep this bright moment.|What made you smile today?|A quiet moment is plenty.|Take your time. Here’s a little hug.|Pause and hear the waves with me.|Relax your shoulders. One breath at a time.|I’ll stay. Maybe message someone you miss.|Rest a while. The rest can wait.|Give the question a little more room.",
      );
    return panel(
      moods()[i],
      moods()[i],
      '<div class="stack mid">' +
        petCard(i < 3 ? "happy" : "hug") +
        '<div class="inset"><h3>' +
        lines[i] +
        "</h3><p>" +
        A(
          "你可以按自己的节奏来。|还有我这个小搭档呢！|就从下一小步开始。|想安静待着也可以。|为努力的你加一颗星！",
          "At your own pace.|I’m on your team!|One small step.|Silence is welcome.|A star for your effort!",
        )[s.style] +
        '</p></div><div class="duo">' +
        btn("hug", "抱抱我", "Hug", "soft", "Heart") +
        btn("breath", "呼吸练习", "Breathe", "soft", "Wind") +
        "</div>" +
        btn(
          i === 8 ? "book" : "noise",
          i === 8 ? "翻开答案之书" : "听听自然的声音",
          i === 8 ? "Book of Answers" : "Listen to nature",
        ) +
        "</div>",
    );
  }
}
function petCard(p) {
  return (
    '<div class="artPanel"><img class="land pixel" alt="" src="' +
    landscape(sceneId()) +
    '">' +
    pic(p) +
    "<b>" +
    petName() +
    " · Lv." +
    s.level +
    "</b></div>"
  );
}
const styles = () =>
  A("温柔治愈|活泼可爱|理性冷静|安静陪伴|元气激励", "Gentle|Playful|Practical|Quiet|Upbeat");
const field = (name, k, v = "", attrs = "") =>
  '<label class="field">' +
  name +
  '<input name="' +
  k +
  '" value="' +
  esc(v) +
  '" ' +
  attrs +
  "></label>";
const select = (name, k, opts, i) =>
  '<label class="field">' +
  name +
  '<select name="' +
  k +
  '">' +
  opts
    .map(
      (x, j) => '<option value="' + j + '" ' + (j === i ? "selected" : "") + ">" + esc(x) + "</option>",
    )
    .join("") +
  "</select></label>";
const toggle = (key, title) =>
  '<label class="switch">' +
  title +
  '<input type="checkbox" data-key="' +
  key +
  '" ' +
  (s[key] ? "checked" : "") +
  "></label>";
function submitForm(e) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  if (e.target.id === "profile") {
    s.name = f.name.trim();
    s.pet = f.pet.trim() || t("糯米", "Mochi");
    s.birth = f.birth;
    s.mbti = +f.mbti ? e.target.elements.mbti.selectedOptions[0].textContent : "";
    s.style = +f.style;
    s.skin = ["lilac", "peach", "mint"][+f.skin ? +f.skin - 1 : hash(s.birth + s.mbti) % 3];
    if (!s.items.includes(s.skin)) s.items.push(s.skin);
    if (+f.goal) {
      let chosen = [
        [],
        ["water", "move", "eyes"],
        ["focus", "eyes", "water"],
        ["mood", "sleep", "breath"],
      ][+f.goal];
      s.disabled = chosen
        ? tasks()
            .filter((a) => !chosen.includes(a.id) && a.id !== "sign")
            .map((a) => a.id)
        : [];
    }
    s.sample = false;
    save();
    go(0);
    openPanel("born");
    return;
  }
  toolForm(e.target.id, f);
}
function act(action) {
  let [a, v = ""] = action.split(":");
  switch (a) {
    case "tab":
      return go(v);
    case "home":
      return go(0);
    case "back":
      return back();
    case "close":
      return closeAll();
    case "alerts":
      s.seen = true;
      save();
      render();
      break;
    case "pat":
      return cheer(
        A(
          "摸摸头，好舒服呀|喵！收到你的信号|给你一颗小星星|要不要一起听歌？",
          "That feels nice!|Meow!|A star for you|A song together?",
        )[~~(Math.random() * 4)],
        "yay",
      );
    case "hug":
      go(0);
      return cheer(t("给你一个大大的拥抱", "One big hug"), "hug");
    case "scene":
      s.scene = +v;
      s.auto = false;
      save();
      closeAll();
      render();
      return;
    case "feel": {
      if (s.record) {
        s.moods.unshift({ i: +v, day: today(), time: hm() });
        s.moods.length = Math.min(s.moods.length, 500);
      }
      let msg = grant("mood");
      save();
      render();
      openPanel("feeling", v, modal === "moods");
      toast(msg || t("我在听", "I’m listening"));
      return;
    }
  }
  if (handleAudio(a, v) || handleTool(a, v) || handleAccount(a, v)) return;
  openPanel(a, v);
}
document.addEventListener("submit", submitForm);
document.addEventListener("click", (e) => {
  if (e.target === $("#shade")) return closeAll();
  let b = e.target.closest("[data-act]");
  if (!b) return;
  $("#toast").className = "";
  act(b.dataset.act);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal) back();
  if (e.key === "Tab" && modal) {
    let list = $$(".dialog button:not([disabled]),.dialog input,.dialog select");
    if (e.shiftKey && document.activeElement === list[0]) {
      list.at(-1).focus();
      e.preventDefault();
    }
    if (!e.shiftKey && document.activeElement === list.at(-1)) {
      list[0].focus();
      e.preventDefault();
    }
  }
});
let x0 = 0,
  y0 = 0;
$("#shade").addEventListener(
  "touchstart",
  (e) => {
    x0 = e.touches[0].clientX;
    y0 = e.touches[0].clientY;
  },
  { passive: true },
);
$("#shade").addEventListener(
  "touchend",
  (e) => {
    if (
      modal === "drawer" &&
      e.changedTouches[0].clientX > x0 + 66 &&
      Math.abs(e.changedTouches[0].clientY - y0) < 54
    )
      closeAll();
  },
  { passive: true },
);
document.addEventListener("change", (e) => {
  let k = e.target.dataset.key;
  if (k) {
    s[k] = e.target.checked;
    save();
    refresh();
  }
});
setInterval(() => {
  let img = $(".petBtn img");
  if (!img || !s.motion || document.hidden) return;
  img.src = cat(skin(), petPose(), true, s.level >= 2);
  setTimeout(() => (img.src = cat(skin(), petPose(), false, s.level >= 2)), 155);
}, 3800);
rollover();
loadAudio(false, s.pos);
render();
loadDb();
sync();
if (!persist) toast(t("当前环境无法保存，建议在浏览器打开", "Storage unavailable. Open in browser."));
function celebrate() {
  if (!s.motion) return;
  let el = document.createElement("div");
  el.className = "celebration";
  el.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 26; i++) {
    let z = document.createElement("i");
    z.textContent = i % 2 ? "✦" : "★";
    z.style.color = ["#ffb951", "#a17aff", "#ff8db2"][i % 3];
    z.style.setProperty("--dx", Math.random() * 98 - 49 + "vw");
    z.style.setProperty("--dy", Math.random() * 92 - 23 + "vh");
    el.append(z);
  }
  document.body.append(el);
  setTimeout(() => el.remove(), 1800);
}
function keyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  let h = Math.max(0, innerHeight - vv.height - vv.offsetTop);
  document.body.classList.toggle("typing", h > 80);
  document.documentElement.style.setProperty("--obscured", h + "px");
  document.documentElement.style.setProperty("--vh", Math.floor(vv.height * 0.96) + "px");
  if (h > 80 && document.activeElement?.matches("input"))
    document.activeElement.scrollIntoView({ block: "nearest" });
}
window.visualViewport?.addEventListener("resize", keyboard);
