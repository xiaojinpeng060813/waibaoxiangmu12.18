const quotes = () =>
  A(
    "不必把一整条路想清楚，先走到下一盏灯。|给这个问题一个晚上，明天再看看。|换到窗边，从另一个角度想想。|如果没人打分，你会怎么选？|先做一件五分钟就能完成的小事。|带着一点不确定，也可以开始。|试着把这句话说给信任的人听。|把最担心的事写下来，再看看哪些能改变。|答案也许藏在你反复提到的那件小事里。|你可以再给自己一次机会。|先听完一首歌，再做决定。|想想一年前的你，会为今天的什么事开心？|选择让你能安心睡觉的那一项。|留一点空白，新的想法才有地方落脚。|暂时不回答，也是一种选择。|如果是你的朋友，你会怎么回答？",
    "Walk to the next light. You don’t need the whole map.|Give the question a night.|Look at it from a different window.|What would you choose if nobody scored it?|Try the smallest five-minute version.|You can begin a little unsure.|Talk it through with someone you trust.|Write the worry down. Circle what you can change.|Notice what you keep returning to.|Give yourself another try.|Listen to a whole song first.|What would last year’s you celebrate?|What would help you sleep soundly?|Leave a little room for new ideas.|You can leave the question open.|What would you tell a friend?",
  );
let lastDraw = -1,
  pausedLeft = null,
  lastMinute = "",
  reminderDate = today();
const doneMsg = () => t("今天已完成", "Done today");
const timeField = (k, label, v = "") => field(label, k, v, 'type="time"');
function toolPanel(id, v) {
  if (id === "tasks")
    return panel(
      "每日任务",
      "Daily tasks",
      head(total() + " / " + enabled().length, more("manage", t("管理任务", "Manage"))) +
        '<div class="space">' +
        bar(total(), enabled().length) +
        "</div>" +
        enabled().map(taskRow).join("") +
        btn("custom", "添加自定义任务", "New habit", "soft wide", "Plus"),
    );
  if (id === "manage")
    return panel(
      "任务与提醒",
      "Tasks & alerts",
      '<div class="stack">' +
        btn("custom", "添加自定义任务", "New habit", "soft", "Plus") +
        toggle("quiet", t("免打扰 · 暂停提醒", "Quiet · mute reminders")) +
        "<small>" +
        t(
          "点任务可设每日提醒、开关或跳过。在本页打开期间运行，后台或锁屏时可能延迟。",
          "Tap a task to edit or mute it. Reminders run while open. Background tabs may be delayed.",
        ) +
        "</small>" +
        btn("testAlert", "5 秒后演示喝水提醒", "Water alert in 5 seconds", "primary", "Bell") +
        "</div>" +
        tasks()
          .map((a) =>
            line(
              "editTask:" + a.id,
              a.icon,
              esc(a.name),
              s.disabled.includes(a.id)
                ? t("已停用", "Disabled")
                : s.reminds[a.id] || t("未设提醒", "No reminder"),
              a.tone,
            ),
          )
          .join(""),
    );
  if (id === "custom" || id === "editTask") {
    let a = task(v),
      custom = !a || a.id.startsWith("u");
    return panel(
      a ? "管理任务" : "新习惯",
      a ? "Edit task" : "New habit",
      '<form class="stack" id="habit">' +
        (custom
          ? field(t("任务名称", "Name"), "title", a?.name || "", 'maxlength="20" required')
          : head(esc(a.name))) +
        timeField("time", t("每日提醒时间（可选）", "Daily reminder (optional)"), s.reminds[v]) +
        B("noTime", t("清除时间", "Clear time"), "link") +
        (v === "water"
          ? '<div class="duo">' +
            field(t("每杯 ml", "Cup ml"), "cup", s.water, 'type="number" min="50" max="800" required') +
            field(
              t("个人目标 ml", "Target ml"),
              "target",
              s.target,
              'type="number" min="50" max="5000" required',
            ) +
            "</div><small>" +
            t(
              "按个人需要填写。可拆为最多 15 次打卡，分别设提醒。",
              "Set your own goal. Add up to 15 check-ins with individual alerts.",
            ) +
            '</small><label class="switch">' +
            t("多次喝水打卡", "Multiple cups") +
            '<input type="checkbox" name="multi" ' +
            (s.multi ? "checked" : "") +
            "></label>"
          : "") +
        (a
          ? '<label class="switch">' +
            t("启用此任务", "Enabled") +
            '<input type="checkbox" name="enabled" ' +
            (!s.disabled.includes(v) ? "checked" : "") +
            "></label>"
          : "") +
        '<button class="btn primary">' +
        t("保存", "Save") +
        "</button>" +
        (custom && a ? btn("removeHabit:" + v, "删除任务", "Remove", "warning") : "") +
        "</form>",
    );
  }
  if (id === "check" || id === "alert") {
    let a = task(v);
    if (!a) return panel("任务", "Task", t("任务已移除", "Removed"));
    let water = waterId(v),
      n = s.ml?.[today()] || 0;
    return panel(
      id === "check" ? "今日小事" : "到时间啦",
      id === "check" ? "Daily habit" : "Reminder",
      '<div class="stack mid">' +
        petCard("happy") +
        "<h2>" +
        esc(a.name) +
        "</h2>" +
        (water
          ? "<p>" +
            t("已记录 ", "Logged ") +
            n +
            " / " +
            s.target +
            " ml</p>" +
            bar(n, s.target) +
            "<small>" +
            t("按需饮水 · 每次记录 ", "Drink as needed · Log ") +
            s.water +
            " ml</small>"
          : '<p class="desc">' +
            (v === "move"
              ? t("选一个舒服的动作，伸伸手臂或走动两分钟。", "Stretch or walk around for a moment.")
              : v === "eyes"
                ? t("把目光从屏幕移开，看看远处。", "Look away from the screen for a moment.")
                : t("做完后轻点下方确认。", "Confirm once you’re done.")) +
            "</p>") +
        (has(v)
          ? '<b class="purple">' + doneMsg() + "</b>"
          : btn(
              (["listen", "focus", "breath", "mood", "sleep"].includes(v) ? "do:" : "finish:") + v,
              t("", "") +
                (["listen", "focus", "breath", "mood", "sleep"].includes(v) ? "去完成" : "我完成了") +
                "  +" +
                a.xp,
              "Continue  +" + a.xp,
              "primary",
              "Check",
            )) +
        (id === "alert"
          ? '<div class="duo">' +
            btn("later:" + v, "10 分钟后提醒", "In 10 minutes", "soft") +
            btn("close", "跳过", "Skip", "soft") +
            "</div>"
          : btn("editTask:" + v, "调整提醒", "Edit reminder", "soft", "Bell")) +
        "</div>",
    );
  }
  if (id === "breath" || id === "focus") {
    let b = id === "breath";
    if (timer) return panel("正在进行", "In progress", timerView());
    return panel(
      b ? "呼吸练习" : "专注时光",
      b ? "Breathe" : "Focus",
      '<div class="stack mid"><div class="orbBox"><div class="orb">' +
        I(b ? "Wind" : "Timer", 55) +
        '</div></div><p class="desc">' +
        (b
          ? t(
              "吸气 4 秒，呼气 6 秒。以舒适为准，随时可以结束。",
              "Breathe in for 4s, out for 6s. Stop if uncomfortable.",
            )
          : t("选择专注时间，期间暂缓普通提醒。", "Choose a duration. Regular reminders will pause.")) +
        '</p><div class="trio">' +
        (b ? [1, 2, 3] : [10, 25, 50]).map((n) => B("begin:" + n * 60, n + " min", "choice")).join("") +
        '</div><form id="minutes" class="row">' +
        field(
          t("自定义分钟", "Minutes"),
          "minutes",
          b ? 1 : 25,
          'type="number" min="1" max="180" required',
        ) +
        '<button class="btn primary grow">' +
        t("开始", "Start") +
        "</button></form>" +
        btn("begin:10", "10 秒快速演示", "10-second preview", "soft", "Timer") +
        "</div>",
    );
  }
  if (id === "running") return panel("计时中", "Timer", timerView());
  if (id === "book" || id === "answer") {
    let x = id === "answer";
    return panel(
      "答案之书",
      "Book of Answers",
      '<div class="stack mid"><div class="book"><div class="starBook">✧　 ✦　 ✧</div>' +
        (x
          ? "<h2>" + quotes()[+v] + "</h2>"
          : B("draw", I("BookOpen", 84, "#ffeaad", "#9473cf"), "spell", t("翻开", "Open")) +
            "<p>" +
            t("在心里想一个问题", "Hold a question in mind.") +
            "</p>") +
        '<div class="starBook">✦　 ·　 ✦</div></div>' +
        btn("draw", x ? "再翻一页" : "翻开答案", x ? "Another page" : "Reveal", "primary", "Sparkles") +
        (x
          ? btn(
              "quote:" + v,
              s.quotes.includes(+v) ? "取消收藏" : "收藏这句话",
              s.quotes.includes(+v) ? "Remove" : "Save quote",
              "soft",
              "Heart",
            )
          : "") +
        "<small>" +
        t("随机寄语，供娱乐与自我思考。", "For fun and reflection.") +
        "</small></div>",
    );
  }
  if (id === "daily") {
    let n = hash(today() + s.birth + s.mbti);
    return panel(
      "每日一签",
      "Daily card",
      '<div class="stack mid"><div class="book">' +
        I("Sparkles", 36, "#ffedab") +
        '<small style="color:white">' +
        today() +
        "</small><h1>" +
        A("勇气|温柔|耐心|好奇|专注|松弛", "Courage|Kindness|Patience|Curiosity|Focus|Rest")[n % 6] +
        "</h1><p>" +
        quotes()[n % quotes().length] +
        '</p></div><div class="inset">' +
        t("今日幸运色 · ", "Today’s color · ") +
        skins()[n % 4] +
        " · " +
        ((n % 99) + 1) +
        "<p>" +
        A(
          "留心一朵云的形状。|向一个人说声谢谢。|整理一下桌面。",
          "Notice a cloud.|Thank someone.|Tidy your desk.",
        )[n % 3] +
        "</p></div>" +
        btn("song:" + (n % 2), "听今日推荐曲", "Play today’s track", "primary", "Music") +
        "</div>",
    );
  }
}
function timerView() {
  if (!timer) return '<div class="inset mid">' + t("本次计时结束", "Finished") + "</div>";
  return (
    '<div class="stack mid"><h3>' +
    (timer.kind === "focus" ? t("专注中", "Focus") : t("呼吸训练", "Breathe")) +
    '</h3><div class="orbBox"><div class="orb" id="orb"><span id="phase"></span><b id="time" class="big"></b></div></div><div class="duo">' +
    btn("pauseTimer", timer.pause ? "继续" : "暂停", timer.pause ? "Resume" : "Pause") +
    btn("cancelTimer", "结束", "End", "soft") +
    "</div>" +
    btn("close", "最小化", "Minimize", "soft", "Minimize") +
    "</div>"
  );
}
function toolForm(id, f) {
  if (id === "sleepForm") {
    if (!sleepEnd) s.beforeSleep = s.mode;
    sleepEnd = Date.now() + Number(f.minutes) * 60000;
    let a = tracks()[+f.song];
    s.mode = 2;
    if (a) setTrack(a.id);
    else audio.pause();
    go(0);
    toast(t("已开启睡眠模式", "Sleep mode on"));
    return;
  }
  if (id === "minutes") {
    act("begin:" + Number(f.minutes) * 60);
    return;
  }
  if (id === "habit") {
    let k = param || "u" + uid(),
      item = task(k);
    if (f.title !== undefined) {
      if (!f.title.trim()) {
        toast(t("请填写名称", "Name required"));
        return;
      }
      if (item) item.name = f.title.trim();
      else s.custom.push({ id: k, name: f.title.trim(), icon: "Star", tone: 2, xp: 10 });
    }
    if (k === "water") {
      s.target = +f.target;
      s.water = +f.cup;
      s.multi = !!f.multi;
    }
    s.reminds[k] = f.time;
    delete s.notified[k];
    s.disabled = s.disabled.filter((v) => v !== k);
    if (item && !f.enabled) s.disabled.push(k);
    save();
    back();
    refresh();
    toast(t("任务已保存", "Habit saved"));
    return;
  }
}
function finish(k) {
  let m = grant(k);
  closeAll();
  render();
  if (m) {
    toast(m);
    cheer(t("一起进步啦！", "We did it!"), "yay");
    ding();
  } else toast(has(k) ? doneMsg() : t("请在任务管理中启用", "Enable in task settings"));
}
function handleTool(a, v) {
  switch (a) {
    case "do":
      if (has(v)) openPanel("check", v);
      else if (["focus", "sleep", "breath", "mood", "listen"].includes(v))
        openPanel({ mood: "moods", listen: "library" }[v] || v);
      else openPanel("check", v);
      break;
    case "finish":
      finish(v);
      break;
    case "sign":
      finish("sign");
      break;
    case "begin":
      timer = { kind: modal, seconds: +v, end: Date.now() + Number(v) * 1000 };
      openPanel("running", "", true);
      break;
    case "pauseTimer":
      if (timer) {
        if (timer.pause) {
          timer.end = Date.now() + timer.pause;
          timer.pause = 0;
        } else timer.pause = Math.max(timer.end - Date.now(), 1);
        draw();
      }
      break;
    case "cancelTimer":
      timer = null;
      closeAll();
      updateTimer();
      break;
    case "removeHabit":
      if (confirm(t("删除这项自定义任务？", "Remove habit?"))) {
        s.custom = s.custom.filter((x) => x.id !== v);
        delete s.reminds[v];
        save();
        back();
        refresh();
      }
      break;
    case "noTime":
      $("[name=time]").value = "";
      break;
    case "later":
      s.alarms.push({ id: v, at: Date.now() + 600000 });
      save();
      closeAll();
      toast(t("10 分钟后提醒", "Snoozed 10 minutes"));
      break;
    case "testAlert":
      closeAll();
      setTimeout(() => {
        if (!modal) {
          openPanel("alert", "water");
          ding();
        } else toast(t("该喝水啦", "Water break"));
      }, 5000);
      toast(t("5 秒后预览提醒", "Preview in 5 seconds"));
      break;
    case "draw":
      lastDraw = (lastDraw + 1 + Math.floor(Math.random() * (quotes().length - 1))) % quotes().length;
      openPanel("answer", String(lastDraw), modal === "answer");
      break;
    case "quote":
      s.quotes.includes(+v) ? s.quotes.splice(s.quotes.indexOf(+v), 1) : s.quotes.unshift(+v);
      save();
      draw();
      toast(t("已更新收藏", "Favorites updated"));
      break;
    default:
      return false;
  }
  return true;
}
function updateTimer() {
  let root = $("#running");
  if (!root) return;
  let txt = "",
    route = "";
  if (sleepEnd) {
    let left = format(Math.max(0, Math.ceil((sleepEnd - Date.now()) / 1000)));
    if ($("#sleepLeft")) $("#sleepLeft").textContent = left;
    txt = I("Moon", 17) + left;
    route = "sleep";
  }
  if (timer) {
    let time = Math.max(0, timer.pause || timer.end - Date.now()),
      phase = ((timer.seconds * 1000 - time) % 10000) / 1000,
      b = timer.kind === "breath";
    let left = format(Math.ceil(time / 1000));
    if ($("#time")) {
      $("#time").textContent = left;
      $("#phase").textContent = timer.pause
        ? t("暂停", "Paused")
        : b
          ? phase < 4
            ? t("吸气", "Inhale")
            : t("呼气", "Exhale")
          : t("专注", "Focus");
      if (b && s.motion)
        $("#orb").style.transform =
          "scale(" + (0.87 + (phase < 4 ? phase / 4 : (10 - phase) / 6) * 0.29) + ")";
    }
    txt = I(b ? "Wind" : "Timer", 16) + left;
    route = "running";
  }
  if (root.dataset.txt !== txt) {
    root.dataset.txt = txt;
    root.innerHTML = txt ? B(route, txt, "pill primary") : "";
  }
}
function runSchedule() {
  let d = today(),
    tm = hm();
  if (day !== d) {
    rollover();
    listenSec = 0;
  }
  if (lastMinute !== tm) {
    lastMinute = tm;
    if (s.auto && $(".land") && $(".hero")) $(".hero .land").src = landscape(sceneId());
    if ($(".welcome h1"))
      $(".welcome h1").textContent = greeting() + t("，", ", ") + (s.name || t("朋友", "friend"));
  }
  for (let a of enabled())
    if (s.reminds[a.id] === tm && s.notified[a.id] !== d + tm) {
      pending.push(a.id);
      s.notified[a.id] = d + tm;
      save();
    }
  if (s.alarms.some((x) => x.at <= Date.now())) {
    pending.push(...s.alarms.filter((x) => x.at <= Date.now()).map((x) => x.id));
    s.alarms = s.alarms.filter((x) => x.at > Date.now());
    save();
  }
  if (s.quiet || sleepEnd) {
    pending = [];
    return;
  }
  if (!modal && !timer && pending.length && !document.hidden) {
    let k = pending.shift();
    if (!has(k) && task(k) && !s.disabled.includes(k)) {
      openPanel("alert", k);
      ding();
    }
  }
}
let soundCtx;
function ding() {
  if (!s.sound) return;
  try {
    soundCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (soundCtx.state === "suspended") soundCtx.resume();
    for (let j = 0; j < 2; j++) {
      let c = soundCtx,
        o = c.createOscillator(),
        g = c.createGain(),
        start = c.currentTime + j * 0.11;
      o.connect(g);
      g.connect(c.destination);
      o.frequency.value = [660, 880][j];
      g.gain.setValueAtTime((0.055 * s.vol) / 100, start);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
      o.start(start);
      o.stop(start + 0.4);
    }
  } catch {}
}
setInterval(() => {
  if (timer && !timer.pause && Date.now() >= timer.end) {
    let kind = timer.kind;
    timer = null;
    if (["running", "focus", "breath"].includes(modal)) closeAll();
    let msg = grant(kind);
    refresh();
    ding();
    toast(t("完成啦！ ", "Finished! ") + msg);
  }
  if (sleepEnd && Date.now() >= sleepEnd) endSleep();
  updateTimer();
}, 200);
setInterval(() => {
  musicTick();
  runSchedule();
}, 1000);
