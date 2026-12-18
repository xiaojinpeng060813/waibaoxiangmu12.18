// Pixel art engine. Integer scan lines keep each scene crisp without image libraries.
function pixel(w, h, seed = 2016) {
  const can = document.createElement("canvas");
  can.width = w;
  can.height = h;
  const c = can.getContext("2d"),
    rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function r(x, y, a, b, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
  }
  function o(x, y, a, b, col) {
    for (let j = -b; j <= b; j++) {
      let k = Math.round(a * Math.sqrt(1 - (j / (b + 0.3)) ** 2));
      r(x - k, y + j, k * 2 + 1, 1, col);
    }
  }
  function star(x, y, n = 2, z = "#fffac6") {
    r(x - n, y, 2 * n + 1, 1, z);
    r(x, y - n - 1, 1, n * 2 + 3, z);
    if (n > 1) r(x - 1, y - 1, 3, 3, z);
    r(x, y, 1, 1, "#fff");
  }
  function grad(y, b, colors) {
    let g = c.createLinearGradient(0, y, 0, b);
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    r(0, y, w, b - y, g);
  }
  return { can, c, rnd, r, o, star, grad };
}
const scenery = [];
function landscape(id) {
  if (scenery[id]) return scenery[id];
  let { can, c, rnd, r, o, star, grad } = pixel(360, 200, 58);
  let night = id === 2,
    day = id === 1;
  grad(
    0,
    128,
    [
      ["#6862c8", "#9284e4", "#caa4ed", "#ffbacd", "#ffdfae"],
      ["#378ed9", "#64bbed", "#85d6f5", "#b6ecfd", "#fff8d9"],
      ["#191950", "#383787", "#5c59b6", "#9078d2", "#e2a1d8"],
    ][id],
  );
  for (let i = 0; i < 125; i++) r(rnd() * 360, rnd() * 104, 1, 1, "#ffffff99");
  [
    [23, 60],
    [117, 22],
    [152, 40],
    [209, 12],
    [242, 49],
    [289, 74],
    [309, 19],
    [75, 85],
    [189, 30],
    [127, 93],
    [63, 34],
    [224, 79],
    [328, 44],
    [36, 95],
  ].forEach(([x, y], i) => star(x, y, i % 3 ? 1 : 2));
  // Crescent and halo
  let mx = 255,
    my = 34;
  for (let b = 32; b > 13; b -= 3) o(mx, my, b, b, "#ffefbb0a");
  for (let j = -13; j <= 13; j++)
    for (let i = -13; i <= 13; i++)
      if (i * i + j * j <= 173 && (day || (i - 6) ** 2 + (j + 5) ** 2 > 133))
        r(mx + i, my + j, 1, 1, j > 7 ? "#ffdea3" : "#fff6bc");
  function cloud(x, y, s) {
    let colors = night
      ? ["#c7a2ec", "#8f7ace", "#7263b4", "#6055a5"]
      : day
        ? ["#fffde5", "#f6fcff", "#d3edff", "#b7def4"]
        : ["#ffe0cc", "#ffccdb", "#f7bddf", "#e1ade5"];
    let bumps = Array.from({ length: 12 }, (_, i) => [
      i * 5,
      (rnd() * 10 + 14) * Math.sin((i / 11) * 3.14),
      rnd() * 7 + 6,
    ]);
    for (let layer = 0; layer < 4; layer++) {
      for (let [dx, h, w] of bumps) {
        let b = Math.max(1, Math.round((h - [0, 2, 6, 11][layer]) * s));
        o(x + dx * s, y, Math.round(w * s), b, colors[layer]);
        r(x + (dx - w) * s, y, w * 2 * s, b + 1, colors[layer]);
      }
      r(x - 12 * s, y + 2 + layer * 2, 82 * s, 4, colors[layer]);
    }
  }
  // clipped, terraced cloud banks
  function bank(x, y, s) {
    c.save();
    c.beginPath();
    c.rect(0, 0, 360, y + 4);
    c.clip();
    cloud(x, y, s);
    c.restore();
    for (let k = 0; k < 8; k++)
      r(x + rnd() * 60 * s - 6, y + 5 + rnd() * 4, rnd() * 14 + 3, 1, "#fff6ed80");
  }
  [
    [-12, 76, 1.1],
    [54, 77, 0.54],
    [4, 89, 1.5],
    [82, 94, 0.51],
    [275, 81, 0.87],
    [312, 64, 1.3],
    [261, 95, 1.6],
    [236, 100, 0.63],
    [105, 105, 0.4],
    [16, 105, 0.6],
  ].forEach((a) => bank(...a));
  let hills = night
    ? ["#8172be", "#6054a4", "#473c8b", "#2a2770"]
    : day
      ? ["#93bcdc", "#73acbe", "#558fa9", "#426c92"]
      : ["#d39cd0", "#ab8bd1", "#8476bf", "#635fae"];
  for (let layer = 0; layer < 4; layer++) {
    let drift = 0;
    for (let x = 0; x < 360; x++) {
      drift = drift * 0.95 + rnd() * 2.4 - 1.2;
      let y =
        112 +
        layer * 6 +
        Math.sin(x * 0.054 + layer * 43) * 7 +
        Math.sin(x * 0.12 + layer) * 3 +
        drift -
        (Math.abs(x - 183) / 180) ** 2 * (18 + 4 * layer);
      r(x, y, 1, 145 - y, hills[layer]);
      if (layer > 1 && rnd() < 0.65) r(x, y - rnd() * 5, 1, 6, hills[layer]);
    }
  }
  grad(
    126,
    164,
    night
      ? ["#bc8ecf", "#7e75cf", "#5f55aa"]
      : day
        ? ["#b9f4fe", "#85d2e9", "#5aadce"]
        : ["#ffd4b5", "#efb1d4", "#9b86d2"],
  );
  for (let i = 0; i < 290; i++)
    r(rnd() * 360, 126 + rnd() * 37, 1 + rnd() * 15, 1, rnd() > 0.45 ? "#fff6de77" : "#937ccb45");
  function pine(x, y, h, col) {
    r(x - 1, y - h, 3, h, col);
    for (let i = 1; i < h * 0.91; i++) {
      let w = Math.round(i * 0.19 * (1 - (i % Math.ceil(h * 0.22)) / (h * 0.48)) + rnd());
      r(x - w, y - h + i, w * 2 + 1, 1, col);
    }
  }
  for (let l = 0; l < 3; l++)
    for (let i = 0; i < 88; i++) {
      let v = rnd() ** 1.6 * (125 - l * 28),
        x = rnd() > 0.5 ? v : 360 - v;
      pine(
        x,
        153 + l * 6,
        5 + rnd() * (42 + l * 31) * (1 - v / 144),
        [hills[3], day ? "#396992" : "#514f99", day ? "#28527a" : "#383776"][l],
      );
    }
  let grass = day
    ? ["#305c69", "#358674", "#6cbd7b", "#acf08b"]
    : night
      ? ["#232051", "#333078", "#554695", "#7860ac"]
      : ["#393273", "#574792", "#8667ba", "#bf90d8"];
  for (let x = 0; x < 360; x++) {
    let y = 154 + Math.cos(x * 0.07) * 2 - (Math.abs(x - 180) / 180) ** 2 * 16;
    for (let l = 3; l >= 0; l--) r(x, y + (3 - l) * 7 - rnd() * 5, 1, 60, grass[l]);
  }
  for (let i = 0; i < 2600; i++) {
    let x = rnd() * 360,
      y = 143 + rnd() * 57;
    if (y < 156 - (Math.abs(x - 180) / 180) ** 2 * 16) continue;
    r(x, y, rnd() * 4 + 1, 1, grass[~~(rnd() * 3)]);
    if (i % 3 === 0) r(x, y - 2, 1, 3, grass[~~(rnd() * 4)]);
  }
  for (let i = 0; i < 170; i++) {
    let x = ~~(rnd() * 360),
      y = ~~(156 + rnd() * 46);
    if (x > 132 && x < 228 && y < 181) continue;
    let k = rnd() > 0.62 ? 2 : 1,
      z = ["#ffacdc", "#ffe8ab", "#fdf1ff", "#b6c5ff", "#f495cb"][~~(rnd() * 5)];
    r(x, y, 1, k * 4, "#706aae");
    r(x + 1, y + 3, 2, 1, "#9294e3");
    r(x - k, y, k * 2 + 1, 1, z);
    r(x, y - k, 1, k * 2 + 1, z);
    r(x, y, 1, 1, "#ffb75b");
  }
  return (scenery[id] = can.toDataURL());
}
const cats = {};
function cat(skin = "lilac", pose = "idle", blink = false, stage = 0) {
  let key = [skin, pose, blink, stage].join("/");
  if (cats[key]) return cats[key];
  let { can, c, o, r, star } = pixel(80, 72);
  const dark = "#3a2854",
    fur = "#fff8ec",
    shade = "#e5cfe1",
    pink = "#ff9ea8",
    deep = "#a880bd";
  let [a, b, d] = {
    lilac: ["#8b70ed", "#c5adff", "#6d51c6"],
    peach: ["#ec738d", "#ffbcc4", "#b4547d"],
    mint: ["#45bfae", "#a3f7d8", "#388393"],
    gold: ["#f19a40", "#ffe488", "#c87941"],
  }[skin] || ["#8b70ed", "#c5adff", "#6d51c6"];
  // Curled tail and two paws
  let happy = ["happy", "music", "yay"].includes(pose),
    sleep = pose === "sleep";
  for (let [q, z] of [
    [7, dark],
    [5, shade],
    [4, fur],
  ]) {
    for (let t = 0; t <= 15; t++)
      o(52 + Math.round(Math.sin(t * 0.117) * 14), 59 - Math.round(t * t * 0.056), q, q, z);
  }
  o(66, 47, 5, 5, fur);
  r(65, 44, 3, 2, "#fff");
  o(39, 54, 19, 15, dark);
  o(39, 54, 17, 13, shade);
  o(39, 53, 15, 12, fur);
  for (let x of [28, 50]) {
    o(x, 64, 8, 5, dark);
    o(x, 64, 6, 3, shade);
    o(x, 63, 6, 2, fur);
  }
  for (let x of [25, 53]) {
    let y = pose === "yay" ? 48 : 55;
    o(x, y, 6, 7, dark);
    o(x, y, 4, 5, fur);
    r(x - 1, y + 4, 4, 1, shade);
  }
  // Headband
  o(39, 29, 28, 26, dark);
  o(39, 29, 26, 24, a);
  o(39, 28, 24, 22, b);
  o(39, 30, 23, 21, d);
  for (let side of [-1, 1]) {
    for (let [w, z, y] of [
      [0, dark, 5],
      [2, fur, 7],
      [5, pink, 11],
    ]) {
      for (let j = 0; j < 20 - w; j++) {
        let x0 = 16 + w - Math.floor(j * 0.12),
          x1 = 19 + w + Math.round(j * 0.93);
        r(side < 0 ? x0 : 78 - x1, y + j, x1 - x0 + 1, 1, z);
      }
    }
  }
  o(39, 32, 26, 21, dark);
  o(39, 32, 24, 19, deep);
  o(39, 31, 24, 19, shade);
  o(39, 29, 23, 18, fur);
  o(39, 39, 22, 10, fur);
  r(32, 49, 15, 2, shade);
  for (let s of [-1, 1]) {
    let x = 39 + s * 25;
    o(x, 35, 7, 11, dark);
    o(x, 35, 5, 9, d);
    o(x + s, 33, 4, 7, a);
    o(x + s, 32, 3, 6, b);
    r(x, 28, 2, 4, "#fff3ff");
    let ex = 39 + s * 10;
    if (sleep || blink) {
      r(ex - 3, 34, 7, 2, dark);
      r(ex - 4, 33, 2, 2, dark);
      r(ex + 3, 33, 2, 2, dark);
    } else if (happy) {
      r(ex - 3, 31, 7, 2, dark);
      r(ex - 4, 33, 2, 2, dark);
      r(ex + 3, 33, 2, 2, dark);
    } else {
      o(ex, 33, 3, 4, dark);
      r(ex - 1, 30, 2, 2, "white");
      r(ex, 35, 2, 1, "#a07abb");
    }
    o(ex + s * 4, 39, 4, 2, pink);
    r(ex + s * 4 - 2, 38, 1, 2, "#ffe4d2");
    r(ex + s * 4 + 1, 38, 1, 2, "#ffe4d2");
  }
  if (happy) {
    o(39, 39, 3, 3, dark);
    r(37, 39, 5, 2, pink);
  } else {
    r(34, 37, 2, 2, dark);
    r(35, 39, 4, 1, dark);
    r(38, 37, 3, 2, dark);
    r(40, 39, 4, 1, dark);
    r(43, 37, 2, 2, dark);
  }
  if (pose === "hug") {
    o(31, 55, 5, 4, fur);
    o(47, 55, 5, 4, fur);
    o(37, 54, 3, 3, "#f66c95");
    o(41, 54, 3, 3, "#f66c95");
    for (let j = 0; j < 6; j++) r(34 + j, 55 + j, 11 - j * 2, 1, "#f66c95");
  } else {
    r(31, 52, 17, 3, a);
    r(35, 55, 9, 2, d);
    o(39, 57, 4, 4, dark);
    o(39, 57, 3, 3, "#ffb942");
    star(39, 56, 1);
  }
  if (stage) {
    for (let i of [0, 5, 10]) r(33 + i, 4 - Math.abs(i - 5) * -0.4, 3, 6, "#ffbd47");
    r(33, 9, 13, 3, "#ffdd66");
    r(38, 8, 3, 3, "#ff8862");
  }
  if (pose === "music") {
    r(3, 14, 9, 2, dark);
    r(10, 14, 2, 9, dark);
    o(8, 23, 3, 2, dark);
    star(73, 10, 2);
  }
  if (sleep) {
    for (let j = 0; j < 6; j++) r(70 - j, 10 + j, 2, 1, dark);
    r(65, 9, 7, 2, dark);
    r(65, 16, 7, 2, dark);
  }
  return (cats[key] = can.toDataURL());
}
function face(i, size = 52) {
  const eye = '<ellipse cx="18" cy="25" rx="2" ry="3"/><ellipse cx="38" cy="25" rx="2" ry="3"/>';
  const mouth =
    '<path d="M23 31Q28 36 33 31" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>';
  const features = [
    '<path d="M12 26q4-8 9 0m14 0q4-8 9 0" stroke="currentColor" stroke-linecap="round" fill="none" stroke-width="3"/><path d="M20 30Q28 32 36 30C36 43 20 43 20 30"/><path fill="#fb787d" d="M23 37q5-5 10 0-5 5-10 0"/>',
    eye + mouth,
    '<path d="M13 25q4 5 9 0m12 0q4 5 9 0" stroke="currentColor" stroke-linecap="round" fill="none" stroke-width="2.6"/>' +
      mouth,
    eye +
      '<path d="M24 34q4-4 8 0m-20-12 5-3m22 0 5 3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.3"/><path fill="#50a1fb" d="M15 28Q5 40 15 40Q24 40 15 28"/>',
    eye +
      '<path d="M24 34q4-4 8 0M12 20l9 4m14 0 9-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/>',
    eye + '<ellipse cx="28" cy="33" rx="3" ry="4"/>',
    eye + '<path d="M24 34h8" stroke="currentColor" stroke-width="2.5"/>',
    '<path d="M13 25h9m12 0h9" stroke="currentColor" stroke-linecap="round" stroke-width="2.6"/><ellipse cx="28" cy="33" rx="3" ry="4"/>',
    eye + '<path d="M24 33l8-2M13 18l7-2" stroke="currentColor" stroke-width="2.6"/>',
  ][i];
  const [light, mid, dark] = [
    ["#fff6ac", "#ffda58", "#ffb433"],
    ["#ffe3da", "#ffb9bb", "#ff929f"],
    ["#d7fff1", "#8be7c9", "#55caaa"],
    ["#e3f4ff", "#a3cbff", "#74a2eb"],
    ["#ffe2c2", "#ff9d83", "#f77772"],
    ["#eee8ff", "#c8b0fc", "#b497fb"],
  ][i > 4 ? 5 : i];
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 56 56" fill="currentColor" style="color:#483040"><defs><linearGradient id="f' +
    i +
    '" x2="0" y2="1"><stop stop-color="' +
    light +
    '"/><stop offset=".5" stop-color="' +
    mid +
    '"/><stop offset="1" stop-color="' +
    dark +
    '"/></linearGradient></defs><circle cx="28" cy="29" r="25" fill="url(#f' +
    i +
    ')" stroke="' +
    dark +
    '"/><path d="M12 14q3-4 10-5" stroke="white" stroke-width="3.5" stroke-linecap="round" opacity=".8"/><g fill="#fc7988" opacity=".57"><ellipse cx="13" cy="32" rx="5" ry="3"/><ellipse cx="43" cy="32" rx="5" ry="3"/></g>' +
    features +
    "</svg>"
  );
}
