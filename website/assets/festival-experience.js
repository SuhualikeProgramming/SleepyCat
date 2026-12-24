(function () {
  "use strict";

  var VERSION = "20261225g";
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var activeShare = null;
  var colorCache = {};
  var glowCache = {};
  var scriptBase = "/";
  try {
    var currentScript = document.currentScript || Array.prototype.slice.call(document.scripts).filter(function (item) {
      return /festival-experience\.js/i.test(item.src || "");
    }).pop();
    if (currentScript && currentScript.src) {
      var parsed = new URL(currentScript.src, location.href);
      var assetIndex = parsed.pathname.indexOf("/assets/festival-experience.js");
      if (assetIndex >= 0) scriptBase = parsed.pathname.slice(0, assetIndex + 1);
    }
  } catch (error) {}
  if (/\/hua-fun(?:\/|$)/i.test(location.pathname)) scriptBase = "/hua-fun/";
  else if (/\/sleepy-cat(?:\/|$)/i.test(location.pathname)) scriptBase = "/sleepy-cat/";

  var THEME_PRESETS = [
    {
      id: "aurora", name: "极光星河",
      sky: ["#020817", "#07283c", "#0b4951"],
      aurora: ["#4ff1d1", "#7f98ff", "#ffe08a"],
      accent: "#7bf0d0", accent2: "#ffd77d", highlight: "#fff9e8",
      far: "#071d2c", near: "#030d18", water: "#031520", ground: "#05121c"
    },
    {
      id: "rose", name: "玫瑰星云",
      sky: ["#0d051b", "#2a1042", "#471b55"],
      aurora: ["#ff78b8", "#b88fff", "#ffe2f4"],
      accent: "#ff92ca", accent2: "#ffe2ad", highlight: "#fff4fb",
      far: "#1a0d2c", near: "#0c0618", water: "#130a24", ground: "#170c27"
    },
    {
      id: "gold", name: "鎏金灯火",
      sky: ["#130904", "#321608", "#5c2509"],
      aurora: ["#ffb54f", "#ff714e", "#ffe9ad"],
      accent: "#ffc66f", accent2: "#ffe8b0", highlight: "#fff8e6",
      far: "#2a150e", near: "#140905", water: "#1a0e09", ground: "#20110a"
    },
    {
      id: "violet", name: "极夜幻紫",
      sky: ["#06051c", "#161144", "#31206d"],
      aurora: ["#8d7fff", "#60ddff", "#f0d6ff"],
      accent: "#b8a9ff", accent2: "#8ff2ff", highlight: "#f7f2ff",
      far: "#13103a", near: "#080621", water: "#0b0926", ground: "#110d2e"
    }
  ];

  var RIDDLES = [
    { question: "身穿绿衣裳，肚里水汪汪，生的子儿多，个个黑脸膛。（打一水果）", options: ["西瓜", "苹果", "葡萄", "石榴"], answer: 0, note: "西瓜外绿内红，瓜籽乌黑。" },
    { question: "有时落在山腰，有时挂在树梢，有时像面圆镜，有时像把镰刀。（打一天体）", options: ["太阳", "月亮", "星星", "云朵"], answer: 1, note: "月有阴晴圆缺，所以会圆如镜、弯如镰。" },
    { question: "一个黑孩，从不开口，要是开口，掉出舌头。（打一食物）", options: ["瓜子", "糖果", "汤圆", "饺子"], answer: 0, note: "嗑开瓜子，里面就是瓜子仁。" },
    { question: "红公鸡，绿尾巴，身体钻到地底下，又甜又脆营养大。（打一蔬菜）", options: ["萝卜", "黄瓜", "西红柿", "白菜"], answer: 0, note: "红皮绿叶，说的正是胡萝卜。" },
    { question: "千条线，万条线，掉到水里看不见。（打一自然现象）", options: ["雨", "雪", "风", "雾"], answer: 0, note: "雨丝落入水面，便融进水波里。" },
    { question: "弯弯一座彩色桥，高高挂在半山腰，七色鲜艳真正好，一会儿工夫不见了。（打一自然现象）", options: ["彩虹", "极光", "晚霞", "闪电"], answer: 0, note: "雨后天晴，阳光穿过水滴形成彩虹。" },
    { question: "白白身子圆溜溜，样子像个乒乓球，放在锅里煮一煮，全家吃它过十五。（打一食物）", options: ["汤圆", "饺子", "粽子", "月饼"], answer: 0, note: "元宵节吃汤圆，寓意团团圆圆。" },
    { question: "四角方方，跟在我身旁，伤心时候它帮忙，开心时候它收藏。（打一物品）", options: ["手帕", "书本", "镜子", "雨伞"], answer: 0, note: "手帕能擦泪，也能收起欢喜。" },
    { question: "绿衣裹身上，珍珠肚里藏，要吃珍珠肉，解带扒衣裳。（打一食物）", options: ["粽子", "柚子", "玉米", "青团"], answer: 0, note: "粽子解开苇叶，糯米就像珍珠。" },
    { question: "都说它是最亮星，夜夜站在北方明，迷路的人看它一眼，心里立刻有方向。（打一天体）", options: ["北极星", "流星", "金星", "织女星"], answer: 0, note: "北极星位于北方天空，常被用来辨认方向。" },
    { question: "小小金坛子，装着金饺子，吃掉金饺子，吐出白珠子。（打一水果）", options: ["橘子", "苹果", "石榴", "柿子"], answer: 0, note: "橘子瓣像金饺子，橘核像白珠子。" },
    { question: "一棵树，五个杈，不长叶子不开花，会写会算还会画，天天干活不说话。（打一人体部位）", options: ["手", "脚", "眼睛", "耳朵"], answer: 0, note: "一只手有五根手指，像五根树杈。" }
  ];

  var ICONS = {
    sparkle: '<path d="M12 2.8l1.8 5.5 5.4 1.9-5.4 1.8L12 17.5l-1.8-5.5-5.4-1.8 5.4-1.9L12 2.8z"/><path d="M19 16.2l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1.4a1.8 1.8 0 0 0 1.3-3.1 1.8 1.8 0 0 1 1.3-3.1H18a3 3 0 0 0 3-3A8.8 8.8 0 0 0 12 3z"/><circle cx="7.7" cy="11" r=".8"/><circle cx="10.4" cy="7.6" r=".8"/><circle cx="14.7" cy="7.4" r=".8"/>',
    pause: '<path d="M8.5 5v14M15.5 5v14"/>',
    play: '<path d="M8 5.8l10 6.2-10 6.2V5.8z"/>',
    volume: '<path d="M4 9.5v5h3.2l4.3 3.7V5.8L7.2 9.5H4z"/><path d="M15.2 8.4a5.2 5.2 0 0 1 0 7.2M17.8 6a8.5 8.5 0 0 1 0 12"/>',
    mute: '<path d="M4 9.5v5h3.2l4.3 3.7V5.8L7.2 9.5H4z"/><path d="M15.5 9.5l4.5 5M20 9.5l-4.5 5"/>',
    wand: '<path d="M4.5 19.5L15 9M4.2 4.5l1.2 2.8 2.8 1.2-2.8 1.2L4.2 12.5 3 9.7 0.2 8.5 3 7.3 4.2 4.5z"/><path d="M17.5 3.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>',
    link: '<path d="M9.7 14.3l4.6-4.6"/><path d="M7.6 16.4l-1.2 1.2a3.2 3.2 0 0 1-4.5-4.5l3-3a3.2 3.2 0 0 1 4.5 0"/><path d="M16.4 7.6l1.2-1.2a3.2 3.2 0 1 1 4.5 4.5l-3 3a3.2 3.2 0 0 1-4.5 0"/>',
    expand: '<path d="M8.5 3.5h-5v5M15.5 3.5h5v5M8.5 20.5h-5v-5M20.5 15.5v5h-5"/>',
    heart: '<path d="M12 20.4S4.3 15.8 4.3 9.7A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.7 2.7c0 6.1-7.7 10.7-7.7 10.7z"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.8A2.3 2.3 0 0 0 13.2 4.5H6.3A2.3 2.3 0 0 0 4 6.8v6.9a2.3 2.3 0 0 0 2.3 2.3h1.7"/>',
    eye: '<path d="M2.6 12s3.4-6 9.4-6 9.4 6 9.4 6-3.4 6-9.4 6-9.4-6-9.4-6z"/><circle cx="12" cy="12" r="2.4"/>',
    eyeOff: '<path d="M4 4l16 16M9.7 6.4A9.7 9.7 0 0 1 12 6c6 0 9.4 6 9.4 6a15.2 15.2 0 0 1-3 3.7M6.2 8.1A15.8 15.8 0 0 0 2.6 12s3.4 6 9.4 6a9.6 9.6 0 0 0 3.2-.5"/>',
    lamp: '<path d="M8.2 7.2h7.6M9.2 4.5h5.6l-1.1 2.7H10.3L9.2 4.5zM8.2 7.2c0 5.4-1.7 7.6-1.7 9.3h11c0-1.7-1.7-3.9-1.7-9.3M9.2 19.5h5.6"/>',
    snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.2 4.4L12 7.2l2.8-2.8M9.2 19.6L12 16.8l2.8 2.8"/>',
    close: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>'
  };

  function icon(name) {
    return '<svg class="hx-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.sparkle) + "</svg>";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function hashString(text) {
    var hash = 2166136261;
    var value = String(text || "hua");
    for (var index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function createRandom(seedText) {
    var seed = hashString(seedText) || 1;
    return function () {
      seed += 0x6d2b79f5;
      var value = seed;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function parseColor(value) {
    var key = String(value || "");
    if (colorCache[key]) return colorCache[key];
    var result = { r: 128, g: 128, b: 128 };
    var hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(key.trim());
    if (hex) {
      var digits = hex[1];
      if (digits.length === 3) digits = digits.split("").map(function (item) { return item + item; }).join("");
      result = {
        r: parseInt(digits.slice(0, 2), 16),
        g: parseInt(digits.slice(2, 4), 16),
        b: parseInt(digits.slice(4, 6), 16)
      };
    } else {
      var rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(key);
      if (rgb) result = { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) };
    }
    colorCache[key] = result;
    return result;
  }

  function withAlpha(value, alpha) {
    var color = parseColor(value);
    return "rgba(" + color.r + "," + color.g + "," + color.b + "," + clamp(alpha, 0, 1).toFixed(3) + ")";
  }

  function mixColor(first, second, ratio) {
    var a = parseColor(first);
    var b = parseColor(second);
    var t = clamp(ratio, 0, 1);
    return "#" + [
      Math.round(lerp(a.r, b.r, t)),
      Math.round(lerp(a.g, b.g, t)),
      Math.round(lerp(a.b, b.b, t))
    ].map(function (item) { return item.toString(16).padStart(2, "0"); }).join("");
  }

  function lighten(color, amount) {
    return mixColor(color, "#ffffff", amount);
  }

  function darken(color, amount) {
    return mixColor(color, "#000000", amount);
  }

  function glowSprite(color) {
    var key = String(color);
    if (glowCache[key]) return glowCache[key];
    var sprite = document.createElement("canvas");
    sprite.width = 64;
    sprite.height = 64;
    var context = sprite.getContext("2d");
    var gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, withAlpha(lighten(color, 0.78), 1));
    gradient.addColorStop(0.16, withAlpha(lighten(color, 0.28), 0.9));
    gradient.addColorStop(0.44, withAlpha(color, 0.38));
    gradient.addColorStop(1, withAlpha(color, 0));
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    glowCache[key] = sprite;
    return sprite;
  }

  function drawGlow(context, x, y, radius, color, alpha) {
    if (!(radius > 0) || !(alpha > 0)) return;
    context.save();
    context.globalAlpha = clamp(alpha, 0, 1);
    context.drawImage(glowSprite(color), x - radius, y - radius, radius * 2, radius * 2);
    context.restore();
  }

  function roundRectPath(context, x, y, width, height, radius) {
    var r = Math.min(Math.max(0, radius), Math.abs(width) / 2, Math.abs(height) / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function drawSpark(context, x, y, radius, color, alpha, rotation) {
    if (!(radius > 0) || !(alpha > 0)) return;
    context.save();
    context.translate(x, y);
    context.rotate(rotation || 0);
    context.fillStyle = withAlpha(color, alpha);
    context.beginPath();
    context.moveTo(0, -radius);
    context.quadraticCurveTo(radius * 0.18, -radius * 0.18, radius, 0);
    context.quadraticCurveTo(radius * 0.18, radius * 0.18, 0, radius);
    context.quadraticCurveTo(-radius * 0.18, radius * 0.18, -radius, 0);
    context.quadraticCurveTo(-radius * 0.18, -radius * 0.18, 0, -radius);
    context.fill();
    context.restore();
  }

  function drawStar(context, x, y, outer, inner, points, rotation, color, alpha) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation || 0);
    context.beginPath();
    for (var index = 0; index < points * 2; index += 1) {
      var radius = index % 2 === 0 ? outer : inner;
      var angle = (Math.PI * index) / points - Math.PI / 2;
      var px = Math.cos(angle) * radius;
      var py = Math.sin(angle) * radius;
      if (index === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fillStyle = withAlpha(color, alpha);
    context.fill();
    context.restore();
  }

  function drawHeart(context, x, y, size, color, alpha, rotation) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation || 0);
    context.beginPath();
    context.moveTo(0, size * 0.38);
    context.bezierCurveTo(-size * 1.15, -size * 0.4, -size * 0.52, -size * 1.28, 0, -size * 0.44);
    context.bezierCurveTo(size * 0.52, -size * 1.28, size * 1.15, -size * 0.4, 0, size * 0.38);
    context.closePath();
    context.fillStyle = withAlpha(color, alpha);
    context.fill();
    context.restore();
  }

  function drawLeaf(context, x, y, length, width, angle, color, alpha, vein) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.fillStyle = withAlpha(color, alpha);
    context.beginPath();
    context.moveTo(0, -length);
    context.quadraticCurveTo(width, 0, 0, length);
    context.quadraticCurveTo(-width, 0, 0, -length);
    context.fill();
    if (vein) {
      context.strokeStyle = withAlpha(vein, alpha * 0.58);
      context.lineWidth = Math.max(0.7, length * 0.07);
      context.beginPath();
      context.moveTo(0, -length * 0.78);
      context.lineTo(0, length * 0.82);
      context.stroke();
    }
    context.restore();
  }

  function drawPetal(context, x, y, size, angle, color, alpha) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.fillStyle = withAlpha(color, alpha);
    context.beginPath();
    context.moveTo(0, -size);
    context.bezierCurveTo(size * 0.84, -size * 0.48, size * 0.78, size * 0.54, 0, size);
    context.bezierCurveTo(-size * 0.78, size * 0.54, -size * 0.84, -size * 0.48, 0, -size);
    context.fill();
    context.restore();
  }

  function drawSnowflake(context, x, y, radius, color, alpha, rotation) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation || 0);
    context.strokeStyle = withAlpha(color, alpha);
    context.lineWidth = Math.max(0.8, radius * 0.15);
    context.lineCap = "round";
    for (var arm = 0; arm < 6; arm += 1) {
      var angle = (Math.PI / 3) * arm;
      var dx = Math.cos(angle) * radius;
      var dy = Math.sin(angle) * radius;
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(dx, dy);
      context.stroke();
      if (radius > 3) {
        var twig = angle + Math.PI / 3;
        context.beginPath();
        context.moveTo(dx * 0.58, dy * 0.58);
        context.lineTo(dx * 0.58 + Math.cos(twig) * radius * 0.3, dy * 0.58 + Math.sin(twig) * radius * 0.3);
        context.stroke();
      }
    }
    context.restore();
  }

  function drawLantern(context, x, y, scale, glow, lit, color, t, swing) {
    var rotation = Math.sin(t * 1.2 + x * 0.01) * (swing == null ? 0.055 : swing);
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    if (lit) drawGlow(context, 0, 0, scale * 2.5, glow, 0.42);
    context.strokeStyle = withAlpha("#f8d48e", lit ? 0.88 : 0.38);
    context.lineWidth = Math.max(1, scale * 0.06);
    context.beginPath();
    context.moveTo(0, -scale * 1.7);
    context.lineTo(0, -scale * 1.05);
    context.stroke();
    context.fillStyle = lit ? "#d83f32" : "#5f2930";
    context.strokeStyle = lit ? "#f7c46a" : "#8e5c58";
    context.lineWidth = Math.max(1, scale * 0.06);
    roundRectPath(context, -scale * 0.72, -scale * 0.95, scale * 1.44, scale * 1.65, scale * 0.6);
    context.fill();
    context.stroke();
    context.strokeStyle = withAlpha("#ffe2a0", lit ? 0.65 : 0.22);
    for (var rib = -1; rib <= 1; rib += 1) {
      context.beginPath();
      context.ellipse(0, -scale * 0.12, Math.abs(rib) === 0 ? scale * 0.16 : scale * 0.52, scale * 0.74, 0, 0, Math.PI * 2);
      context.stroke();
    }
    context.fillStyle = withAlpha("#f7c566", lit ? 0.92 : 0.42);
    context.fillRect(-scale * 0.52, -scale * 1.02, scale * 1.04, scale * 0.15);
    context.fillRect(-scale * 0.45, scale * 0.69, scale * 0.9, scale * 0.13);
    context.strokeStyle = withAlpha(color || "#f6c56b", lit ? 0.9 : 0.35);
    context.beginPath();
    context.moveTo(-scale * 0.18, scale * 0.82);
    context.lineTo(-scale * 0.24, scale * 1.32);
    context.moveTo(0, scale * 0.82);
    context.lineTo(0, scale * 1.44);
    context.moveTo(scale * 0.18, scale * 0.82);
    context.lineTo(scale * 0.25, scale * 1.3);
    context.stroke();
    context.restore();
  }

  function drawPumpkin(context, x, y, scale, lit, t, index) {
    context.save();
    context.translate(x, y);
    if (lit) drawGlow(context, 0, 0, scale * 1.8, "#ff9338", 0.3 + Math.sin(t * 2.2 + index) * 0.05);
    context.fillStyle = lit ? "#ee7b2e" : "#713722";
    context.beginPath();
    context.ellipse(-scale * 0.4, 0, scale * 0.55, scale * 0.84, 0, 0, Math.PI * 2);
    context.ellipse(scale * 0.4, 0, scale * 0.55, scale * 0.84, 0, 0, Math.PI * 2);
    context.ellipse(0, 0, scale * 0.55, scale * 0.96, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#4c7135";
    roundRectPath(context, -scale * 0.1, -scale * 1.26, scale * 0.2, scale * 0.42, scale * 0.08);
    context.fill();
    if (lit) {
      context.fillStyle = "#ffe48a";
      context.beginPath();
      context.moveTo(-scale * 0.46, -scale * 0.16);
      context.lineTo(-scale * 0.16, -scale * 0.38);
      context.lineTo(-scale * 0.05, -scale * 0.08);
      context.closePath();
      context.moveTo(scale * 0.46, -scale * 0.16);
      context.lineTo(scale * 0.16, -scale * 0.38);
      context.lineTo(scale * 0.05, -scale * 0.08);
      context.closePath();
      context.fill();
      context.strokeStyle = "#ffe48a";
      context.lineWidth = Math.max(1, scale * 0.07);
      context.beginPath();
      context.moveTo(-scale * 0.4, scale * 0.3);
      context.quadraticCurveTo(-scale * 0.15, scale * 0.1, 0, scale * 0.34);
      context.quadraticCurveTo(scale * 0.15, scale * 0.1, scale * 0.4, scale * 0.3);
      context.stroke();
    }
    context.restore();
  }

  function drawMountainRidge(context, width, baseY, height, ridge, color) {
    context.beginPath();
    context.moveTo(0, baseY);
    var segments = ridge.length - 1;
    for (var index = 0; index <= segments; index += 1) {
      var x = (width * index) / segments;
      var y = baseY - height * ridge[index];
      if (index === 0) context.lineTo(x, y);
      else {
        var previousX = (width * (index - 1)) / segments;
        var middleX = (previousX + x) / 2;
        var previousY = baseY - height * ridge[index - 1];
        context.quadraticCurveTo(previousX + (middleX - previousX) * 0.72, previousY, middleX, (previousY + y) / 2);
        context.quadraticCurveTo(middleX + (x - middleX) * 0.55, y, x, y);
      }
    }
    context.lineTo(width, baseY + 12);
    context.lineTo(0, baseY + 12);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  }

  function drawItem(context, item, x, y, radius, palette, time) {
    var accent = palette.accent || "#df9258";
    var accent2 = palette.accent2 || "#73a9d0";
    var alias = {
      giftbox: "gift", redpacket: "redpacket", "christmas": "gift", "christmas-eve": "apple",
      "spring-festival": "redpacket", "lunar-new-year-eve": "firecracker", "lantern-festival": "lantern",
      "mid-autumn": "mooncake", "dragon-boat": "zongzi", "qixi": "heart", "double-eleven": "gift",
      "double-ninth": "flower", "national-day": "firework", "new-year": "firework",
      "new-years-eve": "firework", "party-day": "star", "army-day": "star", "halloween": "candy", "laba": "bean"
    };
    item = alias[item] || item || "star";
    context.save();
    context.translate(x, y);
    context.lineJoin = "round";
    context.lineCap = "round";
    if (item === "gift" || item === "redpacket") {
      context.fillStyle = item === "redpacket" ? "#df3c32" : accent;
      roundRectPath(context, -radius, -radius * 0.82, radius * 2, radius * 1.7, radius * 0.22);
      context.fill();
      context.fillStyle = "#ffe3a0";
      context.fillRect(-radius * 0.12, -radius * 0.82, radius * 0.24, radius * 1.7);
      context.fillRect(-radius, -radius * 0.08, radius * 2, radius * 0.2);
      context.beginPath();
      context.ellipse(0, -radius * 0.84, radius * 0.38, radius * 0.22, 0, 0, Math.PI * 2);
      context.fill();
    } else if (item === "dumpling") {
      context.fillStyle = "#fff8ea";
      context.strokeStyle = accent2;
      context.lineWidth = Math.max(1.5, radius * 0.12);
      context.beginPath();
      context.arc(0, radius * 0.2, radius, Math.PI, Math.PI * 2);
      context.quadraticCurveTo(0, radius * 0.88, -radius, radius * 0.2);
      context.fill();
      context.stroke();
      for (var pleat = -2; pleat <= 2; pleat += 1) {
        context.beginPath();
        context.moveTo(pleat * radius * 0.27, -radius * 0.62);
        context.lineTo(pleat * radius * 0.22, -radius * 0.2);
        context.stroke();
      }
    } else if (item === "zongzi") {
      context.fillStyle = "#4c9c67";
      context.beginPath();
      context.moveTo(0, -radius * 1.08);
      context.lineTo(radius * 0.92, radius * 0.72);
      context.lineTo(-radius * 0.92, radius * 0.72);
      context.closePath();
      context.fill();
      context.strokeStyle = "#d8efb5";
      context.lineWidth = Math.max(1.2, radius * 0.1);
      context.beginPath();
      context.moveTo(-radius * 0.64, -radius * 0.12);
      context.lineTo(radius * 0.64, radius * 0.28);
      context.moveTo(radius * 0.62, -radius * 0.18);
      context.lineTo(-radius * 0.62, radius * 0.24);
      context.stroke();
    } else if (item === "mooncake") {
      context.fillStyle = "#d69a45";
      context.beginPath();
      context.ellipse(0, 0, radius, radius * 0.78, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#ffe6a8";
      context.lineWidth = Math.max(1.4, radius * 0.1);
      context.stroke();
      context.beginPath();
      for (var petal = 0; petal < 8; petal += 1) {
        var angle = petal * Math.PI / 4;
        var px = Math.cos(angle) * radius * 0.44;
        var py = Math.sin(angle) * radius * 0.35;
        if (petal === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.closePath();
      context.stroke();
    } else if (item === "snow" || item === "ice") {
      drawSnowflake(context, 0, 0, radius, item === "ice" ? "#bfeeff" : "#ffffff", 0.95, time * 0.0005);
      drawGlow(context, 0, 0, radius * 1.4, "#bdefff", 0.22);
    } else if (item === "petal" || item === "flower" || item === "blossom" || item === "lotus") {
      for (var petalIndex = 0; petalIndex < 5; petalIndex += 1) {
        var petalAngle = (Math.PI * 2 * petalIndex) / 5 - Math.PI / 2;
        context.save();
        context.rotate(petalAngle);
        drawPetal(context, 0, -radius * 0.52, radius * 0.55, 0, item === "lotus" ? "#ff9bb4" : accent, 0.95);
        context.restore();
      }
      context.fillStyle = accent2;
      context.beginPath();
      context.arc(0, 0, radius * 0.25, 0, Math.PI * 2);
      context.fill();
    } else if (item === "leaf" || item === "sprout" || item === "grain" || item === "willow" || item === "mint") {
      drawLeaf(context, 0, 0, radius * 1.12, radius * 0.62, item === "leaf" ? -0.2 : 0, accent2, 1, palette.deep);
      context.strokeStyle = withAlpha(palette.deep, 0.5);
      context.lineWidth = Math.max(1, radius * 0.08);
      context.beginPath();
      context.moveTo(0, -radius * 0.75);
      context.lineTo(0, radius * 0.92);
      context.stroke();
    } else if (item === "heart") {
      drawHeart(context, 0, 0, radius * 0.88, accent, 1);
    } else if (item === "apple") {
      context.fillStyle = "#d9433f";
      context.beginPath();
      context.arc(0, radius * 0.08, radius * 0.88, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#56a46e";
      context.beginPath();
      context.ellipse(radius * 0.34, -radius * 0.74, radius * 0.36, radius * 0.18, -0.5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#67462e";
      context.lineWidth = Math.max(1.4, radius * 0.1);
      context.beginPath();
      context.moveTo(0, -radius * 0.72);
      context.lineTo(radius * 0.08, -radius * 1.12);
      context.stroke();
    } else if (item === "pumpkin") {
      drawPumpkin(context, 0, 0, radius * 0.88, true, time, 0);
    } else if (item === "balloon") {
      context.fillStyle = accent;
      context.beginPath();
      context.ellipse(0, -radius * 0.1, radius * 0.74, radius * 0.9, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = withAlpha("#ffffff", 0.34);
      context.lineWidth = Math.max(1, radius * 0.09);
      context.beginPath();
      context.moveTo(-radius * 0.3, -radius * 0.48);
      context.quadraticCurveTo(-radius * 0.56, -radius * 0.25, -radius * 0.2, radius * 0.08);
      context.stroke();
      context.strokeStyle = withAlpha(palette.deep, 0.65);
      context.beginPath();
      context.moveTo(0, radius * 0.74);
      context.quadraticCurveTo(radius * 0.22, radius * 1.1, -radius * 0.08, radius * 1.46);
      context.stroke();
    } else if (item === "firework" || item === "star" || item === "firecracker") {
      if (item === "firecracker") {
        context.fillStyle = "#da4033";
        roundRectPath(context, -radius * 0.34, -radius, radius * 0.68, radius * 1.75, radius * 0.2);
        context.fill();
        context.fillStyle = "#ffd06e";
        context.fillRect(-radius * 0.34, -radius * 0.28, radius * 0.68, radius * 0.18);
        context.strokeStyle = "#ffe5a0";
        context.lineWidth = Math.max(1.2, radius * 0.09);
        context.beginPath();
        context.moveTo(0, -radius);
        context.quadraticCurveTo(radius * 0.15, -radius * 1.34, radius * 0.3, -radius * 1.12);
        context.stroke();
      } else {
        drawGlow(context, 0, 0, radius * 1.15, accent2, 0.32);
        drawStar(context, 0, 0, radius, radius * 0.34, 8, 0, item === "star" ? accent2 : accent, 1);
      }
    } else if (item === "book") {
      context.fillStyle = accent;
      context.fillRect(-radius * 0.95, -radius * 0.72, radius * 0.46, radius * 1.44);
      context.fillRect(radius * 0.05, -radius * 0.72, radius * 0.46, radius * 1.44);
      context.fillStyle = "#fff4de";
      context.fillRect(-radius * 0.36, -radius * 0.58, radius * 0.16, radius * 1.16);
      context.fillRect(radius * 0.18, -radius * 0.58, radius * 0.16, radius * 1.16);
    } else if (item === "cloud") {
      context.fillStyle = "rgba(255,255,255,.92)";
      context.beginPath();
      context.arc(-radius * 0.45, radius * 0.1, radius * 0.5, 0, Math.PI * 2);
      context.arc(0, -radius * 0.16, radius * 0.64, 0, Math.PI * 2);
      context.arc(radius * 0.46, radius * 0.11, radius * 0.5, 0, Math.PI * 2);
      context.fill();
    } else if (item === "candy") {
      context.fillStyle = accent;
      context.beginPath();
      context.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(-radius * 0.43, 0);
      context.lineTo(-radius, -radius * 0.48);
      context.lineTo(-radius, radius * 0.48);
      context.closePath();
      context.moveTo(radius * 0.43, 0);
      context.lineTo(radius, -radius * 0.48);
      context.lineTo(radius, radius * 0.48);
      context.closePath();
      context.fill();
      context.strokeStyle = "rgba(255,255,255,.65)";
      context.lineWidth = Math.max(1, radius * 0.09);
      context.beginPath();
      context.arc(0, 0, radius * 0.3, 0.4, 4.2);
      context.stroke();
    } else if (item === "watermelon") {
      context.fillStyle = "#4d9e63";
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#eb5a57";
      context.beginPath();
      context.arc(0, 0, radius * 0.8, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#321e1e";
      for (var seed = 0; seed < 6; seed += 1) {
        var seedAngle = seed * 1.37;
        context.beginPath();
        context.ellipse(Math.cos(seedAngle) * radius * 0.38, Math.sin(seedAngle) * radius * 0.38, radius * 0.06, radius * 0.1, seedAngle, 0, Math.PI * 2);
        context.fill();
      }
    } else if (item === "sun") {
      drawGlow(context, 0, 0, radius * 1.5, accent2, 0.34);
      context.fillStyle = accent2;
      context.beginPath();
      context.arc(0, 0, radius * 0.56, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = accent2;
      context.lineWidth = Math.max(1.6, radius * 0.11);
      for (var ray = 0; ray < 8; ray += 1) {
        var rayAngle = (Math.PI * 2 * ray) / 8;
        context.beginPath();
        context.moveTo(Math.cos(rayAngle) * radius * 0.76, Math.sin(rayAngle) * radius * 0.76);
        context.lineTo(Math.cos(rayAngle) * radius, Math.sin(rayAngle) * radius);
        context.stroke();
      }
    } else if (item === "persimmon") {
      context.fillStyle = "#e9792f";
      context.beginPath();
      context.arc(0, radius * 0.06, radius * 0.88, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#4f7d45";
      for (var leafIndex = 0; leafIndex < 4; leafIndex += 1) {
        context.save();
        context.rotate(leafIndex * Math.PI / 2 + Math.PI / 4);
        context.beginPath();
        context.ellipse(0, -radius * 0.72, radius * 0.22, radius * 0.42, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }
    } else if (item === "lantern") {
      drawLantern(context, 0, radius * 0.2, radius * 0.7, accent2, true, accent2, time, 0.03);
    } else if (item === "raindrop" || item === "dew") {
      context.fillStyle = "#8fddff";
      context.beginPath();
      context.moveTo(0, -radius);
      context.bezierCurveTo(radius * 0.85, -radius * 0.1, radius * 0.84, radius * 0.8, 0, radius * 0.84);
      context.bezierCurveTo(-radius * 0.84, radius * 0.8, -radius * 0.85, -radius * 0.1, 0, -radius);
      context.fill();
      context.fillStyle = "rgba(255,255,255,.66)";
      context.beginPath();
      context.ellipse(-radius * 0.22, radius * 0.08, radius * 0.15, radius * 0.28, -0.4, 0, Math.PI * 2);
      context.fill();
    } else if (item === "coal") {
      context.fillStyle = "#302a33";
      context.beginPath();
      context.arc(0, 0, radius * 0.66, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#ffd06e";
      context.beginPath();
      context.arc(-radius * 0.24, -radius * 0.08, radius * 0.08, 0, Math.PI * 2);
      context.arc(radius * 0.24, -radius * 0.08, radius * 0.08, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = accent;
      context.beginPath();
      context.arc(0, 0, radius * 0.74, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#fff8e8";
      context.font = "700 " + Math.round(radius * 0.78) + "px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("福", 0, 1);
    }
    context.restore();
  }

  function createToneEngine() {
    var audioContext = null;
    var master = null;
    var enabled = false;
    function ensureContext() {
      if (audioContext) {
        if (audioContext.state === "suspended") audioContext.resume().catch(function () {});
        return audioContext;
      }
      var AudioClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioClass) return null;
      try {
        audioContext = new AudioClass();
        master = audioContext.createGain();
        master.gain.value = 0.14;
        master.connect(audioContext.destination);
      } catch (error) {
        audioContext = null;
        master = null;
      }
      return audioContext;
    }
    function note(frequency, duration, volume, delay, type) {
      if (!enabled) return;
      var audio = ensureContext();
      if (!audio || !master) return;
      var start = audio.currentTime + (delay || 0);
      var oscillator = audio.createOscillator();
      var gain = audio.createGain();
      oscillator.type = type || "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume || 0.14), start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.05);
    }
    return {
      isEnabled: function () { return enabled; },
      setEnabled: function (value) {
        enabled = !!value;
        if (enabled) {
          ensureContext();
          note(659.25, 0.28, 0.1, 0, "sine");
        }
      },
      chime: function (step) {
        var notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
        var index = Math.abs(Number(step) || 0) % notes.length;
        note(notes[index], 0.42, 0.14, 0, "sine");
        note(notes[(index + 2) % notes.length], 0.36, 0.07, 0.08, "triangle");
      },
      sparkle: function () {
        note(1046.5, 0.22, 0.09, 0, "sine");
        note(1318.5, 0.24, 0.07, 0.06, "sine");
        note(1567.98, 0.3, 0.05, 0.13, "triangle");
      },
      thud: function () {
        note(146.83, 0.16, 0.16, 0, "triangle");
        note(110, 0.18, 0.08, 0.03, "sine");
      },
      fanfare: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (frequency, index) {
          note(frequency, 0.5, 0.1, index * 0.085, "triangle");
        });
      },
      destroy: function () {
        enabled = false;
        if (audioContext) {
          try { audioContext.close(); } catch (error) {}
          audioContext = null;
          master = null;
        }
      }
    };
  }

  function showLocalToast(container, message) {
    var toast = container.querySelector(".hx-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("is-show");
    void toast.offsetWidth;
    toast.classList.add("is-show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { toast.classList.remove("is-show"); }, 2200);
  }

  function copyText(text, message, container) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (error) {}
      area.remove();
    }
    function done() {
      if (window.HUAFestival && typeof window.HUAFestival.showToast === "function") window.HUAFestival.showToast(message);
      else showLocalToast(container, message);
      var toast = document.getElementById("festivalToast");
      if (toast) {
        toast.textContent = message;
        toast.hidden = false;
        toast.classList.remove("is-show");
        void toast.offsetWidth;
        toast.classList.add("is-show");
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () { toast.hidden = true; }, 2400);
      }
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); done(); });
      return;
    }
    fallback();
    done();
  }

  function readBest(key) {
    try { return Number(localStorage.getItem(key) || 0) || 0; } catch (error) { return 0; }
  }

  function writeBest(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (error) {}
  }

  function setupCanvas(canvas, fallbackWidth, fallbackHeight) {
    var context = canvas.getContext("2d", { alpha: false });
    var metrics = { width: fallbackWidth, height: fallbackHeight, dpr: 1, context: context };
    function resize() {
      var rect = canvas.getBoundingClientRect();
      metrics.width = Math.max(280, rect.width || fallbackWidth);
      metrics.height = Math.max(240, rect.height || fallbackHeight);
      metrics.dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(metrics.width * metrics.dpr);
      canvas.height = Math.round(metrics.height * metrics.dpr);
      context.setTransform(metrics.dpr, 0, 0, metrics.dpr, 0, 0);
    }
    resize();
    return { metrics: metrics, resize: resize };
  }

  /* ---------- High quality mini games ---------- */
  function buildGameShell(container, config, badge) {
    container.innerHTML = [
      '<div class="festival-game-shell hx-game" data-hx-game>',
      '<canvas class="fg-canvas hx-game-canvas" aria-label="' + escapeHtml(config.game.title) + '"></canvas>',
      '<div class="hx-game-hud">',
      '<div class="hx-game-stats">',
      '<span class="hx-stat"><small>得分</small><b data-score>0</b></span>',
      '<span class="hx-stat"><small>连击</small><b data-combo>×1</b></span>',
      '<span class="hx-stat"><small>时间</small><b><i data-time>30</i>s</b></span>',
      '<span class="hx-stat hx-stat--best"><small>最佳</small><b data-best>0</b></span>',
      "</div>",
      '<div class="hx-game-tools">',
      '<span class="hx-badge">' + escapeHtml(badge) + "</span>",
      '<button type="button" class="hx-round-btn" data-game-sound aria-label="切换游戏声音" aria-pressed="false">' + icon("mute") + "</button>",
      '<button type="button" class="hx-round-btn" data-pause aria-label="暂停游戏" disabled>' + icon("pause") + "</button>",
      "</div>",
      "</div>",
      '<div class="fg-overlay hx-game-overlay">',
      '<div class="hx-overlay-card">',
      '<small class="hx-overlay-kicker">' + escapeHtml(config.name) + " · " + escapeHtml(badge) + "</small>",
      '<h3 data-msg>' + escapeHtml(config.game.title) + "</h3>",
      '<p class="hx-overlay-desc">' + escapeHtml(config.game.desc) + "</p>",
      '<div class="hx-overlay-tips" data-game-tips></div>',
      '<div class="hx-overlay-actions"><button type="button" class="hx-primary-btn" data-start>开始游戏</button></div>',
      "</div>",
      "</div>",
      '<div class="hx-toast" role="status" aria-live="polite"></div>',
      "</div>"
    ].join("");
    return {
      root: container.querySelector("[data-hx-game]"),
      canvas: container.querySelector("canvas"),
      score: container.querySelector("[data-score]"),
      combo: container.querySelector("[data-combo]"),
      time: container.querySelector("[data-time]"),
      best: container.querySelector("[data-best]"),
      overlay: container.querySelector(".fg-overlay"),
      msg: container.querySelector("[data-msg]"),
      desc: container.querySelector(".hx-overlay-desc"),
      tips: container.querySelector("[data-game-tips]"),
      start: container.querySelector("[data-start]"),
      pause: container.querySelector("[data-pause]"),
      sound: container.querySelector("[data-game-sound]")
    };
  }

  function bindGameAudio(ui, config) {
    var audio = createToneEngine();
    ui.sound.addEventListener("click", function () {
      audio.setEnabled(!audio.isEnabled());
      ui.sound.setAttribute("aria-pressed", String(audio.isEnabled()));
      ui.sound.innerHTML = icon(audio.isEnabled() ? "volume" : "mute");
      ui.sound.classList.toggle("is-active", audio.isEnabled());
    });
    return audio;
  }

  function drawGameBackdrop(context, width, height, palette, time, variant) {
    var a = palette.accent || "#db8e57";
    var b = palette.accent2 || "#73a9d2";
    var sky = context.createLinearGradient(0, 0, width * 0.2, height);
    if (variant === "night") {
      sky.addColorStop(0, "#071120");
      sky.addColorStop(0.58, darken(palette.deep || "#1a3448", 0.35));
      sky.addColorStop(1, "#0d1727");
    } else {
      sky.addColorStop(0, mixColor(palette.deep || "#28465a", "#06111f", 0.55));
      sky.addColorStop(0.62, mixColor(palette.deep || "#28465a", a, 0.18));
      sky.addColorStop(1, mixColor(palette.deep || "#28465a", "#07111d", 0.68));
    }
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);
    var glowColor = mixColor(a, "#ffffff", 0.22);
    drawGlow(context, width * 0.17, height * 0.18, width * 0.36, glowColor, 0.14);
    drawGlow(context, width * 0.84, height * 0.26, width * 0.3, b, 0.12);
    for (var index = 0; index < 44; index += 1) {
      var x = (index * 137.5 + Math.sin(index * 1.7) * 23) % width;
      var y = (index * 83.3) % (height * 0.72);
      var pulse = 0.24 + 0.28 * (0.5 + 0.5 * Math.sin(time * 0.0014 + index * 0.8));
      context.fillStyle = withAlpha("#fff8e8", pulse);
      context.beginPath();
      context.arc(x, y, index % 7 === 0 ? 1.8 : 1.05, 0, Math.PI * 2);
      context.fill();
    }
    var far = [];
    var near = [];
    for (var ridge = 0; ridge <= 10; ridge += 1) {
      far.push(0.42 + 0.18 * Math.sin(ridge * 0.83 + 0.2) + 0.05 * Math.sin(ridge * 1.9));
      near.push(0.42 + 0.14 * Math.sin(ridge * 0.67 + 2.1) + 0.04 * Math.cos(ridge * 2.2));
    }
    drawMountainRidge(context, width, height * 0.82, height * 0.2, far, withAlpha(mixColor(palette.deep || "#1f3548", "#07111d", 0.45), 0.9));
    drawMountainRidge(context, width, height * 0.88, height * 0.18, near, withAlpha(darken(palette.deep || "#1f3548", 0.38), 0.96));
    var floor = context.createLinearGradient(0, height * 0.82, 0, height);
    floor.addColorStop(0, withAlpha(a, 0.16));
    floor.addColorStop(1, "rgba(4,10,18,.92)");
    context.fillStyle = floor;
    context.fillRect(0, height * 0.82, width, height * 0.18);
  }

  function updateComboView(ui, combo) {
    var multiplier = Math.min(5, 1 + Math.floor(combo / 3));
    ui.combo.textContent = "×" + multiplier;
    ui.combo.classList.toggle("is-hot", multiplier >= 3);
  }

  function createCatchGame(container, config, palette) {
    var ui = buildGameShell(container, config, "接住好运");
    var audio = bindGameAudio(ui, config);
    var setup = setupCanvas(ui.canvas, 760, 460);
    var context = setup.metrics.context;
    var bestKey = "hua-festival-catch-best-" + config.id;
    var best = readBest(bestKey);
    ui.best.textContent = best;
    ui.tips.innerHTML = '<span><kbd>←</kbd><kbd>→</kbd> 或移动鼠标控制</span><span>连击越高，单次得分越高</span><span>避开煤球</span>';
    var width = 760;
    var height = 460;
    var playerX = 380;
    var keys = { left: false, right: false };
    var drops = [];
    var effects = [];
    var floaters = [];
    var score = 0;
    var combo = 0;
    var multiplier = 1;
    var timeLeft = 30;
    var playing = false;
    var paused = false;
    var startAt = 0;
    var endAt = 0;
    var spawnAt = 0;
    var elapsedPaused = 0;
    var pauseStarted = 0;
    var lastTime = 0;
    var raf = 0;
    var destroyed = false;
    var shake = 0;
    var lastDisplaySecond = 30;
    var item = config.game.item || config.motif || "star";

    function resize() {
      setup.resize();
      width = setup.metrics.width;
      height = setup.metrics.height;
      playerX = clamp(playerX, 56, width - 56);
    }

    function addEffects(x, y, color, amount, kind) {
      for (var index = 0; index < amount; index += 1) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 40 + Math.random() * 170;
        effects.push({
          x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 30,
          life: 0.55 + Math.random() * 0.45, maxLife: 1, size: 2 + Math.random() * 4,
          color: color, kind: kind || "spark", rot: Math.random() * 6
        });
      }
      if (effects.length > 220) effects.splice(0, effects.length - 220);
    }

    function addFloater(x, y, text, color) {
      floaters.push({ x: x, y: y, text: text, color: color, life: 0.9 });
      if (floaters.length > 12) floaters.shift();
    }

    function spawnDrop() {
      var progress = clamp((startAt + 30000 - endAt + elapsedPaused) / 30000, 0, 1);
      var badChance = progress > 0.14 ? 0.11 : 0;
      var bad = Math.random() < badChance;
      var golden = !bad && Math.random() < 0.13;
      drops.push({
        x: 44 + Math.random() * Math.max(20, width - 88),
        y: -34,
        vy: height * (0.25 + progress * 0.15) * (0.86 + Math.random() * 0.3),
        r: golden ? 25 : 20 + Math.random() * 6,
        rot: (Math.random() - 0.5) * 0.5,
        spin: (Math.random() - 0.5) * 1.2,
        bad: bad,
        golden: golden,
        phase: Math.random() * Math.PI * 2
      });
    }

    function finish() {
      playing = false;
      paused = false;
      ui.pause.disabled = true;
      ui.pause.innerHTML = icon("pause");
      var isBest = score > best;
      if (isBest) {
        best = score;
        writeBest(bestKey, best);
        ui.best.textContent = best;
      }
      ui.overlay.classList.remove("is-hidden");
      ui.msg.textContent = score >= 160 ? "手感火热，收获满满！" : score >= 80 ? "这一轮很稳！" : "好运正在慢慢聚拢";
      ui.desc.textContent = "本轮收获 " + score + " 分" + (isBest ? " · 刷新了个人最佳" : " · 个人最佳 " + best + " 分");
      ui.start.textContent = "再玩一次";
      audio.fanfare();
    }

    function start() {
      resize();
      drops = [];
      effects = [];
      floaters = [];
      score = 0;
      combo = 0;
      multiplier = 1;
      timeLeft = 30;
      lastDisplaySecond = 30;
      playing = true;
      paused = false;
      elapsedPaused = 0;
      ui.score.textContent = "0";
      ui.time.textContent = "30";
      updateComboView(ui, 0);
      ui.overlay.classList.add("is-hidden");
      ui.pause.disabled = false;
      ui.pause.innerHTML = icon("pause");
      var now = performance.now();
      startAt = now;
      endAt = now + 30000;
      spawnAt = now + 180;
      lastTime = now;
      audio.chime(0);
    }

    function togglePause() {
      if (!playing) return;
      var now = performance.now();
      paused = !paused;
      if (paused) {
        pauseStarted = now;
        ui.pause.innerHTML = icon("play");
        ui.pause.setAttribute("aria-label", "继续游戏");
        showLocalToast(ui.root, "已暂停，按空格或按钮继续");
      } else {
        var delta = now - pauseStarted;
        endAt += delta;
        spawnAt += delta;
        elapsedPaused += delta;
        lastTime = now;
        ui.pause.innerHTML = icon("pause");
        ui.pause.setAttribute("aria-label", "暂停游戏");
      }
    }

    function draw(now) {
      if (destroyed) return;
      var delta = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      context.setTransform(setup.metrics.dpr, 0, 0, setup.metrics.dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      var shakeX = 0;
      var shakeY = 0;
      if (shake > 0.1) {
        shakeX = (Math.random() - 0.5) * shake;
        shakeY = (Math.random() - 0.5) * shake;
        shake *= Math.pow(0.02, delta);
      }
      context.save();
      context.translate(shakeX, shakeY);
      drawGameBackdrop(context, width, height, palette, now, config.tone === "winter" || config.tone === "night" ? "night" : "day");
      if (playing && !paused) {
        if (keys.left || keys.right) {
          var keySpeed = 560;
          if (keys.left) playerX -= keySpeed * delta;
          if (keys.right) playerX += keySpeed * delta;
          playerX = clamp(playerX, 56, width - 56);
        }
        if (now >= spawnAt) {
          var progress = clamp(1 - (endAt - now) / 30000, 0, 1);
          spawnAt = now + lerp(470, 310, progress) + Math.random() * 150;
          spawnDrop();
          if (progress > 0.56 && Math.random() < 0.28) setTimeout(function () { if (playing && !paused && !destroyed) spawnDrop(); }, 95);
        }
        for (var index = drops.length - 1; index >= 0; index -= 1) {
          var drop = drops[index];
          drop.y += drop.vy * delta;
          drop.x += Math.sin(now * 0.0012 + drop.phase) * 12 * delta;
          drop.rot += drop.spin * delta;
          if (drop.y >= height - 90 && Math.abs(drop.x - playerX) < 62) {
            if (drop.bad) {
              score = Math.max(0, score - 8);
              combo = 0;
              multiplier = 1;
              shake = 12;
              audio.thud();
              addEffects(drop.x, drop.y, "#c68cff", 14, "smoke");
              addFloater(drop.x, drop.y - 20, "-8", "#ff9ca9");
            } else {
              combo += 1;
              multiplier = Math.min(5, 1 + Math.floor(combo / 3));
              var gain = (drop.golden ? 24 : 10) * multiplier;
              score += gain;
              shake = Math.min(7, combo * 0.7);
              audio.chime(combo);
              addEffects(drop.x, drop.y, drop.golden ? "#ffe08a" : palette.accent, drop.golden ? 24 : 12, "spark");
              addFloater(drop.x, drop.y - 26, "+" + gain + (multiplier > 1 ? "  ×" + multiplier : ""), drop.golden ? "#ffe38b" : "#ffffff");
            }
            ui.score.textContent = score;
            updateComboView(ui, combo);
            drops.splice(index, 1);
            continue;
          }
          if (drop.y > height + 40) {
            if (!drop.bad && combo > 0) {
              combo = Math.max(0, combo - 1);
              updateComboView(ui, combo);
            }
            drops.splice(index, 1);
          }
        }
        timeLeft = Math.max(0, (endAt - now) / 1000);
        var second = Math.ceil(timeLeft);
        if (second !== lastDisplaySecond) {
          lastDisplaySecond = second;
          ui.time.textContent = second;
        }
        if (now >= endAt) finish();
      }
      drawGlow(context, playerX, height - 44, 100, palette.accent, 0.15);
      for (var dropIndex = 0; dropIndex < drops.length; dropIndex += 1) {
        var activeDrop = drops[dropIndex];
        if (activeDrop.golden) drawGlow(context, activeDrop.x, activeDrop.y, 46, "#ffd978", 0.34);
        if (activeDrop.bad) drawGlow(context, activeDrop.x, activeDrop.y, 42, "#9b72dd", 0.25);
        context.save();
        context.translate(activeDrop.x, activeDrop.y);
        context.rotate(activeDrop.rot);
        drawItem(context, activeDrop.bad ? "coal" : item, 0, 0, activeDrop.r, palette, now);
        context.restore();
      }
      var playerWidth = 112;
      var playerY = height - 66;
      context.save();
      context.translate(playerX, playerY);
      context.fillStyle = withAlpha(palette.deep || "#223647", 0.92);
      context.strokeStyle = withAlpha(palette.accent2 || "#e9bb72", 0.9);
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(-playerWidth / 2, -10);
      context.quadraticCurveTo(-playerWidth / 2 + 8, 38, 0, 38);
      context.quadraticCurveTo(playerWidth / 2 - 8, 38, playerWidth / 2, -10);
      context.closePath();
      context.fill();
      context.stroke();
      context.strokeStyle = palette.accent;
      context.lineWidth = 6;
      context.beginPath();
      context.ellipse(0, -10, playerWidth / 2, 15, 0, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = withAlpha("#ffffff", 0.16);
      context.beginPath();
      context.ellipse(0, -10, playerWidth / 2 - 10, 8, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#ffe1a2";
      for (var stitch = -2; stitch <= 2; stitch += 1) {
        context.beginPath();
        context.arc(stitch * 18, 12 + Math.abs(stitch) * -2, 2.2, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
      for (var effectIndex = effects.length - 1; effectIndex >= 0; effectIndex -= 1) {
        var effect = effects[effectIndex];
        effect.life -= delta;
        effect.maxLife = effect.maxLife || 1;
        effect.x += effect.vx * delta;
        effect.y += effect.vy * delta;
        effect.vy += 110 * delta;
        effect.vx *= Math.pow(0.1, delta);
        effect.rot += delta * 3;
        if (effect.life <= 0) {
          effects.splice(effectIndex, 1);
          continue;
        }
        var effectAlpha = clamp(effect.life / 0.7, 0, 1);
        if (effect.kind === "smoke") drawGlow(context, effect.x, effect.y, effect.size * 3.2, effect.color, effectAlpha * 0.3);
        else drawSpark(context, effect.x, effect.y, effect.size * 1.5, effect.color, effectAlpha, effect.rot);
      }
      for (var floatIndex = floaters.length - 1; floatIndex >= 0; floatIndex -= 1) {
        var floater = floaters[floatIndex];
        floater.life -= delta;
        floater.y -= 46 * delta;
        if (floater.life <= 0) {
          floaters.splice(floatIndex, 1);
          continue;
        }
        context.save();
        context.globalAlpha = clamp(floater.life / 0.45, 0, 1);
        context.fillStyle = floater.color;
        context.font = "700 16px system-ui, sans-serif";
        context.textAlign = "center";
        context.fillText(floater.text, floater.x, floater.y);
        context.restore();
      }
      context.restore();
      raf = requestAnimationFrame(draw);
    }

    function pointer(event) {
      if (!playing) start();
      var rect = ui.canvas.getBoundingClientRect();
      var clientX = event.touches ? event.touches[0].clientX : event.clientX;
      playerX = clamp(clientX - rect.left, 56, width - 56);
      if (event.cancelable) event.preventDefault();
    }
    function keydown(event) {
      var target = event.target;
      if (target && /input|textarea|select/i.test(target.tagName || "")) return;
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") keys.left = true;
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") keys.right = true;
      if (event.code === "Space" && playing) {
        event.preventDefault();
        togglePause();
      }
    }
    function keyup(event) {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") keys.left = false;
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") keys.right = false;
    }
    ui.start.addEventListener("click", start);
    ui.pause.addEventListener("click", togglePause);
    ui.canvas.addEventListener("pointermove", pointer);
    ui.canvas.addEventListener("pointerdown", pointer);
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("resize", resize, { passive: true });
    resize();
    raf = requestAnimationFrame(draw);
    return function () {
      destroyed = true;
      cancelAnimationFrame(raf);
      ui.canvas.removeEventListener("pointermove", pointer);
      ui.canvas.removeEventListener("pointerdown", pointer);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("resize", resize);
      audio.destroy();
    };
  }

  function createTargetGame(container, config, palette) {
    var ui = buildGameShell(container, config, "点中好运");
    var audio = bindGameAudio(ui, config);
    var setup = setupCanvas(ui.canvas, 760, 460);
    var context = setup.metrics.context;
    var bestKey = "hua-festival-target-best-" + config.id;
    var best = readBest(bestKey);
    ui.best.textContent = best;
    ui.tips.innerHTML = "<span>点击冒出的目标得分</span><span>连击提升倍率</span><span>别点暗影煤球</span>";
    var width = 760;
    var height = 460;
    var targets = [];
    var effects = [];
    var floaters = [];
    var score = 0;
    var combo = 0;
    var timeLeft = 30;
    var playing = false;
    var paused = false;
    var startAt = 0;
    var endAt = 0;
    var spawnAt = 0;
    var pauseStarted = 0;
    var lastTime = 0;
    var lastDisplaySecond = 30;
    var raf = 0;
    var destroyed = false;
    var shake = 0;
    var item = config.game.item || "firework";

    function resize() {
      setup.resize();
      width = setup.metrics.width;
      height = setup.metrics.height;
    }

    function spawnTarget() {
      var bad = Math.random() < 0.17;
      var golden = !bad && Math.random() < 0.13;
      var radius = golden ? 30 : 23 + Math.random() * 8;
      var x = radius + 36 + Math.random() * Math.max(40, width - (radius + 36) * 2);
      var y = 88 + radius + Math.random() * Math.max(80, height - 205 - radius * 2);
      var life = Math.max(1250, 2350 - (startAt + 30000 - endAt) * 0.022);
      targets.push({
        x: x, y: y, r: radius, bad: bad, golden: golden,
        born: performance.now(), life: life, phase: Math.random() * 6.28,
        drift: (Math.random() - 0.5) * 16
      });
    }

    function addEffects(x, y, color, amount) {
      for (var index = 0; index < amount; index += 1) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 55 + Math.random() * 190;
        effects.push({
          x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 0.5 + Math.random() * 0.4, size: 2 + Math.random() * 4,
          color: color, rot: Math.random() * 6
        });
      }
      if (effects.length > 240) effects.splice(0, effects.length - 240);
    }

    function addFloater(x, y, text, color) {
      floaters.push({ x: x, y: y, text: text, color: color, life: 0.9 });
    }

    function finish() {
      playing = false;
      paused = false;
      ui.pause.disabled = true;
      ui.pause.innerHTML = icon("pause");
      var isBest = score > best;
      if (isBest) {
        best = score;
        writeBest(bestKey, best);
        ui.best.textContent = best;
      }
      ui.overlay.classList.remove("is-hidden");
      ui.msg.textContent = score >= 180 ? "每一击都漂亮！" : score >= 90 ? "好运都被你接住了" : "下一轮一定更准";
      ui.desc.textContent = "本轮收获 " + score + " 分" + (isBest ? " · 刷新了个人最佳" : " · 个人最佳 " + best + " 分");
      ui.start.textContent = "再玩一次";
      audio.fanfare();
    }

    function start() {
      resize();
      targets = [];
      effects = [];
      floaters = [];
      score = 0;
      combo = 0;
      timeLeft = 30;
      lastDisplaySecond = 30;
      playing = true;
      paused = false;
      ui.score.textContent = "0";
      ui.time.textContent = "30";
      updateComboView(ui, 0);
      ui.overlay.classList.add("is-hidden");
      ui.pause.disabled = false;
      ui.pause.innerHTML = icon("pause");
      var now = performance.now();
      startAt = now;
      endAt = now + 30000;
      spawnAt = now + 180;
      lastTime = now;
      audio.chime(0);
    }

    function togglePause() {
      if (!playing) return;
      var now = performance.now();
      paused = !paused;
      if (paused) {
        pauseStarted = now;
        ui.pause.innerHTML = icon("play");
        showLocalToast(ui.root, "已暂停，按空格或按钮继续");
      } else {
        var delta = now - pauseStarted;
        endAt += delta;
        spawnAt += delta;
        targets.forEach(function (target) { target.born += delta; });
        lastTime = now;
        ui.pause.innerHTML = icon("pause");
      }
    }

    function draw(now) {
      if (destroyed) return;
      var delta = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      context.setTransform(setup.metrics.dpr, 0, 0, setup.metrics.dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      var shakeX = 0;
      var shakeY = 0;
      if (shake > 0.1) {
        shakeX = (Math.random() - 0.5) * shake;
        shakeY = (Math.random() - 0.5) * shake;
        shake *= Math.pow(0.02, delta);
      }
      context.save();
      context.translate(shakeX, shakeY);
      drawGameBackdrop(context, width, height, palette, now, "night");
      if (playing && !paused) {
        if (now >= spawnAt) {
          var progress = clamp(1 - (endAt - now) / 30000, 0, 1);
          spawnAt = now + lerp(500, 315, progress) + Math.random() * 120;
          spawnTarget();
          if (progress > 0.62 && Math.random() < 0.25) setTimeout(function () { if (playing && !paused && !destroyed) spawnTarget(); }, 90);
        }
        for (var index = targets.length - 1; index >= 0; index -= 1) {
          var target = targets[index];
          if (now - target.born > target.life) {
            targets.splice(index, 1);
            continue;
          }
          target.x += Math.sin(now * 0.0014 + target.phase) * target.drift * delta;
        }
        timeLeft = Math.max(0, (endAt - now) / 1000);
        var second = Math.ceil(timeLeft);
        if (second !== lastDisplaySecond) {
          lastDisplaySecond = second;
          ui.time.textContent = second;
        }
        if (now >= endAt) finish();
      }
      for (var targetIndex = 0; targetIndex < targets.length; targetIndex += 1) {
        var active = targets[targetIndex];
        var age = clamp((now - active.born) / active.life, 0, 1);
        var reveal = age < 0.1 ? age / 0.1 : age > 0.84 ? (1 - age) / 0.16 : 1;
        var scale = easeOutCubic(clamp(reveal, 0, 1));
        var pulse = 1 + Math.sin(now * 0.004 + active.phase) * 0.04;
        var radius = active.r * (0.45 + scale * 0.55) * pulse;
        var color = active.bad ? "#b488ff" : active.golden ? "#ffd56e" : palette.accent;
        context.save();
        context.globalAlpha = clamp(reveal * 1.2, 0, 1);
        drawGlow(context, active.x, active.y, radius * 2.3, color, 0.22);
        context.strokeStyle = withAlpha(color, 0.62);
        context.lineWidth = 2;
        context.beginPath();
        context.arc(active.x, active.y, radius + 7 + Math.sin(now * 0.004 + active.phase) * 2, 0, Math.PI * 2);
        context.stroke();
        if (active.golden) {
          context.strokeStyle = withAlpha("#ffe6a5", 0.65);
          context.setLineDash([4, 5]);
          context.beginPath();
          context.arc(active.x, active.y, radius + 15, now * 0.001, now * 0.001 + Math.PI * 2);
          context.stroke();
          context.setLineDash([]);
        }
        drawItem(context, active.bad ? "coal" : item, active.x, active.y, radius, palette, now);
        context.restore();
      }
      for (var effectIndex = effects.length - 1; effectIndex >= 0; effectIndex -= 1) {
        var effect = effects[effectIndex];
        effect.life -= delta;
        effect.x += effect.vx * delta;
        effect.y += effect.vy * delta;
        effect.vy += 90 * delta;
        effect.vx *= Math.pow(0.12, delta);
        effect.rot += delta * 3;
        if (effect.life <= 0) {
          effects.splice(effectIndex, 1);
          continue;
        }
        drawSpark(context, effect.x, effect.y, effect.size * 1.5, effect.color, clamp(effect.life / 0.6, 0, 1), effect.rot);
      }
      for (var floatIndex = floaters.length - 1; floatIndex >= 0; floatIndex -= 1) {
        var floater = floaters[floatIndex];
        floater.life -= delta;
        floater.y -= 48 * delta;
        if (floater.life <= 0) {
          floaters.splice(floatIndex, 1);
          continue;
        }
        context.save();
        context.globalAlpha = clamp(floater.life / 0.45, 0, 1);
        context.fillStyle = floater.color;
        context.font = "700 16px system-ui, sans-serif";
        context.textAlign = "center";
        context.fillText(floater.text, floater.x, floater.y);
        context.restore();
      }
      context.restore();
      raf = requestAnimationFrame(draw);
    }

    function hit(event) {
      if (!playing) {
        start();
        return;
      }
      if (paused) return;
      var rect = ui.canvas.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      for (var index = targets.length - 1; index >= 0; index -= 1) {
        var target = targets[index];
        if (Math.hypot(x - target.x, y - target.y) <= target.r + 14) {
          if (target.bad) {
            score = Math.max(0, score - 8);
            combo = 0;
            shake = 11;
            audio.thud();
            addEffects(target.x, target.y, "#bb8cff", 16);
            addFloater(target.x, target.y - 22, "-8", "#ff9bab");
          } else {
            combo += 1;
            var multiplier = Math.min(5, 1 + Math.floor(combo / 3));
            var gain = (target.golden ? 22 : 10) * multiplier;
            score += gain;
            shake = Math.min(7, combo * 0.6);
            audio.chime(combo);
            addEffects(target.x, target.y, target.golden ? "#ffe08a" : palette.accent, target.golden ? 28 : 14);
            addFloater(target.x, target.y - 24, "+" + gain + (multiplier > 1 ? "  ×" + multiplier : ""), target.golden ? "#ffe38b" : "#ffffff");
          }
          ui.score.textContent = score;
          updateComboView(ui, combo);
          targets.splice(index, 1);
          break;
        }
      }
    }

    function keydown(event) {
      var target = event.target;
      if (target && /input|textarea|select/i.test(target.tagName || "")) return;
      if (event.code === "Space" && playing) {
        event.preventDefault();
        togglePause();
      }
    }
    ui.start.addEventListener("click", start);
    ui.pause.addEventListener("click", togglePause);
    ui.canvas.addEventListener("pointerdown", hit);
    window.addEventListener("keydown", keydown);
    window.addEventListener("resize", resize, { passive: true });
    resize();
    raf = requestAnimationFrame(draw);
    return function () {
      destroyed = true;
      cancelAnimationFrame(raf);
      ui.canvas.removeEventListener("pointerdown", hit);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("resize", resize);
      audio.destroy();
    };
  }

  function createMemoryGame(container, config, palette) {
    var iconSets = {
      christmas: ["树", "礼", "雪", "铃", "星", "鹿", "袜", "饼"],
      "christmas-eve": ["星", "苹", "铃", "烛", "愿", "礼", "雪", "树"],
      "spring-festival": ["福", "春", "灯", "龙", "橘", "炮", "红", "喜"],
      "lantern-festival": ["灯", "月", "福", "星", "圆", "谜", "糖", "喜"],
      "mid-autumn": ["月", "饼", "兔", "桂", "灯", "圆", "秋", "香"],
      "dragon-boat": ["粽", "舟", "艾", "龙", "水", "香", "安", "夏"],
      standard: ["福", "星", "月", "花", "春", "秋", "云", "喜"]
    };
    var glyphs = iconSets[config.id] || iconSets[config.tone] || iconSets.standard;
    var deck = glyphs.concat(glyphs).map(function (glyph, index) {
      return { glyph: glyph, index: index, matched: false };
    }).sort(function () { return Math.random() - 0.5; });
    container.innerHTML = [
      '<div class="festival-memory hx-memory">',
      '<div class="fm-status hx-memory-stats">',
      '<span><small>配对</small><b data-matched>0</b>/8</span>',
      '<span><small>步数</small><b data-moves>0</b></span>',
      '<span><small>时间</small><b data-time>0</b>s</span>',
      '<span><small>最佳</small><b data-memory-best>0</b>步</span>',
      "</div>",
      '<div class="fm-grid hx-memory-grid" role="grid" aria-label="' + escapeHtml(config.game.title) + '">',
      deck.map(function (card, index) {
        return '<button type="button" class="fm-card hx-memory-card" data-card="' + index + '" role="gridcell" aria-label="翻开第 ' + (index + 1) + ' 张卡片"><span class="fm-back hx-card-back">' + icon("sparkle") + '</span><span class="fm-face hx-card-face">' + escapeHtml(card.glyph) + "</span></button>";
      }).join(""),
      "</div>",
      '<div class="fm-win hx-memory-win" hidden><div><small>全部配对完成</small><b>记忆力满格！</b><span data-win-text></span><div class="hx-overlay-actions"><button type="button" class="hx-primary-btn" data-reset>再玩一次</button></div></div></div>',
      '<div class="hx-toast" role="status" aria-live="polite"></div>',
      "</div>"
    ].join("");
    var root = container.querySelector(".hx-memory");
    var grid = container.querySelector(".fm-grid");
    var matchedEl = container.querySelector("[data-matched]");
    var movesEl = container.querySelector("[data-moves]");
    var timeEl = container.querySelector("[data-time]");
    var bestEl = container.querySelector("[data-memory-best]");
    var winEl = container.querySelector(".fm-win");
    var winText = container.querySelector("[data-win-text]");
    var reset = container.querySelector("[data-reset]");
    var audio = createToneEngine();
    var soundBtn = document.createElement("button");
    soundBtn.type = "button";
    soundBtn.className = "hx-round-btn hx-memory-sound";
    soundBtn.setAttribute("aria-label", "切换游戏声音");
    soundBtn.innerHTML = icon("mute");
    root.appendChild(soundBtn);
    soundBtn.addEventListener("click", function () {
      audio.setEnabled(!audio.isEnabled());
      soundBtn.innerHTML = icon(audio.isEnabled() ? "volume" : "mute");
      soundBtn.classList.toggle("is-active", audio.isEnabled());
    });
    var bestKey = "hua-festival-memory-best-" + config.id;
    var bestMoves = readBest(bestKey);
    bestEl.textContent = bestMoves || "--";
    var open = [];
    var matched = 0;
    var moves = 0;
    var lock = false;
    var started = false;
    var startAt = 0;
    var timer = 0;
    var pendingTimers = [];
    var destroyed = false;

    function schedule(callback, delay) {
      var id = setTimeout(function () {
        if (!destroyed) callback();
      }, delay);
      pendingTimers.push(id);
    }

    function tick() {
      if (destroyed || !started || matched === 8) return;
      timeEl.textContent = Math.floor((Date.now() - startAt) / 1000);
    }

    function resetGame() {
      pendingTimers.forEach(function (id) { clearTimeout(id); });
      pendingTimers = [];
      deck.sort(function () { return Math.random() - 0.5; });
      open = [];
      matched = 0;
      moves = 0;
      lock = false;
      started = false;
      matchedEl.textContent = "0";
      movesEl.textContent = "0";
      timeEl.textContent = "0";
      winEl.hidden = true;
      Array.prototype.forEach.call(grid.children, function (button, index) {
        button.classList.remove("is-open", "is-matched", "is-wrong");
        button.querySelector(".fm-face").textContent = deck[index].glyph;
        button.disabled = false;
        button.setAttribute("aria-pressed", "false");
      });
    }

    function flip(event) {
      var button = event.target.closest(".fm-card");
      if (!button || lock || button.disabled || button.classList.contains("is-open") || button.classList.contains("is-matched")) return;
      if (!started) {
        started = true;
        startAt = Date.now();
        timer = setInterval(tick, 250);
      }
      var index = Number(button.dataset.card);
      button.classList.add("is-open");
      button.setAttribute("aria-pressed", "true");
      audio.chime(index);
      open.push({ button: button, index: index });
      if (open.length === 2) {
        moves += 1;
        movesEl.textContent = moves;
        lock = true;
        var first = open[0];
        var second = open[1];
        if (deck[first.index].glyph === deck[second.index].glyph) {
          schedule(function () {
            first.button.classList.add("is-matched");
            second.button.classList.add("is-matched");
            first.button.disabled = true;
            second.button.disabled = true;
            matched += 1;
            matchedEl.textContent = matched;
            open = [];
            lock = false;
            audio.sparkle();
            if (matched === 8) {
              started = false;
              clearInterval(timer);
              var seconds = Math.floor((Date.now() - startAt) / 1000);
              var isBest = !bestMoves || moves < bestMoves;
              if (isBest) {
                bestMoves = moves;
                writeBest(bestKey, bestMoves);
                bestEl.textContent = bestMoves;
              }
              winText.textContent = "用了 " + moves + " 步、" + seconds + " 秒" + (isBest ? "，刷新了最佳记录。" : "，个人最佳 " + bestMoves + " 步。");
              winEl.hidden = false;
              audio.fanfare();
            }
          }, 260);
        } else {
          first.button.classList.add("is-wrong");
          second.button.classList.add("is-wrong");
          schedule(function () {
            first.button.classList.remove("is-open", "is-wrong");
            second.button.classList.remove("is-open", "is-wrong");
            first.button.setAttribute("aria-pressed", "false");
            second.button.setAttribute("aria-pressed", "false");
            open = [];
            lock = false;
          }, 720);
        }
      }
    }

    grid.addEventListener("click", flip);
    reset.addEventListener("click", resetGame);
    return function () {
      destroyed = true;
      clearInterval(timer);
      pendingTimers.forEach(function (id) { clearTimeout(id); });
      grid.removeEventListener("click", flip);
      reset.removeEventListener("click", resetGame);
      audio.destroy();
    };
  }

  function createRiddleGame(container, config, palette) {
    var ui = buildGameShell(container, config, "灯谜挑战");
    ui.canvas.style.display = "none";
    ui.tips.innerHTML = "<span>共 12 题</span><span>每题 20 秒</span><span>答对越多，好运越满</span>";
    var bestKey = "hua-festival-riddle-best-" + config.id;
    var best = readBest(bestKey);
    ui.best.textContent = best;
    ui.score.textContent = "0";
    ui.combo.textContent = "×1";
    ui.time.textContent = "20";
    var timeStat = ui.time.closest(".hx-stat");
    if (timeStat) timeStat.querySelector("small").textContent = "本题";
    ui.root.classList.add("hx-game--riddle");
    var panel = document.createElement("div");
    panel.className = "festival-riddle hx-riddle";
    panel.innerHTML = [
      '<div class="fr-head hx-riddle-head">',
      '<span>第 <b data-step>1</b>/<span data-total>' + RIDDLES.length + "</span> 题</span>",
      '<span>答对 <b data-riddle-score>0</b> 题</span>',
      '<span data-riddle-message>把答案选出来，福气就藏在里面</span>',
      "</div>",
      '<article class="fr-card hx-riddle-card">',
      "<small>今日灯谜</small>",
      '<h3 data-question></h3>',
      '<div class="fr-options hx-riddle-options" data-options></div>',
      '<p class="fr-feedback" data-feedback></p>',
      "</article>",
      '<div class="hx-riddle-progress"><i data-progress></i></div>'
    ].join("");
    ui.root.insertBefore(panel, ui.overlay);
    var stepEl = panel.querySelector("[data-step]");
    var scoreEl = panel.querySelector("[data-riddle-score]");
    var messageEl = panel.querySelector("[data-riddle-message]");
    var questionEl = panel.querySelector("[data-question]");
    var optionsEl = panel.querySelector("[data-options]");
    var feedbackEl = panel.querySelector("[data-feedback]");
    var progressEl = panel.querySelector("[data-progress]");
    var audio = bindGameAudio(ui, config);
    var index = 0;
    var score = 0;
    var streak = 0;
    var timerId = 0;
    var advanceTimer = 0;
    var deadline = 0;
    var destroyed = false;
    var locked = false;
    var playing = false;
    var paused = false;

    function stopTimer() {
      clearInterval(timerId);
      timerId = 0;
    }

    function tick() {
      if (destroyed || !playing || paused || locked) return;
      var remaining = Math.max(0, (deadline - Date.now()) / 1000);
      var second = Math.ceil(remaining);
      ui.time.textContent = second;
      if (remaining <= 0) {
        timeoutQuestion();
      }
    }

    function resetTimer() {
      stopTimer();
      deadline = Date.now() + 20000;
      ui.time.textContent = "20";
      timerId = setInterval(tick, 200);
    }

    function renderQuestion() {
      locked = false;
      var row = RIDDLES[index];
      stepEl.textContent = index + 1;
      scoreEl.textContent = score;
      questionEl.textContent = row.question;
      feedbackEl.textContent = "";
      feedbackEl.className = "fr-feedback";
      optionsEl.innerHTML = row.options.map(function (option, optionIndex) {
        return '<button type="button" data-option="' + optionIndex + '"><span>' + String.fromCharCode(65 + optionIndex) + "</span>" + escapeHtml(option) + "</button>";
      }).join("");
      progressEl.style.width = Math.round((index / RIDDLES.length) * 100) + "%";
      messageEl.textContent = streak >= 3 ? "连对 " + streak + " 题，手气正旺" : "把答案选出来，福气就藏在里面";
      resetTimer();
    }

    function finish() {
      playing = false;
      stopTimer();
      clearTimeout(advanceTimer);
      locked = true;
      var isBest = score > best;
      if (isBest) {
        best = score;
        writeBest(bestKey, best);
        ui.best.textContent = best;
      }
      ui.time.textContent = "0";
      ui.msg.textContent = score >= 10 ? "文思泉涌，满堂喝彩！" : score >= 7 ? "猜得真准，福气满满" : "灯谜有趣，下一轮再来";
      ui.desc.textContent = "共答对 " + score + " / " + RIDDLES.length + " 题" + (isBest ? " · 刷新了个人最佳" : " · 个人最佳 " + best + " 题");
      ui.overlay.classList.remove("is-hidden");
      ui.start.textContent = "再猜一轮";
      ui.start.setAttribute("data-restart", "");
      ui.overlay.querySelector(".hx-overlay-card").classList.add("fr-done");
      ui.pause.disabled = true;
      audio.fanfare();
    }

    function resolveChoice(chosen) {
      if (locked || !playing) return;
      locked = true;
      stopTimer();
      var row = RIDDLES[index];
      var buttons = Array.prototype.slice.call(optionsEl.querySelectorAll("[data-option]"));
      buttons.forEach(function (button, optionIndex) {
        button.disabled = true;
        if (optionIndex === row.answer) button.classList.add("is-right");
        else if (optionIndex === chosen) button.classList.add("is-wrong");
      });
      if (chosen === row.answer) {
        score += 1;
        streak += 1;
        scoreEl.textContent = score;
        updateComboView(ui, streak);
        feedbackEl.textContent = "答对了！" + row.note;
        feedbackEl.className = "fr-feedback is-right";
        audio.chime(streak);
      } else {
        streak = 0;
        updateComboView(ui, 0);
        feedbackEl.textContent = "正确答案是「" + row.options[row.answer] + "」。" + row.note;
        feedbackEl.className = "fr-feedback is-wrong";
        audio.thud();
      }
      progressEl.style.width = Math.round(((index + 1) / RIDDLES.length) * 100) + "%";
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(function () {
        if (destroyed) return;
        if (index < RIDDLES.length - 1) {
          index += 1;
          renderQuestion();
        } else finish();
      }, 1150);
    }

    function timeoutQuestion() {
      if (locked || !playing) return;
      resolveChoice(-1);
      feedbackEl.textContent = "时间到啦，正确答案是「" + RIDDLES[index].options[RIDDLES[index].answer] + "」。" + RIDDLES[index].note;
    }

    function start() {
      clearTimeout(advanceTimer);
      index = 0;
      score = 0;
      streak = 0;
      playing = true;
      paused = false;
      ui.score.textContent = "0";
      ui.combo.textContent = "×1";
      ui.overlay.classList.add("is-hidden");
      ui.start.removeAttribute("data-restart");
      ui.overlay.querySelector(".hx-overlay-card").classList.remove("fr-done");
      ui.pause.disabled = false;
      ui.pause.innerHTML = icon("pause");
      panel.classList.remove("is-done");
      renderQuestion();
      audio.chime(0);
    }

    function togglePause() {
      if (!playing) return;
      var now = Date.now();
      paused = !paused;
      if (paused) {
        pausedRemaining = Math.max(0, deadline - now);
        stopTimer();
        ui.pause.innerHTML = icon("play");
        showLocalToast(ui.root, "已暂停，按空格或按钮继续");
      } else {
        deadline = Date.now() + pausedRemaining;
        timerId = setInterval(tick, 200);
        ui.pause.innerHTML = icon("pause");
      }
    }
    var pausedRemaining = 20000;

    function clickOptions(event) {
      var button = event.target.closest("[data-option]");
      if (!button || button.disabled) return;
      resolveChoice(Number(button.dataset.option));
    }
    function restartClick(event) {
      if (event.target.closest("[data-restart]")) start();
    }
    function keydown(event) {
      var target = event.target;
      if (target && /input|textarea|select/i.test(target.tagName || "")) return;
      if (event.code === "Space" && playing && !locked) {
        event.preventDefault();
        togglePause();
      }
      if (playing && !paused && !locked && /^[1-4]$/.test(event.key)) {
        var button = optionsEl.querySelector('[data-option="' + (Number(event.key) - 1) + '"]');
        if (button) button.click();
      }
    }
    ui.start.addEventListener("click", start);
    ui.pause.addEventListener("click", togglePause);
    optionsEl.addEventListener("click", clickOptions);
    panel.addEventListener("click", restartClick);
    window.addEventListener("keydown", keydown);
    return function () {
      destroyed = true;
      stopTimer();
      clearTimeout(advanceTimer);
      optionsEl.removeEventListener("click", clickOptions);
      panel.removeEventListener("click", restartClick);
      window.removeEventListener("keydown", keydown);
      audio.destroy();
    };
  }

  function mountGame(container, config, palette) {
    var kind = config.game && config.game.kind ? config.game.kind : "catch";
    if (kind === "target") return createTargetGame(container, config, palette);
    if (kind === "memory") return createMemoryGame(container, config, palette);
    if (kind === "riddle") return createRiddleGame(container, config, palette);
    return createCatchGame(container, config, palette);
  }

  /* ---------- Immersive festival scenes ---------- */
  function baseTheme(palette) {
    var accent = palette.accent || "#dd9258";
    var accent2 = palette.accent2 || "#78b5d1";
    var deep = palette.deep || "#243a4b";
    return {
      id: "festival", name: "本日限定",
      sky: [mixColor(deep, "#030812", 0.8), mixColor(deep, "#071526", 0.58), mixColor(accent, "#04121e", 0.68)],
      aurora: [accent, accent2, lighten(accent, 0.34)],
      accent: accent, accent2: accent2, highlight: palette.soft || "#fff7e6",
      far: mixColor(deep, "#040a14", 0.66), near: mixColor(deep, "#02060c", 0.84),
      water: mixColor(deep, "#020d18", 0.84), ground: mixColor(deep, "#040a12", 0.86)
    };
  }

  function resolveSceneType(config) {
    var id = config.id || "";
    var motif = config.motif || "";
    var kind = config.creative && config.creative.kind ? config.creative.kind : "";
    if (kind === "christmas" || motif === "christmas" || motif === "christmas-eve") return "tree";
    if (id === "dongzhi" || motif === "dumpling" || motif === "laba") return "winter";
    if (id === "spring-festival" || id === "lunar-new-year-eve" || motif === "spring-festival" || motif === "firecracker") return "spring";
    if (id === "lantern-festival" || motif === "lantern" || kind === "lanterns" || kind === "lantern") return "lantern";
    if (id === "mid-autumn" || motif === "mid-autumn" || kind === "mid-autumn") return "moon";
    if (id === "dragon-boat" || motif === "dragon-boat" || kind === "dragon-boat") return "boat";
    if (id === "qixi" || id === "valentine" || motif === "qixi" || motif === "heart" || kind === "qixi") return "qixi";
    if (id === "halloween" || motif === "pumpkin" || kind === "halloween") return "halloween";
    if (["new-year", "new-years-eve", "national-day", "party-day", "army-day"].indexOf(id) >= 0 || kind === "fireworks" || motif === "firework" || motif === "star") return "fireworks";
    return "season";
  }

  function sceneThemes(sceneType, palette) {
    if (sceneType === "tree") return THEME_PRESETS.slice();
    return [baseTheme(palette)].concat(THEME_PRESETS);
  }

  function particleKinds(sceneType, config, palette) {
    if (sceneType === "tree") return ["snow", "snow", "sparkle"];
    if (sceneType === "winter") return ["snow", "snow", "embers"];
    if (sceneType === "spring") return ["gold", "confetti", "sparkle"];
    if (sceneType === "lantern") return ["embers", "sparkle", "petals"];
    if (sceneType === "moon") return ["petals", "fireflies", "sparkle"];
    if (sceneType === "boat") return ["fireflies", "rain", "petals"];
    if (sceneType === "qixi") return ["hearts", "petals", "sparkle"];
    if (sceneType === "halloween") return ["fireflies", "embers", "confetti"];
    if (sceneType === "fireworks") return ["gold", "sparkle", "confetti"];
    var source = config.particles && config.particles.length ? config.particles : (palette.particles || ["sparkle"]);
    var converted = source.map(function (kind) {
      if (kind === "fireworks") return "sparkle";
      if (kind === "sunmotes") return "gold";
      if (kind === "fireflies") return "fireflies";
      if (kind === "leaves") return "leaves";
      if (kind === "petals") return "petals";
      if (kind === "snow") return "snow";
      if (kind === "rain") return "rain";
      if (kind === "confetti") return "confetti";
      if (kind === "embers") return "embers";
      if (kind === "hearts") return "hearts";
      return "sparkle";
    });
    return converted.length ? converted : ["sparkle"];
  }

  function createSceneState(sceneType, config, palette, themeIndex) {
    var themes = sceneThemes(sceneType, palette);
    var random = createRandom((config.id || "festival") + ":" + sceneType);
    var state = {
      sceneType: sceneType, config: config, basePalette: palette,
      themes: themes, themeIndex: clamp(themeIndex || 0, 0, themes.length - 1),
      theme: themes[clamp(themeIndex || 0, 0, themes.length - 1)],
      width: 900, height: 600, dpr: 1,
      stars: [], ridgeFar: [], ridgeNear: [], motes: [], bursts: [], rings: [], ripples: [],
      treePoints: [], treeOrnaments: [], treeLights: [],
      lanterns: [false, false, false, false, false, false],
      releasedLanterns: [],
      wishes: ["平安喜乐", "得偿所愿", "被爱包围", "好运常在"],
      wish: "",
      dumplings: 6,
      ignited: sceneType === "tree" ? false : true,
      ignition: sceneType === "tree" ? 0 : 1,
      ignitionTarget: sceneType === "tree" ? 0 : 1,
      lampOn: true,
      snowOn: true,
      dayMode: false,
      paused: false,
      pure: false,
      interacted: false,
      soundOn: false,
      rotY: 0.24,
      tilt: 0,
      pointerX: 0.5, pointerY: 0.5,
      autoRotate: true,
      lastPointer: null,
      drag: null,
      time: 0,
      nextFirework: 0.8,
      sinceBurst: 0
    };
    for (var starIndex = 0; starIndex < 170; starIndex += 1) {
      state.stars.push({
        x: random(), y: random() * 0.82,
        size: 0.45 + random() * 1.55,
        phase: random() * Math.PI * 2,
        speed: 0.55 + random() * 1.65,
        alpha: 0.3 + random() * 0.68,
        spark: random() < 0.13
      });
    }
    for (var ridgeIndex = 0; ridgeIndex <= 22; ridgeIndex += 1) {
      state.ridgeFar.push(0.48 + Math.sin(ridgeIndex * 0.68 + 0.5) * 0.12 + Math.sin(ridgeIndex * 1.62) * 0.06 + random() * 0.05);
      state.ridgeNear.push(0.42 + Math.cos(ridgeIndex * 0.52 + 1.4) * 0.11 + Math.sin(ridgeIndex * 1.21) * 0.05 + random() * 0.04);
    }
    var kinds = particleKinds(sceneType, config, palette);
    for (var moteIndex = 0; moteIndex < 108; moteIndex += 1) {
      state.motes.push({
        x: random(), y: random(), size: 0.55 + random() * 1.75,
        speed: 0.28 + random() * 0.95, phase: random() * Math.PI * 2,
        drift: (random() - 0.5) * 0.65, rot: random() * Math.PI * 2,
        spin: (random() - 0.5) * 2.2, depth: 0.4 + random() * 0.8,
        kind: kinds[Math.floor(random() * kinds.length)] || "sparkle"
      });
    }
    if (sceneType === "tree") buildTreeGeometry(state, random);
    return state;
  }

  function buildTreeGeometry(state, random) {
    state.treePoints = [];
    state.treeOrnaments = [];
    state.treeLights = [];
    for (var strand = 0; strand < 4; strand += 1) {
      for (var pointIndex = 0; pointIndex < 132; pointIndex += 1) {
        var t = clamp((pointIndex + strand * 0.24) / 132, 0.018, 1);
        var angle = t * Math.PI * 7.2 + strand * (Math.PI / 2) + (random() - 0.5) * 0.38;
        var radius = Math.pow(t, 0.9) * 0.395 * (0.72 + random() * 0.4);
        var toneRoll = random();
        var tone = toneRoll < 0.42 ? 2 : toneRoll < 0.62 ? 0 : toneRoll < 0.78 ? 1 : toneRoll < 0.92 ? 3 : 4;
        state.treePoints.push({
          x: Math.cos(angle) * radius,
          z: Math.sin(angle) * radius,
          y: -(1 - t) * 0.94 - 0.015,
          t: t, size: 0.42 + random() * 0.9,
          phase: random() * Math.PI * 2,
          speed: 1.15 + random() * 2.2,
          tone: tone,
          spark: random() < 0.11
        });
      }
    }
    for (var ornamentIndex = 0; ornamentIndex < 36; ornamentIndex += 1) {
      var ornamentT = 0.11 + random() * 0.84;
      var ornamentAngle = ornamentT * Math.PI * 7.2 + random() * Math.PI * 2;
      var ornamentRadius = Math.pow(ornamentT, 0.9) * 0.385 + 0.018;
      state.treeOrnaments.push({
        x: Math.cos(ornamentAngle) * ornamentRadius,
        z: Math.sin(ornamentAngle) * ornamentRadius,
        y: -(1 - ornamentT) * 0.94 - 0.01,
        size: 0.62 + random() * 0.62,
        tone: Math.floor(random() * 4),
        phase: random() * Math.PI * 2
      });
    }
    for (var lightStrand = 0; lightStrand < 3; lightStrand += 1) {
      var points = [];
      for (var lightIndex = 0; lightIndex < 25; lightIndex += 1) {
        var lightT = clamp((lightIndex + lightStrand * 0.38) / 25, 0.04, 0.96);
        var lightAngle = lightT * Math.PI * 7.2 + lightStrand * ((Math.PI * 2) / 3);
        var lightRadius = Math.pow(lightT, 0.9) * 0.392;
        points.push({
          x: Math.cos(lightAngle) * lightRadius,
          z: Math.sin(lightAngle) * lightRadius,
          y: -(1 - lightT) * 0.94 - 0.012
        });
      }
      state.treeLights.push(points);
    }
  }

  function addBurst(state, x, y, options) {
    options = options || {};
    var theme = state.theme;
    var colors = options.colors || [theme.accent, theme.accent2, theme.highlight, "#ff8fa9"];
    var kind = options.kind || "spark";
    var count = options.count || 56;
    var particles = [];
    for (var index = 0; index < count; index += 1) {
      var angle = (Math.PI * 2 * index) / count + (Math.random() - 0.5) * 0.14;
      var ring = index % 3 === 0 ? 0.58 : 1;
      var speed = (options.speed || 170) * ring * (0.62 + Math.random() * 0.72);
      particles.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.2 + Math.random() * 2.7,
        color: colors[Math.floor(Math.random() * colors.length)],
        kind: kind, rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 7,
        drag: 0.985, gravity: options.gravity == null ? 36 : options.gravity
      });
    }
    state.bursts.push({
      x: x, y: y, age: 0, life: options.life || 1.7,
      color: colors[0], particles: particles,
      radius: options.radius || 82, doubleRing: !!options.doubleRing
    });
    if (state.bursts.length > 12) state.bursts.shift();
  }

  function launchFirework(state, x, y) {
    var theme = state.theme;
    var colors = [theme.accent, theme.accent2, theme.highlight, "#ff8399", "#8ddcff"];
    addBurst(state, x, y, { count: 66, speed: Math.min(state.width, state.height) * 0.34, colors: colors, doubleRing: true, life: 2.1 });
    state.rings.push({ x: x, y: y, age: 0, life: 0.75, radius: Math.min(state.width, state.height) * 0.19, color: theme.accent2 });
  }

  function starBurst(state) {
    var w = state.width;
    var h = state.height;
    var cx = w * 0.5;
    var cy = h * 0.39;
    var theme = state.theme;
    addBurst(state, cx, cy, {
      count: 150, speed: Math.min(w, h) * 0.62,
      colors: [theme.accent, theme.accent2, theme.highlight, "#ffffff"],
      gravity: 18, life: 2.6, doubleRing: true
    });
    for (var index = 0; index < 3; index += 1) {
      launchFirework(state, w * (0.16 + index * 0.34), h * (0.22 + (index % 2) * 0.12));
    }
    state.rings.push({ x: cx, y: cy, age: 0, life: 1.15, radius: Math.min(w, h) * 0.46, color: theme.highlight });
  }

  function drawSkyBackdrop(context, state, now, options) {
    options = options || {};
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var horizon = height * (options.horizon == null ? 0.7 : options.horizon);
    var day = !!state.dayMode && options.allowDay;
    var topColor = day ? "#5a9fc7" : theme.sky[0];
    var midColor = day ? "#bfdcec" : theme.sky[1];
    var bottomColor = day ? "#f4dcc0" : theme.sky[2];
    var sky = context.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, topColor);
    sky.addColorStop(0.56, midColor);
    sky.addColorStop(1, bottomColor);
    context.fillStyle = sky;
    context.fillRect(0, 0, w, height);

    if (!day) {
      var auroraColors = theme.aurora || [theme.accent, theme.accent2, theme.highlight];
      context.save();
      context.globalCompositeOperation = "screen";
      for (var layer = 0; layer < 3; layer += 1) {
        var phase = now * 0.00018 + layer * 1.4;
        var yBase = height * (0.12 + layer * 0.055);
        var wave = Math.sin(phase) * height * 0.035;
        var grad = context.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, withAlpha(auroraColors[layer % auroraColors.length], 0));
        grad.addColorStop(0.2, withAlpha(auroraColors[layer % auroraColors.length], 0.18));
        grad.addColorStop(0.52, withAlpha(auroraColors[(layer + 1) % auroraColors.length], 0.28));
        grad.addColorStop(0.82, withAlpha(auroraColors[layer % auroraColors.length], 0.14));
        grad.addColorStop(1, withAlpha(auroraColors[layer % auroraColors.length], 0));
        context.fillStyle = grad;
        context.beginPath();
        context.moveTo(-w * 0.08, yBase);
        context.bezierCurveTo(w * 0.2, yBase - height * 0.07 + wave, w * 0.42, yBase + height * 0.12 - wave, w * 0.6, yBase + height * 0.005);
        context.bezierCurveTo(w * 0.77, yBase - height * 0.08 + wave, w * 0.92, yBase + height * 0.06, w * 1.08, yBase - height * 0.03);
        context.lineTo(w * 1.08, yBase + height * (0.09 + layer * 0.025));
        context.bezierCurveTo(w * 0.76, yBase + height * 0.16 - wave, w * 0.35, yBase + height * 0.08 + wave, -w * 0.08, yBase + height * 0.13);
        context.closePath();
        context.fill();
      }
      context.restore();
      drawGlow(context, w * 0.14, height * 0.17, w * 0.32, auroraColors[0], 0.1);
      drawGlow(context, w * 0.85, height * 0.2, w * 0.3, auroraColors[1], 0.09);
      for (var index = 0; index < state.stars.length; index += 1) {
        var star = state.stars[index];
        var twinkle = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(now * 0.0011 * star.speed + star.phase));
        var sx = star.x * w;
        var sy = star.y * horizon;
        var alpha = star.alpha * twinkle;
        context.fillStyle = withAlpha(theme.highlight, alpha);
        context.beginPath();
        context.arc(sx, sy, star.size * 0.68, 0, Math.PI * 2);
        context.fill();
        if (star.spark) drawSpark(context, sx, sy, star.size * 4.2, theme.highlight, alpha * 0.72, star.phase * 0.3);
      }
      var shooting = (now * 0.000036) % 1;
      if (shooting < 0.08) {
        var progress = shooting / 0.08;
        var startX = w * 0.72 - progress * w * 0.2;
        var startY = height * 0.09 + progress * height * 0.11;
        var streak = context.createLinearGradient(startX, startY, startX + 72, startY - 34);
        streak.addColorStop(0, withAlpha("#ffffff", 0.8));
        streak.addColorStop(1, withAlpha("#ffffff", 0));
        context.strokeStyle = streak;
        context.lineWidth = 1.6;
        context.beginPath();
        context.moveTo(startX, startY);
        context.lineTo(startX + 72, startY - 34);
        context.stroke();
      }
    } else {
      var sunX = w * 0.8;
      var sunY = height * 0.19;
      drawGlow(context, sunX, sunY, height * 0.22, "#fff4c9", 0.36);
      context.fillStyle = "#fff3c4";
      context.beginPath();
      context.arc(sunX, sunY, Math.min(w, height) * 0.042, 0, Math.PI * 2);
      context.fill();
      drawCloudBand(context, w * 0.16, height * 0.2, w * 0.2, height * 0.034, 0.42, now);
      drawCloudBand(context, w * 0.62, height * 0.13, w * 0.17, height * 0.028, 0.34, now + 2.2);
    }

    drawMountainRidge(context, w, horizon + 2, height * 0.24, state.ridgeFar, day ? withAlpha(mixColor(theme.accent2, "#476b79", 0.5), 0.62) : withAlpha(theme.far, 0.9));
    drawMountainRidge(context, w, horizon + 10, height * 0.18, state.ridgeNear, day ? withAlpha(mixColor(theme.accent2, "#294a59", 0.72), 0.8) : theme.near);

    var ground = context.createLinearGradient(0, horizon, 0, height);
    if (day) {
      ground.addColorStop(0, withAlpha(mixColor(theme.accent2, "#d9e7da", 0.52), 0.92));
      ground.addColorStop(1, darken(theme.ground || "#223c3c", 0.1));
    } else {
      ground.addColorStop(0, withAlpha(mixColor(theme.water || "#071522", theme.accent, 0.12), 0.96));
      ground.addColorStop(1, theme.ground || "#040b14");
    }
    context.fillStyle = ground;
    context.fillRect(0, horizon, w, height - horizon);
    var reflectionColor = day ? "#fff3c7" : (options.reflectionColor || theme.accent);
    drawGlow(context, w * 0.5, horizon + (height - horizon) * 0.38, w * 0.32, reflectionColor, day ? 0.16 : 0.12);
    context.strokeStyle = withAlpha(reflectionColor, 0.16);
    context.lineWidth = 1.1;
    for (var line = 0; line < 14; line += 1) {
      var y = horizon + 12 + line * ((height - horizon) / 16);
      var lineWidth = w * (0.11 + 0.035 * Math.sin(line * 1.7)) * (0.55 + 0.35 * Math.sin(now * 0.0008 + line));
      var lineX = w * 0.5 + Math.sin(now * 0.00045 + line * 1.2) * w * 0.03;
      context.beginPath();
      context.moveTo(lineX - lineWidth, y);
      context.quadraticCurveTo(lineX, y + 2.5, lineX + lineWidth, y);
      context.stroke();
    }
    return { horizon: horizon, day: day };
  }

  function drawCloudBand(context, x, y, width, height, alpha, time) {
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.ellipse(x, y, width * 0.5, height, 0, 0, Math.PI * 2);
    context.ellipse(x + width * 0.22, y - height * 0.35 + Math.sin(time * 0.0003) * 2, width * 0.32, height * 1.15, 0, 0, Math.PI * 2);
    context.ellipse(x - width * 0.28, y + height * 0.08, width * 0.3, height * 0.82, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawMotes(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var colors = [theme.accent, theme.accent2, theme.highlight, lighten(theme.accent, 0.25)];
    for (var index = 0; index < state.motes.length; index += 1) {
      var mote = state.motes[index];
      if (!state.paused) {
        var speedFactor = mote.kind === "rain" ? 2.7 : mote.kind === "fireflies" || mote.kind === "embers" || mote.kind === "gold" ? 0.42 : 0.86;
        mote.y += mote.speed * speedFactor * delta * 0.075;
        mote.x += (mote.drift + Math.sin(now * 0.0007 + mote.phase) * 0.22) * delta * 0.012;
        mote.rot += mote.spin * delta;
        if (mote.y > 1.06) { mote.y = -0.06; mote.x = Math.random(); }
        if (mote.x > 1.07) mote.x = -0.07;
        if (mote.x < -0.07) mote.x = 1.07;
      }
      if (mote.kind === "snow" && !state.snowOn) continue;
      var x = mote.x * w;
      var y = mote.y * height;
      var size = mote.size * (minDim / 650) * (0.65 + mote.depth * 0.45);
      var color = colors[index % colors.length];
      var alpha = 0.42 + mote.depth * 0.36;
      if (mote.kind === "snow") {
        if (mote.depth > 0.82) drawSnowflake(context, x, y, size * 2.1, "#ffffff", alpha * 0.8, mote.rot);
        else drawGlow(context, x, y, size * 2.2, "#e8f7ff", alpha * 0.72);
      } else if (mote.kind === "rain") {
        context.save();
        context.strokeStyle = withAlpha("#bce6ff", alpha * 0.52);
        context.lineWidth = Math.max(0.8, size * 0.28);
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x - size * 1.2, y + size * 7.2);
        context.stroke();
        context.restore();
      } else if (mote.kind === "petals") {
        drawPetal(context, x, y, size * 2.1, mote.rot, color, alpha * 0.8);
      } else if (mote.kind === "leaves") {
        drawLeaf(context, x, y, size * 2.5, size * 1.35, mote.rot, color, alpha * 0.84, theme.highlight);
      } else if (mote.kind === "hearts") {
        drawHeart(context, x, y, size * 1.35, color, alpha * 0.68, mote.rot * 0.22);
      } else if (mote.kind === "confetti") {
        context.save();
        context.translate(x, y);
        context.rotate(mote.rot);
        context.fillStyle = withAlpha(color, alpha * 0.8);
        context.fillRect(-size * 1.1, -size * 0.38, size * 2.2, size * 0.76);
        context.restore();
      } else if (mote.kind === "fireflies" || mote.kind === "embers" || mote.kind === "gold") {
        var pulse = 0.55 + 0.45 * Math.sin(now * 0.002 + mote.phase);
        var glowColor = mote.kind === "gold" ? theme.accent2 : mote.kind === "embers" ? "#ffac62" : "#ffe786";
        drawGlow(context, x, y, size * (4.4 + pulse * 2.4), glowColor, alpha * (0.24 + pulse * 0.28));
        context.fillStyle = withAlpha(lighten(glowColor, 0.45), 0.65 + pulse * 0.3);
        context.beginPath();
        context.arc(x, y, Math.max(0.8, size * 0.48), 0, Math.PI * 2);
        context.fill();
      } else {
        drawSpark(context, x, y, size * 2.2, color, alpha * (0.55 + 0.35 * Math.sin(now * 0.0018 + mote.phase)), mote.rot * 0.25);
      }
    }
  }

  function drawBursts(context, state, delta) {
    if (!state.paused) {
      for (var index = state.bursts.length - 1; index >= 0; index -= 1) {
        var burst = state.bursts[index];
        burst.age += delta;
        if (burst.age >= burst.life) {
          state.bursts.splice(index, 1);
          continue;
        }
        for (var partIndex = 0; partIndex < burst.particles.length; partIndex += 1) {
          var part = burst.particles[partIndex];
          part.x += part.vx * delta;
          part.y += part.vy * delta;
          part.vx *= Math.pow(part.drag, delta * 60);
          part.vy = part.vy * Math.pow(part.drag, delta * 60) + part.gravity * delta;
          part.rot += part.spin * delta;
        }
      }
      for (var ringIndex = state.rings.length - 1; ringIndex >= 0; ringIndex -= 1) {
        var ring = state.rings[ringIndex];
        ring.age += delta;
        if (ring.age >= ring.life) state.rings.splice(ringIndex, 1);
      }
    }
    for (var burstIndex = 0; burstIndex < state.bursts.length; burstIndex += 1) {
      var active = state.bursts[burstIndex];
      var fade = clamp(1 - active.age / active.life, 0, 1);
      drawGlow(context, active.x, active.y, active.radius * (0.55 + active.age * 0.45), active.color, fade * 0.26);
      for (var particleIndex = 0; particleIndex < active.particles.length; particleIndex += 1) {
        var particle = active.particles[particleIndex];
        var alpha = clamp(fade * (0.42 + 0.58 * Math.sin(particle.rot + particleIndex)), 0, 1);
        if (particle.kind === "petal") drawPetal(context, particle.x, particle.y, particle.size * 2.3, particle.rot, particle.color, alpha * 0.9);
        else if (particle.kind === "heart") drawHeart(context, particle.x, particle.y, particle.size * 1.6, particle.color, alpha * 0.85, particle.rot);
        else {
          context.save();
          context.globalAlpha = alpha * 0.72;
          context.strokeStyle = particle.color;
          context.lineWidth = Math.max(0.7, particle.size * 0.56);
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(particle.x - particle.vx * 0.032, particle.y - particle.vy * 0.032);
          context.stroke();
          context.restore();
          drawGlow(context, particle.x, particle.y, particle.size * 2.5, particle.color, alpha * 0.58);
        }
      }
    }
    for (var circleIndex = 0; circleIndex < state.rings.length; circleIndex += 1) {
      var activeRing = state.rings[circleIndex];
      var ringProgress = activeRing.age / activeRing.life;
      context.save();
      context.globalAlpha = clamp((1 - ringProgress) * 0.52, 0, 1);
      context.strokeStyle = activeRing.color;
      context.lineWidth = Math.max(0.8, 2.4 * (1 - ringProgress));
      context.beginPath();
      context.arc(activeRing.x, activeRing.y, activeRing.radius * easeOutCubic(ringProgress), 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }
  }

  function treeToneColors(theme) {
    return [theme.accent, theme.accent2, "#78f2ca", "#ff8397", theme.highlight];
  }

  function projectTreePoint(point, state) {
    var cos = Math.cos(state.rotY);
    var sin = Math.sin(state.rotY);
    var rx = point.x * cos - point.z * sin;
    var rz = point.x * sin + point.z * cos;
    var perspective = 1 / (1 - rz * 0.62);
    var w = state.width;
    var height = state.height;
    return {
      x: w * 0.5 + rx * w * 0.46 * perspective,
      y: height * 0.765 + point.y * height * 0.61 * (0.88 + state.tilt * 0.06) + rz * height * 0.018,
      z: rz,
      scale: perspective
    };
  }

  function drawTreeScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var backdrop = drawSkyBackdrop(context, state, now, { horizon: 0.72, reflectionColor: theme.accent });
    var horizon = backdrop.horizon;
    var cx = w * 0.5;
    var baseY = height * 0.765;
    var treeHeight = height * 0.61;
    var tones = treeToneColors(theme);
    var ignition = state.ignition;
    var minDim = Math.min(w, height);

    if (!state.paused && state.ignition !== state.ignitionTarget) {
      state.ignition += (state.ignitionTarget - state.ignition) * Math.min(1, delta * 1.9);
      if (Math.abs(state.ignitionTarget - state.ignition) < 0.006) state.ignition = state.ignitionTarget;
    }
    ignition = state.ignition;

    drawGlow(context, cx, horizon + 54, w * 0.23, theme.accent, 0.16 + ignition * 0.16);
    drawGlow(context, cx, baseY + 12, w * 0.25, theme.accent2, 0.18 * ignition);

    for (var lane = 0; lane < 4; lane += 1) {
      context.save();
      context.globalAlpha = 0.25 * ignition;
      context.strokeStyle = lanesColor(tones, lane);
      context.lineWidth = 1;
      context.beginPath();
      for (var step = -3; step <= 3; step += 1) {
        var angle = state.rotY + step * Math.PI / 6 + lane * 0.4;
        var ringRadius = w * (0.07 + Math.max(0, step + 3) * 0.035);
        var px = cx + Math.cos(angle) * ringRadius;
        var py = baseY + 8 + Math.sin(angle) * ringRadius * 0.17;
        if (step === -3) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.stroke();
      context.restore();
    }

    var projectedLights = [];
    for (var strandIndex = 0; strandIndex < state.treeLights.length; strandIndex += 1) {
      var strandPoints = state.treeLights[strandIndex].map(function (point) { return projectTreePoint(point, state); });
      context.save();
      context.strokeStyle = withAlpha(theme.accent2, 0.08 + ignition * 0.25);
      context.lineWidth = 1.15;
      context.beginPath();
      strandPoints.forEach(function (point, index) {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.stroke();
      context.restore();
      projectedLights.push(strandPoints);
    }

    var projected = state.treePoints.map(function (point, index) {
      var projectedPoint = projectTreePoint(point, state);
      projectedPoint.source = point;
      projectedPoint.index = index;
      return projectedPoint;
    }).sort(function (a, b) { return a.z - b.z; });

    for (var pointIndex = 0; pointIndex < projected.length; pointIndex += 1) {
      var point = projected[pointIndex];
      var source = point.source;
      var reveal = clamp((ignition * 1.12 - source.t) / 0.12, 0, 1);
      if (reveal <= 0) {
        context.fillStyle = withAlpha(theme.highlight, 0.05 + 0.03 * Math.sin(now * 0.001 + source.phase));
        context.beginPath();
        context.arc(point.x, point.y, 0.7, 0, Math.PI * 2);
        context.fill();
        continue;
      }
      var pulse = 0.68 + 0.32 * Math.sin(now * 0.0015 * source.speed + source.phase);
      var depth = clamp(0.62 + point.z * 0.7, 0.36, 1.25);
      var color = tones[source.tone];
      var radius = (3.1 + source.size * 6.8) * (minDim / 720) * depth * (0.82 + pulse * 0.32);
      var alpha = reveal * depth * (0.52 + pulse * 0.42);
      drawGlow(context, point.x, point.y, radius * 1.85, color, alpha * 0.64);
      context.fillStyle = withAlpha(lighten(color, 0.46), Math.min(1, alpha + 0.14));
      context.beginPath();
      context.arc(point.x, point.y, Math.max(0.65, radius * 0.33), 0, Math.PI * 2);
      context.fill();
      if (source.spark && reveal > 0.7) {
        drawSpark(context, point.x, point.y, radius * 1.8, theme.highlight, alpha * 0.64, source.phase + now * 0.0003);
      }
    }

    var ornaments = state.treeOrnaments.map(function (point) {
      var projectedPoint = projectTreePoint(point, state);
      projectedPoint.source = point;
      return projectedPoint;
    }).sort(function (a, b) { return a.z - b.z; });
    for (var ornamentIndex = 0; ornamentIndex < ornaments.length; ornamentIndex += 1) {
      var ornament = ornaments[ornamentIndex];
      var ornamentReveal = clamp((ignition * 1.15 - ornament.source.y * -0.82 - 0.12) / 0.18, 0, 1);
      if (ornamentReveal <= 0.1) continue;
      var orColor = tones[(ornament.source.tone + 1) % 4];
      var orRadius = (8 + ornament.source.size * 7) * (minDim / 720) * clamp(0.7 + ornament.z, 0.45, 1.35);
      drawGlow(context, ornament.x, ornament.y, orRadius * 2.4, orColor, 0.28 * ornamentReveal);
      context.fillStyle = withAlpha(orColor, 0.88 * ornamentReveal);
      context.beginPath();
      context.arc(ornament.x, ornament.y, orRadius * 0.54, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = withAlpha("#ffffff", 0.76 * ornamentReveal);
      context.beginPath();
      context.arc(ornament.x - orRadius * 0.17, ornament.y - orRadius * 0.2, orRadius * 0.16, 0, Math.PI * 2);
      context.fill();
    }

    for (var lightIndex = 0; lightIndex < projectedLights.length; lightIndex += 1) {
      var lights = projectedLights[lightIndex];
      for (var bulbIndex = 0; bulbIndex < lights.length; bulbIndex += 1) {
        var bulb = lights[bulbIndex];
        var t = bulbIndex / lights.length;
        var bulbOn = ignition > t * 1.04;
        var flicker = 0.55 + 0.45 * Math.sin(now * 0.004 + bulbIndex * 0.8 + lightIndex);
        var bulbColor = tones[(bulbIndex + lightIndex) % 3];
        drawGlow(context, bulb.x, bulb.y, 11 * (minDim / 720) * (0.8 + flicker * 0.4), bulbColor, bulbOn ? 0.4 * flicker : 0.06);
        context.fillStyle = withAlpha(theme.highlight, bulbOn ? 0.7 + flicker * 0.3 : 0.14);
        context.beginPath();
        context.arc(bulb.x, bulb.y, 2.2 * (minDim / 720), 0, Math.PI * 2);
        context.fill();
      }
    }

    var topProjection = { x: cx, y: baseY - treeHeight - 14 };
    var starPulse = 0.78 + 0.22 * Math.sin(now * 0.0022);
    var starAlpha = 0.25 + ignition * 0.75;
    drawGlow(context, topProjection.x, topProjection.y, 44 * starPulse + 20, theme.accent2, 0.36 * starAlpha);
    drawStar(context, topProjection.x, topProjection.y, 20 * (0.92 + ignition * 0.18), 7.2, 5, Math.sin(now * 0.00035) * 0.12, theme.highlight, 0.32 + starAlpha * 0.68);
    drawSpark(context, topProjection.x, topProjection.y, 31 * starPulse, theme.accent2, 0.22 + ignition * 0.46, 0);

    drawGiftBoxes(context, cx, baseY + 22, minDim, theme, ignition);

    for (var reflectIndex = 0; reflectIndex < 12; reflectIndex += 1) {
      var reflectX = cx + Math.sin(reflectIndex * 2.7) * w * (0.035 + reflectIndex * 0.009);
      var reflectY = baseY + 82 + reflectIndex * 10 + Math.sin(now * 0.0008 + reflectIndex) * 5;
      drawGlow(context, reflectX, reflectY, (9 + reflectIndex * 0.8) * (minDim / 720), tones[reflectIndex % 4], 0.07 * ignition);
    }
  }

  function lanesColor(tones, lane) {
    return tones[lane % tones.length];
  }

  function drawGiftBoxes(context, cx, baseY, minDim, theme, ignition) {
    context.save();
    context.translate(cx, baseY);
    var scale = minDim / 720;
    var boxes = [
      { x: -74, y: 8, w: 46, h: 38, color: theme.accent },
      { x: -24, y: 16, w: 39, h: 30, color: theme.accent2 },
      { x: 28, y: 5, w: 54, h: 43, color: "#5fa98e" },
      { x: 78, y: 18, w: 32, h: 26, color: "#e8bd67" }
    ];
    boxes.forEach(function (box, index) {
      context.save();
      context.translate(box.x * scale, box.y * scale);
      context.globalAlpha = 0.62 + ignition * 0.35;
      context.fillStyle = box.color;
      roundRectPath(context, -box.w * scale / 2, -box.h * scale, box.w * scale, box.h * scale, 7 * scale);
      context.fill();
      context.fillStyle = withAlpha("#ffe6ac", 0.88);
      context.fillRect(-3 * scale, -box.h * scale, 6 * scale, box.h * scale);
      context.fillRect(-box.w * scale / 2, -box.h * scale * 0.58, box.w * scale, 5 * scale);
      context.beginPath();
      context.ellipse(-7 * scale, -box.h * scale - 1, 9 * scale, 5 * scale, -0.35, 0, Math.PI * 2);
      context.ellipse(7 * scale, -box.h * scale - 1, 9 * scale, 5 * scale, 0.35, 0, Math.PI * 2);
      context.fill();
      context.restore();
      drawGlow(context, (box.x + 8) * scale, (box.y - box.h - 12 + index) * scale, 30 * scale, box.color, 0.08 * ignition);
    });
    context.restore();
  }

  function drawWinterScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var backdrop = drawSkyBackdrop(context, state, now, { horizon: 0.68, reflectionColor: "#b9d8ea" });
    var horizon = backdrop.horizon;
    var ground = context.createLinearGradient(0, horizon, 0, height);
    ground.addColorStop(0, withAlpha("#d6e5ee", 0.92));
    ground.addColorStop(0.4, withAlpha("#8ca7bc", 0.96));
    ground.addColorStop(1, "#334b61");
    context.fillStyle = ground;
    context.beginPath();
    context.moveTo(0, horizon + 8);
    context.bezierCurveTo(w * 0.2, horizon - 16, w * 0.42, horizon + 28, w * 0.62, horizon + 4);
    context.bezierCurveTo(w * 0.8, horizon - 12, w * 0.92, horizon + 28, w, horizon + 8);
    context.lineTo(w, height);
    context.lineTo(0, height);
    context.closePath();
    context.fill();
    context.strokeStyle = withAlpha("#f8fcff", 0.18);
    context.lineWidth = 1.2;
    for (var snowLine = 0; snowLine < 9; snowLine += 1) {
      var sy = horizon + 34 + snowLine * 24;
      context.beginPath();
      context.moveTo(w * 0.05, sy);
      context.bezierCurveTo(w * 0.28, sy - 8, w * 0.54, sy + 9, w * 0.95, sy - 3);
      context.stroke();
    }

    var houseX = w * 0.235;
    var houseBase = horizon + 20;
    var houseW = w * 0.29;
    var houseH = height * 0.215;
    drawWinterHouse(context, houseX, houseBase, houseW, houseH, theme, state.lampOn, now);

    var pinX = w * 0.08;
    drawPine(context, pinX, horizon + 26, minDim * 0.055, theme, 0.86);
    drawPine(context, w * 0.9, horizon + 18, minDim * 0.045, theme, 0.7);

    var tableX = w * 0.60;
    var tableY = height * 0.75;
    var tableW = w * 0.31;
    var peopleScale = minDim / 720;
    drawGlow(context, tableX, tableY - 48 * peopleScale, 230 * peopleScale, state.lampOn ? "#ffd58a" : "#8fa8bc", state.lampOn ? 0.22 : 0.08);
    drawFamilyTable(context, tableX, tableY, tableW, peopleScale, theme, state, now);

    drawSnowman(context, w * 0.86, height * 0.835, minDim * 0.042, theme, state.lampOn, now);

    context.save();
    context.strokeStyle = withAlpha("#ffe5ad", 0.42);
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(houseX + houseW * 0.2, houseBase - houseH * 0.7);
    context.quadraticCurveTo(w * 0.39, horizon - 10, w * 0.51, houseBase - houseH * 0.35);
    context.stroke();
    for (var lanternIndex = 0; lanternIndex < 6; lanternIndex += 1) {
      var t = (lanternIndex + 0.7) / 6.4;
      var lx = lerp(houseX + houseW * 0.2, w * 0.51, t);
      var ly = lerp(houseBase - houseH * 0.7, houseBase - houseH * 0.35, t) - Math.sin(t * Math.PI) * 25;
      drawLantern(context, lx, ly, 8.5 * peopleScale, "#ffc76e", state.lampOn, "#ffcc77", now, 0.045);
    }
    context.restore();
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawWinterHouse(context, x, baseY, width, height, theme, lit, now) {
    context.save();
    context.fillStyle = "#253847";
    roundRectPath(context, x - width / 2, baseY - height, width, height, 8);
    context.fill();
    context.fillStyle = "#182b3a";
    context.beginPath();
    context.moveTo(x - width * 0.62, baseY - height * 0.92);
    context.lineTo(x, baseY - height * 1.52);
    context.lineTo(x + width * 0.62, baseY - height * 0.92);
    context.lineTo(x + width * 0.54, baseY - height * 0.85);
    context.lineTo(x, baseY - height * 1.37);
    context.lineTo(x - width * 0.54, baseY - height * 0.85);
    context.closePath();
    context.fill();
    context.strokeStyle = "rgba(225,241,250,.7)";
    context.lineWidth = Math.max(2, height * 0.045);
    context.beginPath();
    context.moveTo(x - width * 0.55, baseY - height * 0.88);
    context.lineTo(x, baseY - height * 1.43);
    context.lineTo(x + width * 0.55, baseY - height * 0.88);
    context.stroke();
    var chimneyX = x + width * 0.27;
    context.fillStyle = "#1b2b38";
    context.fillRect(chimneyX, baseY - height * 1.42, width * 0.11, height * 0.38);
    for (var smoke = 0; smoke < 4; smoke += 1) {
      var progress = ((now * 0.00012 + smoke * 0.24) % 1);
      drawGlow(context, chimneyX + width * 0.055 + Math.sin(progress * 6 + smoke) * 13, baseY - height * 1.48 - progress * height * 0.62, 22 + progress * 22, "#c9d9e4", (1 - progress) * 0.16);
    }
    var windowW = width * 0.23;
    var windowH = height * 0.3;
    var windowX = x - width * 0.09;
    var windowY = baseY - height * 0.7;
    context.fillStyle = lit ? "#ffd98d" : "#634e37";
    roundRectPath(context, windowX - windowW / 2, windowY, windowW, windowH, 5);
    context.fill();
    if (lit) drawGlow(context, windowX, windowY + windowH / 2, width * 0.37, "#ffc867", 0.32);
    context.strokeStyle = "#f8e4ba";
    context.lineWidth = Math.max(1.6, width * 0.018);
    context.beginPath();
    context.moveTo(windowX, windowY);
    context.lineTo(windowX, windowY + windowH);
    context.moveTo(windowX - windowW / 2, windowY + windowH / 2);
    context.lineTo(windowX + windowW / 2, windowY + windowH / 2);
    context.stroke();
    context.fillStyle = "#182631";
    roundRectPath(context, x + width * 0.24, baseY - height * 0.58, width * 0.14, height * 0.58, 4);
    context.fill();
    context.fillStyle = withAlpha("#ffd98d", lit ? 0.85 : 0.3);
    context.beginPath();
    context.arc(x + width * 0.305, baseY - height * 0.27, 2.6, 0, Math.PI * 2);
    context.fill();
    drawGlow(context, x + width * 0.3, baseY - height * 0.58, 40, "#f2c36e", lit ? 0.2 : 0.04);
    context.restore();
  }

  function drawFamilyTable(context, cx, cy, tableWidth, scale, theme, state, now) {
    context.save();
    context.translate(cx, cy);
    var topY = -38 * scale;
    var tableHeight = 96 * scale;
    var color = theme.accent;
    context.fillStyle = withAlpha("#2f211c", 0.92);
    roundRectPath(context, -tableWidth * 0.44, topY - 11 * scale, tableWidth * 0.88, 16 * scale, 7 * scale);
    context.fill();
    context.fillStyle = withAlpha("#8c5d3e", 0.95);
    roundRectPath(context, -tableWidth * 0.42, topY + 3 * scale, tableWidth * 0.84, 9 * scale, 5 * scale);
    context.fill();
    context.fillStyle = "#4e3328";
    context.fillRect(-tableWidth * 0.32, topY + 10 * scale, 8 * scale, tableHeight);
    context.fillRect(tableWidth * 0.3, topY + 10 * scale, 8 * scale, tableHeight);
    var people = [
      { x: -tableWidth * 0.41, color: "#4b766c", hair: "#e8e2d5", kind: "elder" },
      { x: -tableWidth * 0.23, color: "#b3594b", hair: "#2b2222", kind: "adult" },
      { x: tableWidth * 0.21, color: "#38627c", hair: "#2c2321", kind: "adult" },
      { x: tableWidth * 0.4, color: "#c08a54", hair: "#342623", kind: "child" }
    ];
    people.forEach(function (person, index) {
      var bob = Math.sin(now * 0.0018 + index * 1.3) * 1.6 * scale;
      var headR = (person.kind === "child" ? 12 : 14.5) * scale;
      var bodyH = (person.kind === "child" ? 40 : 54) * scale;
      var px = person.x;
      var py = topY - 13 * scale + bob;
      context.fillStyle = withAlpha(person.color, 0.96);
      context.beginPath();
      context.ellipse(px, py - bodyH * 0.42, headR * 1.36, bodyH * 0.52, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#f2c8a5";
      context.beginPath();
      context.arc(px, py - bodyH * 0.88, headR, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = person.hair;
      context.beginPath();
      context.arc(px, py - bodyH * 0.98, headR * 0.98, Math.PI * 1.03, Math.PI * 1.97);
      context.fill();
      if (person.kind === "elder") {
        context.beginPath();
        context.arc(px, py - bodyH * 1.12, headR * 0.52, 0, Math.PI * 2);
        context.fill();
      }
      context.strokeStyle = "rgba(70,45,35,.5)";
      context.lineWidth = Math.max(0.8, 1.1 * scale);
      context.beginPath();
      context.arc(px - headR * 0.34, py - bodyH * 0.88, headR * 0.09, 0, Math.PI * 2);
      context.arc(px + headR * 0.34, py - bodyH * 0.88, headR * 0.09, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(px, py - bodyH * 0.72, headR * 0.26, 0.2, Math.PI - 0.2);
      context.stroke();
      context.strokeStyle = withAlpha(person.color, 0.9);
      context.lineWidth = 5 * scale;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(px + (index < 2 ? headR * 1.05 : -headR * 1.05), py - bodyH * 0.55);
      context.lineTo(px + (index < 2 ? tableWidth * 0.08 : -tableWidth * 0.08), py - bodyH * 0.12);
      context.stroke();
    });
    var plates = [
      { x: -tableWidth * 0.24, y: topY + 1 * scale },
      { x: 0, y: topY + 1 * scale },
      { x: tableWidth * 0.24, y: topY + 1 * scale }
    ];
    plates.forEach(function (plate, plateIndex) {
      context.fillStyle = withAlpha("#f1e8d9", 0.9);
      context.beginPath();
      context.ellipse(plate.x, plate.y, 29 * scale, 8.5 * scale, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = withAlpha("#b7d2de", 0.75);
      context.beginPath();
      context.ellipse(plate.x, plate.y - 1 * scale, 21 * scale, 5 * scale, 0, 0, Math.PI * 2);
      context.fill();
      var count = plateIndex === 1 ? state.dumplings : 4;
      for (var dumpling = 0; dumpling < count; dumpling += 1) {
        var dx = plate.x + ((dumpling % 5) - 2) * 8 * scale;
        var dy = plate.y - 5 * scale - Math.floor(dumpling / 5) * 5 * scale;
        context.fillStyle = "#fff7e7";
        context.beginPath();
        context.ellipse(dx, dy, 5.4 * scale, 3.3 * scale, 0, Math.PI, Math.PI * 2);
        context.quadraticCurveTo(dx, dy + 3 * scale, dx - 5.4 * scale, dy);
        context.fill();
      }
    });
    for (var steam = 0; steam < 5; steam += 1) {
      var steamProgress = (now * 0.00032 + steam * 0.19) % 1;
      var sx = (steam - 2) * 16 * scale + Math.sin(steamProgress * 5 + steam) * 7 * scale;
      var sy = topY - 22 * scale - steamProgress * 63 * scale;
      context.strokeStyle = withAlpha("#ffffff", (1 - steamProgress) * 0.38);
      context.lineWidth = 2 * scale;
      context.beginPath();
      context.moveTo(sx, sy);
      context.bezierCurveTo(sx - 8 * scale, sy - 12 * scale, sx + 9 * scale, sy - 20 * scale, sx - 3 * scale, sy - 34 * scale);
      context.stroke();
    }
    drawLantern(context, 0, topY - 110 * scale, 14 * scale, "#ffc66b", state.lampOn, theme.accent2, now, 0.02);
    context.strokeStyle = withAlpha("#f9d38d", 0.4);
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, -460 * scale);
    context.lineTo(0, topY - 125 * scale);
    context.stroke();
    context.restore();
  }

  function drawSnowman(context, x, y, scale, theme, lit, now) {
    context.save();
    context.translate(x, y);
    drawGlow(context, 0, -scale * 0.5, scale * 3, "#e7f7ff", 0.16);
    context.fillStyle = "#edf7fc";
    context.beginPath();
    context.arc(0, -scale * 0.35, scale * 0.9, 0, Math.PI * 2);
    context.arc(0, -scale * 1.35, scale * 0.64, 0, Math.PI * 2);
    context.arc(0, -scale * 2.1, scale * 0.46, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#d2523d";
    context.beginPath();
    context.moveTo(-scale * 0.54, -scale * 2.35);
    context.lineTo(scale * 0.54, -scale * 2.35);
    context.lineTo(0, -scale * 3.05);
    context.closePath();
    context.fill();
    context.fillRect(-scale * 0.5, -scale * 2.44, scale, scale * 0.16);
    context.fillStyle = "#2f3039";
    context.beginPath();
    context.arc(-scale * 0.16, -scale * 2.14, scale * 0.055, 0, Math.PI * 2);
    context.arc(scale * 0.16, -scale * 2.14, scale * 0.055, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ee8b3c";
    context.beginPath();
    context.moveTo(0, -scale * 2.03);
    context.lineTo(scale * 0.43, -scale * 1.93);
    context.lineTo(0, -scale * 1.88);
    context.closePath();
    context.fill();
    context.strokeStyle = "#415a70";
    context.lineWidth = Math.max(1.6, scale * 0.08);
    context.beginPath();
    context.moveTo(-scale * 0.64, -scale * 1.28);
    context.lineTo(-scale * 1.33, -scale * 1.62);
    context.moveTo(scale * 0.64, -scale * 1.28);
    context.lineTo(scale * 1.38, -scale * 1.76 + Math.sin(now * 0.002) * 2);
    context.stroke();
    context.fillStyle = lit ? "#ffd675" : "#8b7b66";
    context.beginPath();
    context.arc(-scale * 0.56, -scale * 0.62, scale * 0.16, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawPine(context, x, baseY, size, theme, alpha) {
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = withAlpha("#142c35", 0.92);
    for (var tier = 0; tier < 3; tier += 1) {
      var y = baseY - size * (1 + tier * 1.05);
      var width = size * (1.3 - tier * 0.28);
      context.beginPath();
      context.moveTo(x, y - size * 1.35);
      context.lineTo(x + width, y + size * 0.45);
      context.lineTo(x - width, y + size * 0.45);
      context.closePath();
      context.fill();
    }
    context.strokeStyle = withAlpha("#eef8ff", 0.48);
    context.lineWidth = Math.max(1, size * 0.07);
    for (var snow = 0; snow < 3; snow += 1) {
      var sy = baseY - size * (1.4 + snow * 1.05);
      context.beginPath();
      context.moveTo(x - size * (0.58 - snow * 0.12), sy + size * 0.45);
      context.quadraticCurveTo(x, sy + size * 0.6, x + size * (0.58 - snow * 0.12), sy + size * 0.45);
      context.stroke();
    }
    context.restore();
  }

  function maybeAutoFireworks(state, delta, interval, yMin, yMax) {
    if (state.paused || reduceMotion) return;
    state.nextFirework -= delta;
    if (state.nextFirework <= 0) {
      state.nextFirework = interval * (0.72 + Math.random() * 0.65);
      launchFirework(
        state,
        state.width * (0.14 + Math.random() * 0.72),
        state.height * (yMin + Math.random() * (yMax - yMin))
      );
    }
  }

  function drawLionDance(context, x, y, size, direction, time, theme, small) {
    context.save();
    context.translate(x, y + Math.sin(time * 2.6 + (small ? 1.1 : 0)) * size * 0.045);
    context.scale(direction, 1);
    var gold = "#f3c65d";
    var red = small ? "#c64533" : "#d63b2f";
    var cream = "#fff0cb";
    var dark = "#60231f";
    var bounce = Math.sin(time * 4.1 + (small ? 1.2 : 0));

    context.strokeStyle = dark;
    context.lineWidth = Math.max(3, size * 0.07);
    context.lineCap = "round";
    var legOffsets = [-0.82, -0.45, 0.08, 0.32];
    legOffsets.forEach(function (offset, index) {
      var step = Math.sin(time * 4.3 + index * 1.6) * size * 0.13;
      context.beginPath();
      context.moveTo(offset * size, size * 0.13);
      context.quadraticCurveTo(offset * size + step * 0.45, size * 0.34, offset * size + step, size * 0.48);
      context.stroke();
      context.strokeStyle = red;
      context.lineWidth = Math.max(2, size * 0.045);
      context.beginPath();
      context.moveTo(offset * size + step, size * 0.48);
      context.lineTo(offset * size + step + size * 0.11, size * 0.5);
      context.stroke();
      context.strokeStyle = dark;
      context.lineWidth = Math.max(3, size * 0.07);
    });

    context.fillStyle = red;
    context.beginPath();
    context.moveTo(-size * 1.12, -size * 0.04);
    context.bezierCurveTo(-size * 0.92, -size * 0.44, -size * 0.22, -size * 0.52, size * 0.3, -size * 0.4);
    context.bezierCurveTo(size * 0.48, -size * 0.2, size * 0.42, size * 0.24, size * 0.08, size * 0.25);
    context.bezierCurveTo(-size * 0.38, size * 0.36, -size * 0.82, size * 0.28, -size * 1.12, -size * 0.04);
    context.fill();
    context.strokeStyle = gold;
    context.lineWidth = Math.max(2, size * 0.045);
    for (var stripe = 0; stripe < 4; stripe += 1) {
      var sx = -size * (0.68 - stripe * 0.22);
      context.beginPath();
      context.arc(sx, -size * 0.05, size * 0.2, Math.PI * 0.58, Math.PI * 1.36);
      context.stroke();
    }
    context.strokeStyle = red;
    context.lineWidth = Math.max(3, size * 0.065);
    context.beginPath();
    context.moveTo(-size * 1.04, -size * 0.05);
    context.bezierCurveTo(-size * 1.28, -size * 0.22, -size * 1.4, size * 0.06, -size * 1.22, size * 0.13 + bounce * size * 0.05);
    context.stroke();

    context.fillStyle = gold;
    for (var mane = 0; mane < 12; mane += 1) {
      var angle = (Math.PI * 2 * mane) / 12;
      context.beginPath();
      context.arc(size * 0.76 + Math.cos(angle) * size * 0.41, -size * 0.36 + Math.sin(angle) * size * 0.43, size * 0.14, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = red;
    context.beginPath();
    context.arc(size * 0.76, -size * 0.36, size * 0.38, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = cream;
    context.beginPath();
    context.ellipse(size * 0.84, -size * 0.19, size * 0.22, size * 0.16, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = gold;
    context.beginPath();
    context.moveTo(size * 0.66, -size * 0.69);
    context.lineTo(size * 0.76, -size * 0.93);
    context.lineTo(size * 0.87, -size * 0.7);
    context.closePath();
    context.fill();
    context.fillStyle = "#fff";
    context.beginPath();
    context.arc(size * 0.67, -size * 0.45, size * 0.105, 0, Math.PI * 2);
    context.arc(size * 0.94, -size * 0.45, size * 0.105, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#281915";
    var eyeShift = Math.sin(time * 2.4) * size * 0.024;
    context.beginPath();
    context.arc(size * 0.69 + eyeShift, -size * 0.44, size * 0.052, 0, Math.PI * 2);
    context.arc(size * 0.96 + eyeShift, -size * 0.44, size * 0.052, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = gold;
    context.lineWidth = Math.max(2, size * 0.04);
    context.beginPath();
    context.moveTo(size * 0.55, -size * 0.57);
    context.quadraticCurveTo(size * 0.68, -size * 0.67, size * 0.81, -size * 0.57);
    context.moveTo(size * 0.86, -size * 0.57);
    context.quadraticCurveTo(size * 0.99, -size * 0.67, size * 1.1, -size * 0.56);
    context.stroke();
    context.fillStyle = dark;
    context.beginPath();
    context.arc(size * 0.83, -size * 0.27, size * 0.05, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = dark;
    context.lineWidth = Math.max(1.6, size * 0.035);
    context.beginPath();
    context.arc(size * 0.83, -size * 0.2, size * 0.14, 0.18, Math.PI - 0.18);
    context.stroke();
    context.restore();
  }

  function drawFirecrackerString(context, x, topY, length, time, theme, scale) {
    var count = Math.floor(length / (17 * scale));
    context.save();
    context.strokeStyle = withAlpha("#f1c470", 0.46);
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(x, topY);
    context.lineTo(x, topY + length + 14 * scale);
    context.stroke();
    for (var index = 0; index < count; index += 1) {
      var sway = Math.sin(time * 2.2 + index * 0.7) * 2.4 * scale;
      var y = topY + 8 * scale + index * 19 * scale;
      context.save();
      context.translate(x + sway + (index % 2 ? 5 * scale : -5 * scale), y);
      context.rotate((index % 2 ? 1 : -1) * 0.24 + Math.sin(time * 3 + index) * 0.035);
      context.fillStyle = index % 4 === 0 ? "#f4bc50" : "#d94335";
      roundRectPath(context, -4.4 * scale, -8.5 * scale, 8.8 * scale, 17 * scale, 3 * scale);
      context.fill();
      context.fillStyle = withAlpha("#ffe2a0", 0.75);
      context.fillRect(-4.4 * scale, -1.2 * scale, 8.8 * scale, 2.4 * scale);
      context.restore();
      if (index % 5 === 0) {
        var spark = 0.5 + 0.5 * Math.sin(time * 8 + index * 2.2);
        drawGlow(context, x + sway, y + 11 * scale, (9 + spark * 9) * scale, "#ffe08a", 0.36 + spark * 0.25);
        drawSpark(context, x + sway, y + 11 * scale, (5 + spark * 4) * scale, "#fff2bd", 0.92, time + index);
      }
    }
    context.restore();
  }

  function drawSpringScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var backdrop = drawSkyBackdrop(context, state, now, { horizon: 0.67, reflectionColor: "#ffb56b" });
    var horizon = backdrop.horizon;
    maybeAutoFireworks(state, delta, 1.55, 0.1, 0.37);

    var plaza = context.createLinearGradient(0, horizon, 0, height);
    plaza.addColorStop(0, withAlpha("#6e1d1f", 0.9));
    plaza.addColorStop(0.45, withAlpha("#4c171c", 0.95));
    plaza.addColorStop(1, "#1b1015");
    context.fillStyle = plaza;
    context.fillRect(0, horizon + 12, w, height - horizon);
    context.strokeStyle = withAlpha("#f3c36b", 0.14);
    context.lineWidth = 1;
    for (var row = 0; row < 8; row += 1) {
      var y = horizon + 30 + row * row * 5.6;
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(w, y);
      context.stroke();
    }

    drawFestivalGate(context, w * 0.11, horizon + 12, w * 0.2, height * 0.25, theme, now);
    drawFestivalGate(context, w * 0.89, horizon + 12, w * 0.2, height * 0.25, theme, now + 0.7);
    drawGlow(context, w * 0.52, horizon + (height - horizon) * 0.28, w * 0.32, "#ffb24f", 0.12);

    context.save();
    context.strokeStyle = withAlpha("#f0bd57", 0.52);
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(w * 0.07, height * 0.075);
    context.quadraticCurveTo(w * 0.5, height * 0.14, w * 0.93, height * 0.07);
    context.stroke();
    context.restore();
    for (var lantern = 0; lantern < 9; lantern += 1) {
      var t = (lantern + 0.7) / 9.2;
      var lx = lerp(w * 0.07, w * 0.93, t);
      var sag = Math.sin(t * Math.PI) * height * 0.062;
      drawLantern(context, lx, height * 0.075 + sag + 8, (12 + (lantern % 2) * 2) * (minDim / 720), "#ffc35e", true, "#ffc35e", now, 0.055);
    }
    drawFirecrackerString(context, w * 0.055, height * 0.12, height * 0.25, now, theme, minDim / 720);
    drawFirecrackerString(context, w * 0.945, height * 0.1, height * 0.24, now + 1.3, theme, minDim / 720);

    var lionSize = Math.min(w * 0.125, height * 0.17);
    drawGlow(context, w * 0.34, height * 0.73, lionSize * 2.3, "#ffb04a", 0.14);
    drawLionDance(context, w * 0.33, height * 0.77, lionSize, 1, now * 0.001, theme, false);
    drawLionDance(context, w * 0.69, height * 0.81, lionSize * 0.72, -1, now * 0.001 + 0.9, theme, true);

    for (var coin = 0; coin < 7; coin += 1) {
      var cx = w * (0.13 + coin * 0.125);
      var cy = height * (0.77 + (coin % 3) * 0.045);
      drawGlow(context, cx, cy, 22, "#ffd06c", 0.14);
      context.strokeStyle = withAlpha("#ffd578", 0.4);
      context.lineWidth = 1.3;
      context.beginPath();
      context.ellipse(cx, cy, 8 + coin % 2 * 2, 5 + coin % 2, 0, 0, Math.PI * 2);
      context.stroke();
    }
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawFestivalGate(context, x, baseY, width, height, theme, now) {
    context.save();
    context.translate(x, baseY);
    context.fillStyle = withAlpha("#4a1118", 0.94);
    context.fillRect(-width * 0.4, -height * 0.72, width * 0.1, height * 0.72);
    context.fillRect(width * 0.3, -height * 0.72, width * 0.1, height * 0.72);
    context.fillStyle = "#9a2624";
    context.fillRect(-width * 0.48, -height * 0.8, width * 0.96, height * 0.11);
    context.beginPath();
    context.moveTo(-width * 0.58, -height * 0.8);
    context.quadraticCurveTo(-width * 0.3, -height * 0.92, 0, -height * 1.02);
    context.quadraticCurveTo(width * 0.3, -height * 0.92, width * 0.58, -height * 0.8);
    context.lineTo(width * 0.46, -height * 0.72);
    context.quadraticCurveTo(width * 0.21, -height * 0.84, 0, -height * 0.9);
    context.quadraticCurveTo(-width * 0.21, -height * 0.84, -width * 0.46, -height * 0.72);
    context.closePath();
    context.fill();
    context.strokeStyle = withAlpha("#f1c568", 0.7);
    context.lineWidth = Math.max(1.4, height * 0.012);
    context.beginPath();
    context.moveTo(-width * 0.55, -height * 0.79);
    context.quadraticCurveTo(0, -height * 1.07, width * 0.55, -height * 0.79);
    context.stroke();
    context.fillStyle = "#f4c65d";
    context.fillRect(-width * 0.48, -height * 0.61, width * 0.96, height * 0.07);
    drawLantern(context, 0, -height * 0.45, width * 0.095, "#ffbd54", true, "#ffc65e", now, 0.04);
    context.restore();
  }

  function drawBridgeSceneBackdrop(context, state, now, delta, options) {
    var backdrop = drawSkyBackdrop(context, state, now, { horizon: options.horizon || 0.66, reflectionColor: options.reflection || state.theme.accent2 });
    var w = state.width;
    var height = state.height;
    var horizon = backdrop.horizon;
    var water = context.createLinearGradient(0, horizon, 0, height);
    water.addColorStop(0, withAlpha(state.theme.water || "#061424", 0.92));
    water.addColorStop(0.5, withAlpha(mixColor(state.theme.water || "#061424", state.theme.accent, 0.12), 0.98));
    water.addColorStop(1, state.theme.ground || "#030812");
    context.fillStyle = water;
    context.fillRect(0, horizon, w, height - horizon);
    return horizon;
  }

  function drawLotusLantern(context, x, y, scale, lit, color, time, index) {
    context.save();
    context.translate(x, y + Math.sin(time * 1.3 + index) * 2.2);
    if (lit) drawGlow(context, 0, -scale * 0.15, scale * 2.8, color, 0.3 + 0.08 * Math.sin(time * 2 + index));
    var petals = 8;
    for (var petal = 0; petal < petals; petal += 1) {
      var angle = (Math.PI * 2 * petal) / petals;
      context.save();
      context.rotate(angle);
      context.fillStyle = lit ? withAlpha(petal % 2 ? "#ffadba" : "#ff7f98", 0.76) : withAlpha("#65465d", 0.52);
      context.beginPath();
      context.moveTo(0, -scale * 0.08);
      context.quadraticCurveTo(scale * 0.58, -scale * 0.18, scale * 0.2, -scale * 0.82);
      context.quadraticCurveTo(-scale * 0.16, -scale * 0.34, 0, -scale * 0.08);
      context.fill();
      context.restore();
    }
    context.fillStyle = lit ? "#fff0bc" : "#80605d";
    context.beginPath();
    context.arc(0, -scale * 0.16, scale * 0.25, 0, Math.PI * 2);
    context.fill();
    if (lit) {
      context.fillStyle = withAlpha("#fff6c9", 0.9);
      context.beginPath();
      context.moveTo(0, -scale * 1.03);
      context.quadraticCurveTo(scale * 0.2, -scale * 0.6, 0, -scale * 0.25);
      context.quadraticCurveTo(-scale * 0.2, -scale * 0.6, 0, -scale * 1.03);
      context.fill();
    }
    context.restore();
  }

  function drawLanternScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var horizon = drawBridgeSceneBackdrop(context, state, now, delta, { horizon: 0.66, reflection: "#ffd278" });
    var moonX = w * 0.78;
    var moonY = height * 0.22;
    var moonR = minDim * 0.105;
    drawGlow(context, moonX, moonY, moonR * 3.4, "#ffe2a0", 0.26);
    context.fillStyle = "#fff0c8";
    context.beginPath();
    context.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = withAlpha("#d7b57d", 0.18);
    context.beginPath();
    context.arc(moonX - moonR * 0.24, moonY - moonR * 0.18, moonR * 0.22, 0, Math.PI * 2);
    context.arc(moonX + moonR * 0.3, moonY + moonR * 0.12, moonR * 0.16, 0, Math.PI * 2);
    context.fill();
    drawGlow(context, moonX, horizon + (height - horizon) * 0.28, moonR * 1.9, "#ffe0a0", 0.18);

    drawStoneBridge(context, w * 0.3, horizon + 4, w * 0.45, height * 0.16, theme, now);
    drawPagoda(context, w * 0.88, horizon + 6, height * 0.26, theme);
    drawDistantHomes(context, w * 0.08, horizon + 5, w * 0.19, height * 0.085, theme, true);

    for (var index = 0; index < state.lanterns.length; index += 1) {
      var lx = w * (0.14 + index * 0.145) + Math.sin(now * 0.0004 + index) * 8;
      var ly = height * (0.815 + (index % 2) * 0.042 + Math.sin(now * 0.0009 + index * 1.2) * 0.006);
      var lit = state.lanterns[index];
      var scale = (15 + (index % 3) * 2) * (minDim / 720);
      if (lit) {
        context.strokeStyle = withAlpha("#ffd078", 0.18);
        context.lineWidth = 1;
        for (var ripple = 0; ripple < 3; ripple += 1) {
          context.beginPath();
          context.ellipse(lx, ly + 10 + ripple * 6, scale * (1.6 + ripple * 0.65 + 0.15 * Math.sin(now * 0.002 + ripple)), scale * (0.26 + ripple * 0.08), 0, 0, Math.PI * 2);
          context.stroke();
        }
      }
      drawLotusLantern(context, lx, ly, scale, lit, index % 2 ? "#ffb66d" : "#ff8ba4", now * 0.001, index);
    }

    for (var releasedIndex = state.releasedLanterns.length - 1; releasedIndex >= 0; releasedIndex -= 1) {
      var released = state.releasedLanterns[releasedIndex];
      if (!state.paused) {
        released.age += delta;
        released.y -= delta * (18 + released.speed);
        released.x += Math.sin(released.age * 1.2 + released.phase) * 9 * delta;
        if (released.age > 15 || released.y < -40) state.releasedLanterns.splice(releasedIndex, 1);
      }
      var alpha = clamp(1 - released.age / 15, 0, 1);
      context.save();
      context.globalAlpha = alpha;
      drawGlow(context, released.x, released.y, released.size * 2.4, "#ffc46e", 0.24);
      context.fillStyle = "#e7804b";
      roundRectPath(context, released.x - released.size * 0.46, released.y - released.size * 0.7, released.size * 0.92, released.size * 1.3, released.size * 0.3);
      context.fill();
      context.fillStyle = withAlpha("#ffe9aa", 0.9);
      context.beginPath();
      context.ellipse(released.x, released.y, released.size * 0.2, released.size * 0.45, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawStoneBridge(context, cx, baseY, width, height, theme, now) {
    context.save();
    context.translate(cx, baseY);
    context.strokeStyle = withAlpha("#6b6a71", 0.72);
    context.lineWidth = Math.max(5, height * 0.12);
    context.beginPath();
    context.moveTo(-width * 0.5, 0);
    context.quadraticCurveTo(0, -height * 1.55, width * 0.5, 0);
    context.stroke();
    context.strokeStyle = withAlpha("#d2d0d1", 0.34);
    context.lineWidth = Math.max(1.4, height * 0.025);
    context.beginPath();
    context.moveTo(-width * 0.5, -height * 0.06);
    context.quadraticCurveTo(0, -height * 1.68, width * 0.5, -height * 0.06);
    context.stroke();
    context.strokeStyle = withAlpha("#9d999b", 0.48);
    context.lineWidth = Math.max(1.2, height * 0.02);
    for (var post = -5; post <= 5; post += 1) {
      var t = (post + 5) / 10;
      var x = lerp(-width * 0.5, width * 0.5, t);
      var y = -Math.sin(t * Math.PI) * height * 1.08;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y - height * 0.28);
      context.stroke();
      drawGlow(context, x, y - height * 0.28, 7, "#ffd17a", 0.22);
    }
    context.restore();
  }

  function drawPagoda(context, x, baseY, height, theme) {
    context.save();
    context.translate(x, baseY);
    var dark = withAlpha("#11131d", 0.96);
    for (var tier = 0; tier < 4; tier += 1) {
      var tierY = -height * (0.18 + tier * 0.2);
      var tierW = height * (0.5 - tier * 0.075);
      context.fillStyle = dark;
      context.fillRect(-tierW * 0.34, tierY, tierW * 0.68, height * 0.17);
      context.beginPath();
      context.moveTo(-tierW * 0.64, tierY + 2);
      context.quadraticCurveTo(-tierW * 0.28, tierY - height * 0.06, 0, tierY - height * 0.12);
      context.quadraticCurveTo(tierW * 0.28, tierY - height * 0.06, tierW * 0.64, tierY + 2);
      context.closePath();
      context.fill();
      context.fillStyle = withAlpha("#ffd17a", 0.58);
      context.beginPath();
      context.arc(0, tierY + height * 0.085, Math.max(1.2, height * 0.012), 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = dark;
    context.beginPath();
    context.moveTo(0, -height * 0.84);
    context.lineTo(height * 0.022, -height * 0.94);
    context.lineTo(-height * 0.022, -height * 0.94);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawDistantHomes(context, x, baseY, width, height, theme, lit) {
    context.save();
    context.translate(x, baseY);
    context.fillStyle = withAlpha("#111722", 0.92);
    for (var index = 0; index < 5; index += 1) {
      var houseX = -width * 0.44 + index * width * 0.22;
      var houseH = height * (0.6 + (index % 3) * 0.17);
      context.fillRect(houseX - width * 0.085, -houseH, width * 0.17, houseH);
      context.beginPath();
      context.moveTo(houseX - width * 0.13, -houseH);
      context.lineTo(houseX, -houseH - height * 0.36);
      context.lineTo(houseX + width * 0.13, -houseH);
      context.closePath();
      context.fill();
      if (lit && index % 2 === 0) {
        context.fillStyle = withAlpha("#ffd27b", 0.56);
        context.fillRect(houseX - width * 0.025, -houseH * 0.64, width * 0.05, height * 0.16);
        context.fillStyle = withAlpha("#111722", 0.92);
      }
    }
    context.restore();
  }

  function drawMoonScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var horizon = drawBridgeSceneBackdrop(context, state, now, delta, { horizon: 0.68, reflection: "#ffe39a" });
    var moonX = w * 0.72;
    var moonY = height * 0.24;
    var moonR = minDim * 0.145;
    drawGlow(context, moonX, moonY, moonR * 2.7, "#ffe3a2", 0.34);
    context.fillStyle = "#fff0c8";
    context.beginPath();
    context.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = withAlpha("#ad8c5e", 0.13);
    context.beginPath();
    context.arc(moonX - moonR * 0.32, moonY - moonR * 0.22, moonR * 0.2, 0, Math.PI * 2);
    context.arc(moonX + moonR * 0.26, moonY + moonR * 0.08, moonR * 0.15, 0, Math.PI * 2);
    context.arc(moonX + moonR * 0.06, moonY + moonR * 0.42, moonR * 0.12, 0, Math.PI * 2);
    context.fill();
    drawGlow(context, moonX, horizon + (height - horizon) * 0.34, moonR * 1.55, "#ffe39a", 0.22);
    for (var ripple = 0; ripple < 8; ripple += 1) {
      context.strokeStyle = withAlpha("#ffe4a2", 0.13 + 0.06 * Math.sin(now * 0.001 + ripple));
      context.lineWidth = 1.2;
      var ry = horizon + 38 + ripple * 20;
      var rw = moonR * (1.1 - ripple * 0.06) + Math.sin(now * 0.0008 + ripple) * 12;
      context.beginPath();
      context.moveTo(moonX - rw, ry);
      context.quadraticCurveTo(moonX, ry + 4, moonX + rw, ry);
      context.stroke();
    }

    drawDistantHomes(context, w * 0.16, horizon + 4, w * 0.26, height * 0.08, theme, true);
    drawOsmanthusTree(context, w * 0.18, height * 0.72, minDim * 0.19, theme, now);
    drawMoonTable(context, w * 0.39, height * 0.83, minDim * 0.12, theme, now);
    drawMoonRabbit(context, w * 0.82, height * 0.81, minDim * 0.07, theme, now);
    for (var flower = 0; flower < 24; flower += 1) {
      var fx = w * (0.12 + Math.sin(flower * 1.9) * 0.075) + (flower % 4) * w * 0.017;
      var fy = height * (0.28 + (flower % 7) * 0.052) + Math.sin(now * 0.001 + flower) * 2;
      drawGlow(context, fx, fy, 9, "#ffe095", 0.24 + 0.1 * Math.sin(now * 0.0014 + flower));
      context.fillStyle = withAlpha("#ffe5a0", 0.74);
      context.beginPath();
      context.arc(fx, fy, 1.8, 0, Math.PI * 2);
      context.fill();
    }
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawOsmanthusTree(context, x, baseY, size, theme, now) {
    context.save();
    context.translate(x, baseY);
    context.strokeStyle = "#2a1e1c";
    context.lineCap = "round";
    context.lineWidth = size * 0.145;
    context.beginPath();
    context.moveTo(0, 0);
    context.bezierCurveTo(-size * 0.08, -size * 0.55, size * 0.08, -size * 0.92, -size * 0.12, -size * 1.55);
    context.stroke();
    context.lineWidth = size * 0.072;
    var branches = [
      [-0.02, -0.74, -0.6, -1.12, 0.2],
      [0.03, -0.96, size * 0.64, -1.22, -0.15],
      [-0.06, -1.28, -0.5, -1.62, 0.26],
      [-0.08, -1.46, -0.44, -1.86, 0.4],
      [-0.02, -1.08, size * 0.48, -1.58, -0.1]
    ];
    branches.forEach(function (branch, branchIndex) {
      context.beginPath();
      context.moveTo(0, branch[1] * size);
      context.quadraticCurveTo(branch[2] * size * 0.45, (branch[1] - 0.18) * size, branch[2] * size, branch[3] * size);
      context.stroke();
      for (var blossom = 0; blossom < 7; blossom += 1) {
        var t = 0.22 + blossom * 0.115;
        var bx = branch[2] * size * t;
        var by = lerp(branch[1], branch[3], t) * size;
        var pulse = 0.7 + 0.3 * Math.sin(now * 0.002 + blossom + branchIndex);
        drawGlow(context, bx, by, size * 0.12, "#ffd778", 0.16 * pulse);
        context.fillStyle = withAlpha("#ffd981", 0.84);
        context.beginPath();
        context.arc(bx, by, size * 0.025, 0, Math.PI * 2);
        context.fill();
      }
    });
    for (var leaf = 0; leaf < 16; leaf += 1) {
      var lx = Math.sin(leaf * 2.1) * size * 0.62;
      var ly = -size * (1.0 + (leaf % 7) * 0.13);
      drawLeaf(context, lx, ly, size * 0.15, size * 0.065, leaf * 1.3, "#3f6e5a", 0.45, "#c9ba76");
    }
    context.restore();
  }

  function drawMoonTable(context, x, y, size, theme, now) {
    context.save();
    context.translate(x, y);
    drawGlow(context, 0, -size * 0.5, size * 2.3, "#ffd27d", 0.16);
    context.fillStyle = "#3a2520";
    roundRectPath(context, -size * 1.25, -size * 0.52, size * 2.5, size * 0.22, size * 0.15);
    context.fill();
    context.fillStyle = "#6f4630";
    roundRectPath(context, -size * 1.15, -size * 0.66, size * 2.3, size * 0.17, size * 0.1);
    context.fill();
    context.fillRect(-size * 0.88, -size * 0.5, size * 0.16, size * 0.78);
    context.fillRect(size * 0.72, -size * 0.5, size * 0.16, size * 0.78);
    var cakes = [
      { x: -size * 0.72, y: -size * 0.74, r: size * 0.26 },
      { x: -size * 0.22, y: -size * 0.76, r: size * 0.28 },
      { x: size * 0.34, y: -size * 0.74, r: size * 0.26 }
    ];
    cakes.forEach(function (cake) {
      context.fillStyle = "#dca449";
      context.beginPath();
      context.ellipse(cake.x, cake.y, cake.r, cake.r * 0.56, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = withAlpha("#fff0bd", 0.7);
      context.lineWidth = Math.max(1, size * 0.025);
      context.stroke();
    });
    drawGlow(context, size * 0.86, -size * 0.95, size * 0.55, "#ffd17a", 0.12);
    context.fillStyle = "#e4d1b0";
    roundRectPath(context, size * 0.6, -size * 1.08, size * 0.44, size * 0.42, size * 0.12);
    context.fill();
    context.strokeStyle = "#e4d1b0";
    context.lineWidth = size * 0.07;
    context.beginPath();
    context.arc(size * 0.94, -size * 0.89, size * 0.2, -Math.PI / 2, Math.PI / 2);
    context.stroke();
    for (var steam = 0; steam < 2; steam += 1) {
      var p = (now * 0.0003 + steam * 0.48) % 1;
      context.strokeStyle = withAlpha("#fff5df", (1 - p) * 0.32);
      context.lineWidth = size * 0.025;
      context.beginPath();
      context.moveTo(size * 0.8, -size * 1.12 - p * size * 0.5);
      context.bezierCurveTo(size * 0.72, -size * 1.22 - p * size * 0.5, size * 0.9, -size * 1.28 - p * size * 0.5, size * 0.8, -size * 1.38 - p * size * 0.5);
      context.stroke();
    }
    context.restore();
  }

  function drawMoonRabbit(context, x, y, size, theme, now) {
    context.save();
    context.translate(x, y + Math.sin(now * 0.0014) * 1.8);
    drawGlow(context, 0, -size * 0.5, size * 2, "#dbe8ef", 0.12);
    context.fillStyle = "#e2e8e7";
    context.beginPath();
    context.ellipse(0, -size * 0.45, size * 0.62, size * 0.7, 0, 0, Math.PI * 2);
    context.arc(-size * 0.22, -size * 1.13, size * 0.38, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e2e8e7";
    context.beginPath();
    context.ellipse(-size * 0.36, -size * 1.72, size * 0.15, size * 0.45, -0.14, 0, Math.PI * 2);
    context.ellipse(-size * 0.03, -size * 1.72, size * 0.15, size * 0.45, 0.18, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = withAlpha("#efb7be", 0.68);
    context.beginPath();
    context.ellipse(-size * 0.34, -size * 1.69, size * 0.055, size * 0.29, -0.14, 0, Math.PI * 2);
    context.ellipse(-size * 0.01, -size * 1.69, size * 0.055, size * 0.29, 0.18, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#2e2b32";
    context.beginPath();
    context.arc(-size * 0.32, -size * 1.16, size * 0.035, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f6c6c6";
    context.beginPath();
    context.arc(-size * 0.47, -size * 1.09, size * 0.08, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f6f3ee";
    context.beginPath();
    context.arc(size * 0.56, -size * 0.3, size * 0.17, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawReeds(context, x, baseY, size, color, time, side) {
    context.save();
    context.strokeStyle = withAlpha(color, 0.6);
    context.lineWidth = Math.max(1, size * 0.035);
    context.lineCap = "round";
    for (var index = 0; index < 8; index += 1) {
      var offset = (index - 3.5) * size * 0.18 * side;
      var height = size * (0.62 + (index % 4) * 0.12);
      var sway = Math.sin(time * 1.3 + index * 0.6) * size * 0.08;
      context.beginPath();
      context.moveTo(x + offset, baseY);
      context.quadraticCurveTo(x + offset + sway * 0.4, baseY - height * 0.58, x + offset + sway, baseY - height);
      context.stroke();
      if (index % 2 === 0) {
        context.fillStyle = withAlpha("#71513a", 0.72);
        context.beginPath();
        context.ellipse(x + offset + sway, baseY - height - size * 0.04, size * 0.042, size * 0.145, sway * 0.006, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.restore();
  }

  function drawDragonBoat(context, x, y, size, theme, time) {
    context.save();
    context.translate(x, y + Math.sin(time * 1.8) * size * 0.025);
    context.rotate(Math.sin(time * 0.9) * 0.012);
    var hull = "#8b2e26";
    var gold = "#f0c45a";
    var dark = "#3c1d1b";
    drawGlow(context, 0, size * 0.08, size * 0.95, theme.accent2, 0.12);
    context.fillStyle = withAlpha(hull, 0.98);
    context.beginPath();
    context.moveTo(-size * 0.82, -size * 0.08);
    context.quadraticCurveTo(-size * 0.55, size * 0.18, -size * 0.1, size * 0.18);
    context.quadraticCurveTo(size * 0.45, size * 0.2, size * 0.84, -size * 0.1);
    context.quadraticCurveTo(size * 0.56, size * 0.05, size * 0.4, size * 0.13);
    context.lineTo(-size * 0.48, size * 0.13);
    context.quadraticCurveTo(-size * 0.73, size * 0.08, -size * 0.82, -size * 0.08);
    context.fill();
    context.strokeStyle = gold;
    context.lineWidth = size * 0.024;
    context.beginPath();
    context.moveTo(-size * 0.76, 0);
    context.quadraticCurveTo(0, size * 0.22, size * 0.78, -size * 0.01);
    context.stroke();
    for (var scale = 0; scale < 9; scale += 1) {
      var sx = -size * 0.56 + scale * size * 0.135;
      context.strokeStyle = withAlpha(gold, 0.46);
      context.lineWidth = Math.max(1, size * 0.012);
      context.beginPath();
      context.arc(sx, size * 0.05, size * 0.044, 0, Math.PI);
      context.stroke();
    }
    context.fillStyle = dark;
    context.beginPath();
    context.moveTo(-size * 0.79, -size * 0.06);
    context.bezierCurveTo(-size * 1.02, -size * 0.34, -size * 1.08, size * 0.04, -size * 0.96, size * 0.17);
    context.bezierCurveTo(-size * 0.82, size * 0.02, -size * 0.72, -size * 0.03, -size * 0.74, -size * 0.17);
    context.fill();
    context.beginPath();
    context.moveTo(size * 0.74, -size * 0.08);
    context.bezierCurveTo(size * 0.84, -size * 0.28, size * 0.96, -size * 0.28, size * 1.04, -size * 0.16);
    context.lineTo(size * 1.02, -size * 0.02);
    context.lineTo(size * 0.88, size * 0.04);
    context.lineTo(size * 0.79, -size * 0.01);
    context.fill();
    context.fillStyle = gold;
    context.beginPath();
    context.arc(size * 0.92, -size * 0.13, size * 0.022, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = gold;
    context.lineWidth = size * 0.015;
    context.beginPath();
    context.moveTo(size * 0.94, -size * 0.2);
    context.quadraticCurveTo(size * 1.02, -size * 0.38, size * 1.09, -size * 0.4);
    context.moveTo(size * 0.91, -size * 0.2);
    context.quadraticCurveTo(size * 0.88, -size * 0.38, size * 0.94, -size * 0.47);
    context.moveTo(size * 1.03, -size * 0.08);
    context.quadraticCurveTo(size * 1.16, -size * 0.02 + Math.sin(time * 2) * 3, size * 1.17, size * 0.09);
    context.stroke();
    context.fillStyle = dark;
    context.beginPath();
    context.arc(0, -size * 0.18, size * 0.12, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = gold;
    context.lineWidth = size * 0.018;
    context.beginPath();
    context.arc(0, -size * 0.18, size * 0.085, 0.2, Math.PI - 0.2);
    context.stroke();
    for (var rower = -4; rower <= 4; rower += 1) {
      var rx = rower * size * 0.125;
      var bob = Math.sin(time * 3.4 + rower * 0.75) * size * 0.025;
      context.fillStyle = withAlpha(rower % 2 ? "#e2a34a" : "#d9d5c4", 0.92);
      context.beginPath();
      context.arc(rx, -size * 0.09 + bob, size * 0.055, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = withAlpha("#4c3f3d", 0.88);
      context.beginPath();
      context.arc(rx, -size * 0.13 + bob, size * 0.035, Math.PI, Math.PI * 2);
      context.fill();
      context.strokeStyle = withAlpha("#d9c59c", 0.8);
      context.lineWidth = Math.max(1.3, size * 0.018);
      var paddleSwing = Math.sin(time * 3.4 + rower * 0.75 + 0.7) * size * 0.11;
      context.beginPath();
      context.moveTo(rx + size * 0.04, -size * 0.05 + bob);
      context.lineTo(rx + size * 0.1 + paddleSwing, size * 0.21 + bob);
      context.stroke();
      context.fillStyle = withAlpha("#d8ba7e", 0.8);
      context.beginPath();
      context.ellipse(rx + size * 0.1 + paddleSwing, size * 0.23 + bob, size * 0.04, size * 0.09, 0.25, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = "#d53e32";
    context.beginPath();
    context.arc(-size * 0.02, -size * 0.34, size * 0.105, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f3c75e";
    context.beginPath();
    context.arc(-size * 0.02, -size * 0.34, size * 0.067, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawBoatScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var horizon = drawBridgeSceneBackdrop(context, state, now, delta, { horizon: 0.61, reflection: "#9ce3d8" });
    drawGlow(context, w * 0.24, horizon - 24, w * 0.27, theme.accent2, 0.1);
    drawDistantHomes(context, w * 0.18, horizon + 3, w * 0.28, height * 0.075, theme, false);
    for (var mist = 0; mist < 3; mist += 1) {
      drawGlow(context, w * (0.2 + mist * 0.3) + Math.sin(now * 0.0002 + mist) * 45, horizon + 28 + mist * 23, w * 0.34, "#d7ebef", 0.11);
    }
    var boatX = w * 0.54 + state.rotY * w * 0.12;
    var boatSize = Math.min(w * 0.3, height * 0.33);
    for (var wake = 0; wake < 4; wake += 1) {
      context.strokeStyle = withAlpha("#d7f2ee", 0.13 - wake * 0.02);
      context.lineWidth = 1.2;
      context.beginPath();
      context.ellipse(boatX, height * 0.76, boatSize * (0.68 + wake * 0.2), boatSize * (0.08 + wake * 0.025), 0, 0, Math.PI * 2);
      context.stroke();
    }
    drawDragonBoat(context, boatX, height * 0.74, boatSize, theme, now * 0.001);
    drawReeds(context, w * 0.08, height * 0.88, minDim * 0.13, "#5e9675", now * 0.001, 1);
    drawReeds(context, w * 0.94, height * 0.9, minDim * 0.12, "#5e9675", now * 0.001, -1);
    drawGlow(context, w * 0.13, height * 0.88, 58, theme.accent2, 0.08);
    drawItem(context, "zongzi", w * 0.16, height * 0.85, minDim * 0.036, theme, now);
    drawItem(context, "zongzi", w * 0.84, height * 0.89, minDim * 0.031, theme, now);
    context.save();
    context.strokeStyle = withAlpha("#a8ded9", 0.13);
    context.lineWidth = 1;
    for (var line = 0; line < 11; line += 1) {
      var ly = horizon + 24 + line * ((height - horizon) / 13);
      context.beginPath();
      context.moveTo(0, ly);
      context.bezierCurveTo(w * 0.24, ly - 8, w * 0.55, ly + 7, w, ly - 2);
      context.stroke();
    }
    context.restore();
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawMagpie(context, x, y, size, flap) {
    context.save();
    context.translate(x, y);
    context.strokeStyle = withAlpha("#e5ecf9", 0.84);
    context.lineWidth = Math.max(1.1, size * 0.1);
    context.lineCap = "round";
    var wing = Math.sin(flap) * size * 0.46;
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(-size * 0.5, -wing * 0.6 - size * 0.18, -size, -wing);
    context.moveTo(0, 0);
    context.quadraticCurveTo(size * 0.5, -wing * 0.6 - size * 0.18, size, -wing);
    context.stroke();
    context.restore();
  }

  function drawQixiFigure(context, x, groundY, size, color, facing, time) {
    context.save();
    context.translate(x, groundY + Math.sin(time * 1.2 + x * 0.01) * size * 0.025);
    context.fillStyle = withAlpha(color, 0.86);
    context.beginPath();
    context.moveTo(0, -size * 1.42);
    context.quadraticCurveTo(facing * size * 0.28, -size * 0.88, facing * size * 0.36, 0);
    context.lineTo(-size * 0.36, 0);
    context.quadraticCurveTo(-size * 0.26, -size * 0.72, 0, -size * 1.42);
    context.fill();
    context.fillStyle = "#f1d3bd";
    context.beginPath();
    context.arc(0, -size * 1.56, size * 0.16, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#18151e";
    context.beginPath();
    context.arc(0, -size * 1.64, size * 0.18, Math.PI * 1.03, Math.PI * 1.97);
    context.fill();
    context.beginPath();
    context.arc(-facing * size * 0.14, -size * 1.48, size * 0.11, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = withAlpha("#ffe9c1", 0.56);
    context.lineWidth = Math.max(1, size * 0.04);
    context.beginPath();
    context.moveTo(facing * size * 0.08, -size * 1.1);
    context.quadraticCurveTo(facing * size * 0.32, -size * 0.72, facing * size * 0.51, -size * 0.78);
    context.stroke();
    context.restore();
  }

  function drawQixiScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var horizon = drawBridgeSceneBackdrop(context, state, now, delta, { horizon: 0.69, reflection: "#d6adec" });
    var x1 = -w * 0.08;
    var y1 = height * 0.64;
    var x2 = w * 1.08;
    var y2 = height * 0.08;
    context.save();
    context.globalCompositeOperation = "screen";
    context.strokeStyle = withAlpha("#c2b1ff", 0.12);
    context.lineWidth = height * 0.16;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
    context.strokeStyle = withAlpha("#ffc6e8", 0.09);
    context.lineWidth = height * 0.06;
    context.beginPath();
    context.moveTo(x1, y1 + 35);
    context.lineTo(x2, y2 + 35);
    context.stroke();
    context.restore();
    for (var band = 0; band < 42; band += 1) {
      var t = (band + 0.5) / 42;
      var spread = (Math.sin(band * 4.2) * height * 0.07);
      var bx = lerp(x1, x2, t) + Math.sin(now * 0.0005 + band) * 3;
      var by = lerp(y1, y2, t) + spread;
      drawGlow(context, bx, by, 10 + (band % 4) * 4, band % 3 === 0 ? "#ffd6f1" : "#b7c8ff", 0.22);
      context.fillStyle = withAlpha("#ffffff", 0.42 + (band % 5) * 0.08);
      context.beginPath();
      context.arc(bx, by, 0.9 + (band % 3) * 0.3, 0, Math.PI * 2);
      context.fill();
    }

    var bridgeCx = w * 0.5;
    var bridgeBase = horizon + 16;
    var bridgeW = w * 0.56;
    var bridgeH = height * 0.15;
    drawGlow(context, bridgeCx, bridgeBase - bridgeH * 0.7, w * 0.35, "#c4a9ff", 0.13);
    context.save();
    context.strokeStyle = withAlpha("#b7a5dc", 0.5);
    context.lineWidth = Math.max(2.4, bridgeH * 0.06);
    context.beginPath();
    context.moveTo(bridgeCx - bridgeW * 0.5, bridgeBase);
    context.quadraticCurveTo(bridgeCx, bridgeBase - bridgeH * 1.75, bridgeCx + bridgeW * 0.5, bridgeBase);
    context.stroke();
    for (var bird = 0; bird < 14; bird += 1) {
      var birdT = (bird + 0.7) / 14.6;
      var birdX = lerp(bridgeCx - bridgeW * 0.52, bridgeCx + bridgeW * 0.52, birdT);
      var birdY = bridgeBase - Math.sin(birdT * Math.PI) * bridgeH * 1.28 - 4;
      drawMagpie(context, birdX, birdY + Math.sin(now * 0.003 + bird) * 2, minDim * 0.018, now * 0.006 + bird * 1.7);
    }
    context.restore();
    drawQixiFigure(context, bridgeCx - bridgeW * 0.2, bridgeBase - bridgeH * 0.58, minDim * 0.07, "#ae6ea4", 1, now * 0.001);
    drawQixiFigure(context, bridgeCx + bridgeW * 0.2, bridgeBase - bridgeH * 0.58, minDim * 0.07, "#6889bf", -1, now * 0.001 + 0.8);

    var moonX = w * 0.16;
    var moonY = height * 0.22;
    var moonR = minDim * 0.075;
    drawGlow(context, moonX, moonY, moonR * 2.5, "#ffe2eb", 0.25);
    context.fillStyle = "#ffe7ed";
    context.beginPath();
    context.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = theme.sky[0];
    context.beginPath();
    context.arc(moonX + moonR * 0.42, moonY - moonR * 0.14, moonR * 0.92, 0, Math.PI * 2);
    context.fill();
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawBat(context, x, y, size, phase, color) {
    context.save();
    context.translate(x, y);
    var flap = Math.sin(phase * 5.5) * 0.42;
    context.fillStyle = withAlpha(color || "#17111f", 0.9);
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(-size * 0.34, -size * (0.56 + flap), -size, -size * (0.12 + flap * 0.5));
    context.quadraticCurveTo(-size * 0.62, -size * 0.04, -size * 0.42, size * 0.2);
    context.quadraticCurveTo(-size * 0.2, size * 0.04, 0, size * 0.15);
    context.quadraticCurveTo(size * 0.2, size * 0.04, size * 0.42, size * 0.2);
    context.quadraticCurveTo(size * 0.62, -size * 0.04, size, -size * (0.12 + flap * 0.5));
    context.quadraticCurveTo(size * 0.34, -size * (0.56 + flap), 0, 0);
    context.fill();
    context.restore();
  }

  function drawBareTree(context, x, baseY, size, color) {
    context.save();
    context.strokeStyle = withAlpha(color, 0.9);
    context.lineCap = "round";
    context.lineWidth = size * 0.14;
    context.beginPath();
    context.moveTo(x, baseY);
    context.bezierCurveTo(x - size * 0.12, baseY - size * 0.5, x + size * 0.08, baseY - size * 0.85, x - size * 0.08, baseY - size * 1.35);
    context.stroke();
    context.lineWidth = size * 0.06;
    var branches = [
      [-0.05, -0.72, -0.58, -1.02, 0.08],
      [0.04, -0.92, 0.58, -1.16, 0.12],
      [-0.08, -1.16, -0.48, -1.52, 0.07],
      [-0.02, -0.74, 0.52, -0.8, -0.1],
      [-0.07, -1.03, -0.3, -1.32, -0.1]
    ];
    branches.forEach(function (branch) {
      context.beginPath();
      context.moveTo(x, baseY + branch[1] * size);
      context.quadraticCurveTo(x + branch[2] * size * 0.45, baseY + (branch[1] + branch[4]) * size, x + branch[2] * size, baseY + branch[3] * size);
      context.stroke();
    });
    context.restore();
  }

  function drawHauntedHouse(context, x, baseY, width, height, lit, now) {
    context.save();
    context.translate(x, baseY);
    var dark = "#17111f";
    context.fillStyle = dark;
    context.beginPath();
    context.moveTo(-width * 0.46, 0);
    context.lineTo(-width * 0.44, -height * 0.56);
    context.lineTo(-width * 0.3, -height * 0.64);
    context.lineTo(-width * 0.34, -height * 0.82);
    context.lineTo(-width * 0.12, -height * 1.0);
    context.lineTo(-width * 0.02, -height * 0.92);
    context.lineTo(width * 0.1, -height * 1.18);
    context.lineTo(width * 0.23, -height * 0.9);
    context.lineTo(width * 0.32, -height * 0.78);
    context.lineTo(width * 0.4, -height * 0.88);
    context.lineTo(width * 0.48, -height * 0.57);
    context.lineTo(width * 0.46, 0);
    context.closePath();
    context.fill();
    context.fillStyle = "#120d19";
    context.beginPath();
    context.moveTo(-width * 0.13, -height * 0.97);
    context.lineTo(-width * 0.08, -height * 1.42);
    context.lineTo(-width * 0.02, -height * 0.95);
    context.closePath();
    context.fill();
    var windows = [
      [-0.25, -0.47], [0.02, -0.58], [0.25, -0.4], [-0.22, -0.2], [0.22, -0.18], [0.01, -0.22]
    ];
    windows.forEach(function (point, index) {
      var wx = point[0] * width;
      var wy = point[1] * height;
      context.fillStyle = lit ? withAlpha(index % 2 ? "#ffbd58" : "#ffd777", 0.9) : "#3d2b37";
      roundRectPath(context, wx - width * 0.043, wy, width * 0.086, height * 0.115, width * 0.02);
      context.fill();
      if (lit) {
        drawGlow(context, wx, wy + height * 0.055, width * 0.16, "#ff9f45", 0.16 + 0.06 * Math.sin(now * 0.002 + index));
        context.fillStyle = "#17111f";
        context.fillRect(wx - width * 0.005, wy, width * 0.01, height * 0.115);
      }
    });
    context.restore();
  }

  function drawHalloweenScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var minDim = Math.min(w, height);
    var backdrop = drawSkyBackdrop(context, state, now, { horizon: 0.7, reflectionColor: "#ff9d52" });
    var horizon = backdrop.horizon;
    var moonX = w * 0.73;
    var moonY = height * 0.24;
    var moonR = minDim * 0.115;
    drawGlow(context, moonX, moonY, moonR * 2.9, "#ffdc9a", 0.3);
    context.fillStyle = "#ffe0a0";
    context.beginPath();
    context.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = withAlpha("#b87843", 0.16);
    context.beginPath();
    context.arc(moonX - moonR * 0.3, moonY - moonR * 0.2, moonR * 0.2, 0, Math.PI * 2);
    context.arc(moonX + moonR * 0.25, moonY + moonR * 0.2, moonR * 0.15, 0, Math.PI * 2);
    context.fill();
    drawCloudBand(context, moonX + moonR * 0.4, moonY + moonR * 0.45, moonR * 2.2, moonR * 0.24, 0.22, now);
    drawHauntedHouse(context, w * 0.17, horizon + 16, w * 0.29, height * 0.27, state.litPumpkins !== false, now);
    drawHauntedHouse(context, w * 0.84, horizon + 12, w * 0.22, height * 0.2, state.litPumpkins !== false, now + 2);
    drawBareTree(context, w * 0.34, height * 0.78, minDim * 0.16, "#17111f");
    drawBareTree(context, w * 0.67, height * 0.81, minDim * 0.18, "#17111f");
    for (var fog = 0; fog < 4; fog += 1) {
      drawGlow(context, w * (0.16 + fog * 0.24) + Math.sin(now * 0.00025 + fog) * 55, horizon + 42 + fog * 16, w * 0.27, "#8e74b2", 0.1);
    }
    var pumpkins = [
      { x: 0.22, y: 0.84, s: 0.103 },
      { x: 0.33, y: 0.87, s: 0.07 },
      { x: 0.76, y: 0.86, s: 0.085 },
      { x: 0.87, y: 0.83, s: 0.11 },
      { x: 0.52, y: 0.88, s: 0.06 }
    ];
    pumpkins.forEach(function (pumpkin, index) {
      var lit = state.litPumpkins !== false;
      drawPumpkin(context, w * pumpkin.x, height * pumpkin.y + Math.sin(now * 0.0014 + index) * 1.4, minDim * pumpkin.s, lit, now * 0.001, index);
      context.fillStyle = withAlpha("#ff9b43", 0.3);
      context.beginPath();
      context.ellipse(w * pumpkin.x, height * pumpkin.y + minDim * pumpkin.s * 0.86, minDim * pumpkin.s * 1.2, minDim * pumpkin.s * 0.22, 0, 0, Math.PI * 2);
      context.fill();
    });
    for (var bat = 0; bat < 6; bat += 1) {
      var bx = ((now * 0.000018 + bat * 0.19) % 1.25) * w - w * 0.08;
      var by = height * (0.19 + (bat % 3) * 0.095) + Math.sin(now * 0.0014 + bat * 1.7) * 18;
      drawBat(context, bx, by, minDim * (0.025 + (bat % 2) * 0.008), now * 0.001 + bat, "#1a1221");
    }
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawSkyline(context, baseY, width, height, colors, time) {
    context.save();
    context.fillStyle = withAlpha("#090d17", 0.98);
    var left = -width * 0.02;
    var index = 0;
    while (left < width) {
      var buildingW = width * (0.032 + (index % 4) * 0.008);
      var buildingH = height * (0.35 + ((index * 7) % 6) * 0.09);
      var top = baseY - buildingH;
      context.fillRect(left, top, buildingW, buildingH);
      if (index % 4 === 1) {
        context.beginPath();
        context.moveTo(left + buildingW * 0.5, top - height * 0.16);
        context.lineTo(left + buildingW * 0.62, top);
        context.lineTo(left + buildingW * 0.38, top);
        context.closePath();
        context.fill();
      }
      for (var row = 0; row < Math.floor(buildingH / 18); row += 1) {
        for (var col = 0; col < Math.max(1, Math.floor(buildingW / 11)); col += 1) {
          if (((row * 3 + col * 5 + index) % 7) === 0) {
            context.fillStyle = withAlpha(colors[(row + col + index) % colors.length], 0.5 + 0.18 * Math.sin(time * 0.001 + row + col));
            context.fillRect(left + 4 + col * 9, top + 8 + row * 15, 3.5, 5);
          }
        }
      }
      context.fillStyle = withAlpha("#090d17", 0.98);
      left += buildingW + 2;
      index += 1;
    }
    context.restore();
  }

  function drawFireworksScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var backdrop = drawSkyBackdrop(context, state, now, { horizon: 0.74, reflectionColor: theme.accent2 });
    var horizon = backdrop.horizon;
    maybeAutoFireworks(state, delta, 0.92, 0.1, 0.36);
    drawSkyline(context, horizon + 3, w, height * 0.15, [theme.accent, theme.accent2, "#ffe9a8"], now);
    context.strokeStyle = withAlpha("#151c2c", 0.95);
    context.lineWidth = Math.max(4, height * 0.008);
    context.beginPath();
    context.moveTo(0, horizon + 4);
    context.quadraticCurveTo(w * 0.5, horizon - height * 0.065, w, horizon + 4);
    context.stroke();
    for (var post = 0; post <= 14; post += 1) {
      var t = post / 14;
      var px = w * t;
      var py = horizon + 4 - Math.sin(t * Math.PI) * height * 0.055;
      drawGlow(context, px, py - 10, 8, theme.accent2, 0.25);
      context.fillStyle = withAlpha("#fff0bf", 0.64);
      context.beginPath();
      context.arc(px, py - 10, 1.5, 0, Math.PI * 2);
      context.fill();
    }
    for (var burst = 0; burst < state.bursts.length; burst += 1) {
      var active = state.bursts[burst];
      var fade = clamp(1 - active.age / active.life, 0, 1);
      drawGlow(context, active.x, horizon + (horizon - active.y) * 0.26 + 45, active.radius * 1.2, active.color, fade * 0.16);
    }
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function drawBlossomBranch(context, startX, startY, reachX, reachY, time, color, petalColor, density) {
    context.save();
    context.strokeStyle = "#31211e";
    context.lineCap = "round";
    context.lineWidth = Math.max(5, reachY * 0.11);
    context.beginPath();
    context.moveTo(startX, startY);
    context.bezierCurveTo(startX + reachX * 0.34, startY - reachY * 0.32, startX + reachX * 0.7, startY - reachY * 0.08, startX + reachX, startY - reachY * 0.55);
    context.stroke();
    var count = density || 9;
    for (var index = 0; index < count; index += 1) {
      var t = (index + 0.5) / count;
      var bx = startX + reachX * t;
      var by = startY - Math.sin(t * Math.PI * 0.85) * reachY * 0.44 - t * reachY * 0.16;
      var branchSide = index % 2 ? 1 : -1;
      context.strokeStyle = "#3a2822";
      context.lineWidth = Math.max(2, reachY * 0.035);
      context.beginPath();
      context.moveTo(bx, by);
      context.quadraticCurveTo(bx + reachX * 0.035, by - branchSide * reachY * 0.13, bx + reachX * 0.085, by - branchSide * reachY * 0.2);
      context.stroke();
      for (var blossom = 0; blossom < 3; blossom += 1) {
        var fx = bx + reachX * (0.022 + blossom * 0.022);
        var fy = by - branchSide * reachY * (0.11 + blossom * 0.05) + Math.sin(time * 1.6 + index + blossom) * 2;
        var r = reachY * (0.055 + (blossom % 2) * 0.014);
        drawGlow(context, fx, fy, r * 2.4, color, 0.17);
        for (var petal = 0; petal < 5; petal += 1) {
          var angle = petal * Math.PI * 2 / 5;
          drawPetal(context, fx + Math.cos(angle) * r * 0.46, fy + Math.sin(angle) * r * 0.46, r * 0.45, angle, petalColor || color, 0.88);
        }
        context.fillStyle = withAlpha("#ffe7a2", 0.9);
        context.beginPath();
        context.arc(fx, fy, r * 0.2, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.restore();
  }

  function drawLotusPond(context, state, now, w, height, horizon, theme) {
    var pond = context.createLinearGradient(0, horizon, 0, height);
    pond.addColorStop(0, withAlpha("#1d5359", 0.86));
    pond.addColorStop(1, "#09212d");
    context.fillStyle = pond;
    context.beginPath();
    context.moveTo(0, horizon + 8);
    context.bezierCurveTo(w * 0.25, horizon - 15, w * 0.55, horizon + 25, w, horizon + 2);
    context.lineTo(w, height);
    context.lineTo(0, height);
    context.closePath();
    context.fill();
    var pads = [
      [0.15, 0.78, 0.075], [0.27, 0.84, 0.09], [0.39, 0.76, 0.06], [0.54, 0.85, 0.1],
      [0.68, 0.79, 0.08], [0.82, 0.87, 0.07], [0.91, 0.76, 0.06]
    ];
    pads.forEach(function (pad, index) {
      var px = w * pad[0] + Math.sin(now * 0.0005 + index) * 5;
      var py = height * pad[1] + Math.sin(now * 0.001 + index * 1.3) * 3;
      var r = Math.min(w, height) * pad[2];
      context.fillStyle = withAlpha(index % 2 ? "#2e876a" : "#3c9872", 0.72);
      context.beginPath();
      context.ellipse(px, py, r, r * 0.36, -0.1 + index * 0.04, 0.18, Math.PI * 2 - 0.18);
      context.lineTo(px, py);
      context.closePath();
      context.fill();
      context.strokeStyle = withAlpha("#a4d5a5", 0.22);
      context.lineWidth = 1;
      for (var vein = 0; vein < 5; vein += 1) {
        var angle = (vein / 4) * 1.3 + 0.2;
        context.beginPath();
        context.moveTo(px, py);
        context.lineTo(px + Math.cos(angle) * r * 0.88, py + Math.sin(angle) * r * 0.31);
        context.stroke();
      }
      if (index % 3 === 0) {
        drawGlow(context, px + r * 0.1, py - r * 0.5, r * 1.25, "#ffb4c5", 0.16);
        for (var petal = 0; petal < 8; petal += 1) {
          var anglePetal = (Math.PI * 2 * petal) / 8;
          context.save();
          context.translate(px + r * 0.1, py - r * 0.52);
          context.rotate(anglePetal);
          drawPetal(context, 0, -r * 0.32, r * 0.34, 0, petal % 2 ? "#ffb2c6" : "#ff89a8", 0.92);
          context.restore();
        }
        context.fillStyle = "#ffe38a";
        context.beginPath();
        context.arc(px + r * 0.1, py - r * 0.52, r * 0.16, 0, Math.PI * 2);
        context.fill();
      }
    });
  }

  function drawWheatField(context, w, height, horizon, time, theme) {
    context.save();
    for (var field = 0; field < 7; field += 1) {
      var baseX = w * (0.02 + field * 0.17);
      var baseY = horizon + 22 + (field % 2) * 16;
      for (var stalk = 0; stalk < 12; stalk += 1) {
        var x = baseX + stalk * w * 0.012;
        var h = height * (0.08 + (stalk % 3) * 0.018);
        var sway = Math.sin(time * 1.6 + stalk * 0.5 + field) * h * 0.08;
        context.strokeStyle = withAlpha("#c9a95b", 0.72);
        context.lineWidth = 1.4;
        context.beginPath();
        context.moveTo(x, baseY);
        context.quadraticCurveTo(x + sway * 0.3, baseY - h * 0.55, x + sway, baseY - h);
        context.stroke();
        context.fillStyle = withAlpha("#f3d07a", 0.78);
        for (var grain = 0; grain < 4; grain += 1) {
          context.beginPath();
          context.ellipse(x + sway + Math.sin(grain * 2.3) * 3, baseY - h + grain * 5, 2.2, 4.3, 0.25, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
    context.restore();
  }

  function drawSeasonGrove(context, tone, w, height, horizon, theme, now) {
    var green = tone === "autumn" ? "#9d5b37" : tone === "winter" ? "#69818d" : "#477e69";
    var warm = theme.accent;
    var trees = [
      [0.08, 0.83, 0.16], [0.17, 0.77, 0.12], [0.86, 0.82, 0.17], [0.95, 0.75, 0.11]
    ];
    trees.forEach(function (tree, index) {
      var tx = w * tree[0];
      var baseY = height * tree[1];
      var size = Math.min(w, height) * tree[2];
      context.strokeStyle = withAlpha("#35251f", 0.88);
      context.lineCap = "round";
      context.lineWidth = Math.max(4, size * 0.08);
      context.beginPath();
      context.moveTo(tx, baseY);
      context.quadraticCurveTo(tx - size * 0.08, baseY - size * 0.55, tx + size * 0.03, baseY - size * 1.05);
      context.stroke();
      for (var cluster = 0; cluster < 9; cluster += 1) {
        var angle = cluster * 2.4;
        var radius = size * (0.18 + (cluster % 4) * 0.07);
        var cx = tx + Math.cos(angle) * size * 0.47;
        var cy = baseY - size * (0.95 + (cluster % 4) * 0.13) + Math.sin(angle) * size * 0.18;
        drawGlow(context, cx, cy, radius * 1.45, cluster % 3 === 0 ? warm : green, 0.12 + 0.03 * Math.sin(now * 0.001 + cluster + index));
        context.fillStyle = withAlpha(cluster % 3 === 0 ? warm : green, 0.56);
        context.beginPath();
        context.arc(cx, cy, radius * 0.68, 0, Math.PI * 2);
        context.fill();
      }
    });
  }

  function drawSeasonScene(context, state, now, delta) {
    var w = state.width;
    var height = state.height;
    var theme = state.theme;
    var config = state.config;
    var tone = config.tone || "plain";
    var motif = config.motif || "";
    var minDim = Math.min(w, height);
    var backdrop = drawSkyBackdrop(context, state, now, { horizon: 0.7, allowDay: true, reflectionColor: theme.accent });
    var horizon = backdrop.horizon;
    var day = backdrop.day;
    var ground = context.createLinearGradient(0, horizon, 0, height);
    if (tone === "winter") {
      ground.addColorStop(0, day ? "#e5edf0" : "#b7cad6");
      ground.addColorStop(1, "#657e91");
    } else if (tone === "autumn") {
      ground.addColorStop(0, day ? "#d5a063" : "#7d4c34");
      ground.addColorStop(1, "#3b2827");
    } else if (tone === "summer") {
      ground.addColorStop(0, day ? "#8dbb7e" : "#235d62");
      ground.addColorStop(1, "#143e4d");
    } else if (tone === "spring") {
      ground.addColorStop(0, day ? "#a8ca88" : "#3f7563");
      ground.addColorStop(1, "#244844");
    } else {
      ground.addColorStop(0, withAlpha(theme.far, 0.92));
      ground.addColorStop(1, theme.ground || "#16252e");
    }
    context.fillStyle = ground;
    context.beginPath();
    context.moveTo(0, horizon + 6);
    context.bezierCurveTo(w * 0.25, horizon - 16, w * 0.48, horizon + 27, w * 0.72, horizon + 3);
    context.bezierCurveTo(w * 0.86, horizon - 13, w * 0.95, horizon + 16, w, horizon + 5);
    context.lineTo(w, height);
    context.lineTo(0, height);
    context.closePath();
    context.fill();

    if (tone === "spring" || /blossom|carnation|tree|sprout|rain|willow|grain/.test(motif)) {
      drawSeasonGrove(context, "spring", w, height, horizon, theme, now);
      drawBlossomBranch(context, -w * 0.02, height * 0.13, w * 0.56, height * 0.26, now * 0.001, theme.accent, "#ffd1de", 11);
      context.fillStyle = withAlpha("#ffe3a6", day ? 0.18 : 0.3);
      context.beginPath();
      context.ellipse(w * 0.5, horizon + 62, w * 0.28, height * 0.065, 0, 0, Math.PI * 2);
      context.fill();
      for (var swallow = 0; swallow < 3; swallow += 1) {
        var sx = w * (0.52 + swallow * 0.09) + Math.sin(now * 0.0004 + swallow) * 34;
        var sy = height * (0.23 + swallow * 0.05) + Math.sin(now * 0.001 + swallow) * 12;
        context.strokeStyle = withAlpha("#26313a", 0.72);
        context.lineWidth = 1.6;
        context.beginPath();
        context.moveTo(sx - 11, sy - 4);
        context.quadraticCurveTo(sx - 4, sy + 3, sx, sy);
        context.quadraticCurveTo(sx + 4, sy + 3, sx + 11, sy - 4);
        context.stroke();
      }
    } else if (tone === "summer" || /lotus|wheat|rice|sun|watermelon|firefly|ice/.test(motif)) {
      drawWheatField(context, w, height, horizon, now * 0.001, theme);
      drawLotusPond(context, state, now, w, height, horizon + 4, theme);
      for (var firefly = 0; firefly < 12; firefly += 1) {
        var fx = w * (0.1 + firefly * 0.072) + Math.sin(now * 0.0007 + firefly) * 28;
        var fy = height * (0.58 + (firefly % 4) * 0.07) + Math.cos(now * 0.001 + firefly * 1.4) * 16;
        drawGlow(context, fx, fy, 10 + 4 * Math.sin(now * 0.002 + firefly), "#ffe083", 0.3);
      }
    } else if (tone === "autumn" || /leaf|maple|chrysanthemum|persimmon|dew|cloud/.test(motif)) {
      drawSeasonGrove(context, "autumn", w, height, horizon, theme, now);
      drawBlossomBranch(context, w * 1.02, height * 0.12, -w * 0.5, height * 0.24, now * 0.0007, "#d87c3d", "#f2a65a", 10);
      drawBlossomBranch(context, -w * 0.02, height * 0.21, w * 0.31, height * 0.18, now * 0.0005, "#c96a37", "#f4b05b", 6);
      for (var maple = 0; maple < 14; maple += 1) {
        var lx = w * (0.06 + maple * 0.067) + Math.sin(now * 0.0006 + maple) * 24;
        var ly = height * (0.76 + (maple % 3) * 0.065);
        drawLeaf(context, lx, ly, 9 + maple % 4, 5, maple * 1.1, maple % 2 ? "#e98d48" : "#c95632", 0.68, "#ffe0a6");
      }
    } else if (tone === "winter" || /snow|ice|plum/.test(motif)) {
      for (var snowHill = 0; snowHill < 3; snowHill += 1) {
        context.fillStyle = withAlpha(snowHill % 2 ? "#e8f1f5" : "#c4d7e2", 0.5 - snowHill * 0.1);
        context.beginPath();
        context.moveTo(0, horizon + 30 + snowHill * 22);
        context.quadraticCurveTo(w * (0.24 + snowHill * 0.18), horizon - 15, w * 0.52, horizon + 38);
        context.quadraticCurveTo(w * 0.78, horizon + 8, w, horizon + 22 + snowHill * 18);
        context.lineTo(w, height);
        context.lineTo(0, height);
        context.closePath();
        context.fill();
      }
      drawBlossomBranch(context, -w * 0.03, height * 0.15, w * 0.58, height * 0.25, now * 0.0005, "#e45357", "#ffb0b2", 10);
      drawPine(context, w * 0.88, horizon + 36, minDim * 0.065, theme, 0.92);
      context.fillStyle = withAlpha("#fff4d9", 0.68);
      roundRectPath(context, w * 0.69, height * 0.69, w * 0.075, height * 0.12, 6);
      context.fill();
      drawGlow(context, w * 0.728, height * 0.74, minDim * 0.12, "#ffd37e", 0.24);
    } else {
      drawSeasonGrove(context, "spring", w, height, horizon, theme, now);
      drawBlossomBranch(context, -w * 0.02, height * 0.14, w * 0.48, height * 0.23, now * 0.0008, theme.accent, lighten(theme.accent, 0.26), 9);
    }

    if (motif === "cloud" || /cloud/.test(motif)) {
      drawCloudBand(context, w * 0.68, height * 0.23, w * 0.25, height * 0.05, 0.38, now + 1.5);
    }
    if (motif === "thunder") {
      var flash = (now * 0.00011) % 1;
      if (flash < 0.055) {
        context.save();
        context.globalAlpha = (1 - flash / 0.055) * 0.65;
        context.strokeStyle = "#fff6cc";
        context.lineWidth = 2.2;
        context.beginPath();
        context.moveTo(w * 0.7, height * 0.05);
        context.lineTo(w * 0.66, height * 0.21);
        context.lineTo(w * 0.71, height * 0.19);
        context.lineTo(w * 0.67, height * 0.34);
        context.stroke();
        context.restore();
      }
    }
    if (tone === "candy" || /balloon|confetti/.test(motif)) {
      for (var balloon = 0; balloon < 5; balloon += 1) {
        var bx = w * (0.14 + balloon * 0.18) + Math.sin(now * 0.0006 + balloon) * 18;
        var by = height * (0.43 + (balloon % 2) * 0.07) + Math.sin(now * 0.001 + balloon * 1.4) * 10;
        drawItem(context, "balloon", bx, by, minDim * 0.034, theme, now);
      }
    }
    var emblem = config.game && config.game.item ? config.game.item : motif;
    for (var accentIndex = 0; accentIndex < 3; accentIndex += 1) {
      var ax = w * [0.16, 0.83, 0.78][accentIndex] + Math.sin(now * 0.0006 + accentIndex) * 14;
      var ay = height * [0.64, 0.62, 0.42][accentIndex] + Math.cos(now * 0.0009 + accentIndex) * 10;
      drawGlow(context, ax, ay, minDim * 0.065, theme.accent2, 0.14);
      drawItem(context, emblem, ax, ay, minDim * 0.031, theme, now);
    }
    drawMotes(context, state, now, delta);
    drawBursts(context, state, delta);
  }

  function renderScene(context, state, now, delta) {
    var type = state.sceneType;
    if (type === "tree") return drawTreeScene(context, state, now, delta);
    if (type === "winter") return drawWinterScene(context, state, now, delta);
    if (type === "spring") return drawSpringScene(context, state, now, delta);
    if (type === "lantern") return drawLanternScene(context, state, now, delta);
    if (type === "moon") return drawMoonScene(context, state, now, delta);
    if (type === "boat") return drawBoatScene(context, state, now, delta);
    if (type === "qixi") return drawQixiScene(context, state, now, delta);
    if (type === "halloween") return drawHalloweenScene(context, state, now, delta);
    if (type === "fireworks") return drawFireworksScene(context, state, now, delta);
    return drawSeasonScene(context, state, now, delta);
  }

  function creativePrimaryButton(sceneType, config) {
    if (sceneType === "tree") {
      return '<button type="button" class="hx-primary-btn hx-ignite-btn" data-star data-ignite><span class="hx-primary-glyph">✦</span><span><small>轻触点亮</small><strong>点亮你的星愿树</strong></span></button>';
    }
    if (sceneType === "winter") {
      return '<button type="button" class="hx-primary-btn hx-ignite-btn" data-lamp data-ignite><span class="hx-primary-glyph">✦</span><span><small>轻触窗灯</small><strong>点亮冬至团圆夜</strong></span></button>';
    }
    if (sceneType === "lantern") {
      return '<button type="button" class="hx-primary-btn hx-ignite-btn" data-ignite><span class="hx-primary-glyph">✦</span><span><small>轻触河面</small><strong>点亮满河花灯</strong></span></button>';
    }
    if (sceneType === "halloween") {
      return '<button type="button" class="hx-primary-btn hx-ignite-btn" data-ignite><span class="hx-primary-glyph">✦</span><span><small>轻触夜色</small><strong>点亮南瓜奇妙夜</strong></span></button>';
    }
    if (sceneType === "fireworks") {
      return '<button type="button" class="hx-primary-btn hx-ignite-btn" data-launch><span class="hx-primary-glyph">✦</span><span><small>轻触夜空</small><strong>放一束专属烟花</strong></span></button>';
    }
    if (sceneType === "season") {
      return '<button type="button" class="hx-primary-btn hx-ignite-btn" data-burst data-toggle-glow><span class="hx-primary-glyph">✦</span><span><small>轻触画境</small><strong>撒下一把' + escapeHtml(config.name) + '元素</strong></span></button>';
    }
    return '<button type="button" class="hx-primary-btn hx-ignite-btn" data-burst><span class="hx-primary-glyph">✦</span><span><small>轻触画面</small><strong>点亮这一幕</strong></span></button>';
  }

  function buildCreativeMarkup(config, state, sceneType, isStandalone) {
    var themes = state.themes;
    var legacyClass = sceneType === "tree" ? "festival-creative--tree" :
      sceneType === "winter" ? "festival-creative--winter" :
      sceneType === "lantern" ? "festival-creative--lantern" :
      sceneType === "fireworks" ? "festival-creative--fireworks" : "festival-creative--season";
    var sceneLabel = sceneType === "tree" ? "星愿圣诞树" :
      sceneType === "winter" ? "冬至团圆夜" :
      sceneType === "spring" ? "新春喜乐会" :
      sceneType === "lantern" ? "上元花灯河" :
      sceneType === "moon" ? "桂影中秋夜" :
      sceneType === "boat" ? "端午龙舟渡" :
      sceneType === "qixi" ? "星河鹊桥会" :
      sceneType === "halloween" ? "南瓜奇妙夜" :
      sceneType === "fireworks" ? "盛世烟花夜" : config.creative.title;
    var primary = creativePrimaryButton(sceneType, config);
    var extraTools = [];
    if (sceneType === "tree") {
      extraTools.push('<button type="button" class="hx-tool-btn" data-toggle-snow aria-pressed="true" title="暂停或继续飘雪">' + icon("snow") + "<span>飘雪</span></button>");
      extraTools.push('<button type="button" class="hx-tool-btn" data-burst title="放一束烟花">' + icon("sparkle") + "<span>烟花</span></button>");
    } else if (sceneType === "season") {
      extraTools.push('<button type="button" class="hx-tool-btn" data-toggle-time title="切换日间与夜晚">' + icon("eye") + "<span>日夜</span></button>");
    } else if (sceneType === "fireworks") {
      extraTools.push('<button type="button" class="hx-tool-btn" data-launch title="再放一束烟花">' + icon("sparkle") + "<span>烟花</span></button>");
    } else if (sceneType === "lantern") {
      extraTools.push('<button type="button" class="hx-tool-btn" data-light-all title="点亮全部花灯">' + icon("lamp") + "<span>点亮全部</span></button>");
      extraTools.push('<button type="button" class="hx-tool-btn" data-burst title="让夜空绽放">' + icon("sparkle") + "<span>烟花</span></button>");
    } else if (sceneType === "winter") {
      extraTools.push('<button type="button" class="hx-tool-btn" data-burst title="让夜空绽放">' + icon("sparkle") + "<span>烟花</span></button>");
    }
    var wishBar = "";
    if (sceneType === "tree") {
      wishBar = [
        '<div class="hx-wishbar" data-wishbar>',
        '<label class="hx-wish-field"><span>' + icon("heart") + '</span><input type="text" maxlength="36" placeholder="挂一个心愿到树上" data-tree-wish aria-label="输入心愿"></label>',
        '<button type="button" class="hx-wish-submit" data-add-wish>挂上去</button>',
        '<div class="hx-wish-tags" data-wish-tags></div>',
        "</div>"
      ].join("");
    } else if (sceneType === "winter") {
      wishBar = [
        '<div class="hx-wishbar hx-wishbar--winter">',
        '<span class="hx-dumpling-count">桌上已有 <b data-dumplings>' + state.dumplings + '</b> 只热饺子</span>',
        '<button type="button" class="hx-wish-submit" data-add-dumpling>再添一只</button>',
        "</div>"
      ].join("");
    } else if (sceneType === "lantern") {
      wishBar = [
        '<div class="hx-wishbar hx-wishbar--lantern" aria-label="点亮河面花灯">',
        '<span>轻点花灯</span>',
        Array.from({ length: 6 }, function (_, index) {
          return '<button type="button" class="hx-lantern-key" data-lantern="' + index + '" aria-label="点亮第 ' + (index + 1) + ' 盏花灯" aria-pressed="false"><i></i></button>';
        }).join(""),
        "</div>"
      ].join("");
    }
    var toolbar = [
      '<div class="hx-toolbar" role="toolbar" aria-label="场景操作">',
      '<button type="button" class="hx-tool-btn hx-tool-theme" data-theme-cycle title="切换场景主题">' + icon("palette") + '<span>主题 · <b data-theme-name>' + escapeHtml(state.theme.name) + "</b></span></button>",
      extraTools.join(""),
      '<button type="button" class="hx-tool-btn" data-star-burst title="触发星爆">' + icon("sparkle") + "<span>星爆</span></button>",
      '<button type="button" class="hx-tool-btn" data-pause title="暂停或继续">' + icon("pause") + "<span>暂停</span></button>",
      '<button type="button" class="hx-tool-btn" data-sound aria-pressed="false" title="切换声音">' + icon("mute") + "<span>声音</span></button>",
      '<button type="button" class="hx-tool-btn" data-replay title="重播场景">' + icon("play") + "<span>重播</span></button>",
      '<button type="button" class="hx-tool-btn" data-customize title="定制心愿">' + icon("wand") + "<span>定制</span></button>",
      '<button type="button" class="hx-tool-btn" data-share title="复制分享链接">' + icon("link") + "<span>分享</span></button>",
      isStandalone ? "" : '<button type="button" class="hx-tool-btn" data-open-standalone title="在独立页面打开">' + icon("expand") + "<span>独立页</span></button>",
      '<button type="button" class="hx-tool-btn" data-copy-wish title="复制此刻祝福">' + icon("copy") + "<span>复制祝福</span></button>",
      "</div>"
    ].join("");
    return [
      '<div class="festival-creative ' + legacyClass + ' hx-creative" data-hx-creative data-scene="' + sceneType + '" data-theme="' + escapeHtml(state.theme.id) + '">',
      '<canvas class="hx-scene-canvas fc-canvas" aria-label="' + escapeHtml(config.creative.title) + '"></canvas>',
      '<div class="hx-scene-vignette" aria-hidden="true"></div>',
      '<div class="fc-snow hx-snow-compat" aria-hidden="true"></div>',
      '<div class="hx-topbar">',
      '<div class="hx-brand"><i class="hx-live-dot"></i><div><small>' + escapeHtml(config.en || (config.type === "solar-term" ? "二十四节气" : "限定节日")) + '</small><strong>' + escapeHtml(config.name) + " · " + escapeHtml(sceneLabel) + "</strong></div></div>",
      '<div class="hx-theme-dots" role="group" aria-label="场景主题">',
      themes.map(function (theme, index) {
        return '<button type="button" class="hx-theme-dot" data-theme-pick="' + index + '" aria-label="切换为' + escapeHtml(theme.name) + '" title="' + escapeHtml(theme.name) + '" style="--dot:' + escapeHtml(theme.accent2) + '"></button>';
      }).join(""),
      "</div>",
      '<button type="button" class="hx-hud-toggle" data-hud-toggle aria-label="隐藏或显示界面" title="纯净模式（H）">' + icon("eye") + "</button>",
      "</div>",
      '<div class="hx-hero" data-hero>',
      '<p class="hx-eyebrow">' + escapeHtml(config.name) + " · " + escapeHtml(config.creative.title) + "</p>",
      "<h2>" + escapeHtml(config.creative.title) + "</h2>",
      "<p>" + escapeHtml(config.creative.desc) + "</p>",
      '<div class="hx-hero-actions">' + primary + "</div>",
      '<span class="hx-gesture-hint">' + icon("eye") + "拖拽旋转 · 点击放烟花 · 空格暂停</span>",
      "</div>",
      '<div class="hx-wish-display" data-wish-display hidden></div>',
      wishBar,
      '<div class="hx-bottom">',
      '<div class="hx-shortcuts"><span><kbd>SPACE</kbd> 暂停</span><span><kbd>R</kbd> 重播</span><span><kbd>H</kbd> 纯净模式</span><span><kbd>M</kbd> 星爆</span></div>',
      toolbar,
      "</div>",
      '<div class="hx-customize-panel" data-customize-panel hidden>',
      '<button type="button" class="hx-panel-close" data-close-customize aria-label="关闭定制">' + icon("close") + "</button>",
      '<small>写下此刻的心愿或祝福</small>',
      '<h3>定制这一帧</h3>',
      '<textarea maxlength="42" rows="3" placeholder="例如：愿今年所有期待，都有温柔回响" data-customize-input></textarea>',
      '<div class="hx-panel-actions"><button type="button" class="hx-ghost-btn" data-close-customize>取消</button><button type="button" class="hx-primary-btn hx-primary-btn--small" data-apply-wish>写进此刻</button></div>',
      "</div>",
      '<div class="hx-toast" role="status" aria-live="polite"></div>',
      "</div>"
    ].join("");
  }

  function buildCreativeShareUrl(state, kind, standalone) {
    var fileName = kind === "game" ? "play.html" : kind === "wish" ? "wish.html" : "creative.html";
    var url;
    if (standalone) {
      url = new URL(location.href);
    } else {
      url = new URL(scriptBase + "festival/" + fileName, location.href);
      var current = new URLSearchParams(location.search || "");
      ["date", "festival"].forEach(function (name) {
        if (current.get(name)) url.searchParams.set(name, current.get(name));
      });
    }
    url.searchParams.set("festival", state.config.id);
    url.searchParams.set("theme", state.theme.id);
    if (state.wish) url.searchParams.set("wish", state.wish);
    else url.searchParams.delete("wish");
    url.hash = "";
    return url.toString();
  }

  function mountCreative(container, config, palette) {
    var sceneType = resolveSceneType(config);
    var params = new URLSearchParams(location.search || "");
    var standalone = document.body.getAttribute("data-festival-page") === "creative";
    var themes = sceneThemes(sceneType, palette);
    var themeIndex = 0;
    var requestedTheme = (params.get("theme") || "").trim();
    if (requestedTheme) {
      themes.some(function (theme, index) {
        if (theme.id === requestedTheme || theme.name === requestedTheme) {
          themeIndex = index;
          return true;
        }
        return false;
      });
    } else {
      try {
        var savedTheme = localStorage.getItem("hua-festival-theme-" + sceneType);
        if (savedTheme) {
          themes.some(function (theme, index) {
            if (theme.id === savedTheme) {
              themeIndex = index;
              return true;
            }
            return false;
          });
        }
      } catch (error) {}
    }
    var state = createSceneState(sceneType, config, palette, themeIndex);
    var requestedWish = (params.get("wish") || "").trim().slice(0, 42);
    if (requestedWish) {
      state.wish = requestedWish;
      if (state.wishes.indexOf(requestedWish) === -1) state.wishes.unshift(requestedWish);
    }
    if (standalone) document.body.classList.add("hx-standalone-creative");
    container.innerHTML = buildCreativeMarkup(config, state, sceneType, standalone);
    var root = container.querySelector("[data-hx-creative]");
    var canvas = container.querySelector(".hx-scene-canvas");
    var hero = root.querySelector("[data-hero]");
    var themeName = root.querySelector("[data-theme-name]");
    var themeDots = Array.prototype.slice.call(root.querySelectorAll("[data-theme-pick]"));
    var wishTags = root.querySelector("[data-wish-tags]");
    var treeWish = root.querySelector("[data-tree-wish]");
    var wishDisplay = root.querySelector("[data-wish-display]");
    var dumplingsEl = root.querySelector("[data-dumplings]");
    var customizePanel = root.querySelector("[data-customize-panel]");
    var customizeInput = root.querySelector("[data-customize-input]");
    var pauseBtn = root.querySelector("[data-pause]");
    var soundBtn = root.querySelector("[data-sound]");
    var snowBtn = root.querySelector("[data-toggle-snow]");
    var timeBtn = root.querySelector("[data-toggle-time]");
    var lanternButtons = Array.prototype.slice.call(root.querySelectorAll("[data-lantern]"));
    var snowCompat = root.querySelector(".hx-snow-compat");
    var setup = setupCanvas(canvas, 1000, 650);
    var context = setup.metrics.context;
    var audio = createToneEngine();
    var width = setup.metrics.width;
    var height = setup.metrics.height;
    var destroyed = false;
    var raf = 0;
    var lastFrame = performance.now();
    var lastDraw = 0;
    var resizeObserver = null;

    function syncUrl() {
      if (!standalone) return;
      try {
        var nextUrl = buildCreativeShareUrl(state, "creative", true);
        history.replaceState(null, "", nextUrl);
      } catch (error) {}
    }

    function applyTheme(index, announce) {
      state.themeIndex = (index + themes.length) % themes.length;
      state.theme = themes[state.themeIndex];
      root.setAttribute("data-theme", state.theme.id);
      root.style.setProperty("--hx-accent", state.theme.accent);
      root.style.setProperty("--hx-accent-2", state.theme.accent2);
      root.style.setProperty("--hx-highlight", state.theme.highlight);
      themeName.textContent = state.theme.name;
      themeDots.forEach(function (dot, dotIndex) {
        var active = dotIndex === state.themeIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", String(active));
      });
      try { localStorage.setItem("hua-festival-theme-" + sceneType, state.theme.id); } catch (error) {}
      activeShare = { configId: config.id, themeId: state.theme.id, wish: state.wish };
      if (state.width > 0) {
        state.rings.push({
          x: width * 0.5, y: height * 0.42, age: 0, life: 0.7,
          radius: Math.min(width, height) * 0.31, color: state.theme.accent2
        });
      }
      syncUrl();
      if (announce) showLocalToast(root, "已切换为「" + state.theme.name + "」");
    }

    function renderWishTags() {
      if (!wishTags) return;
      wishTags.innerHTML = "";
      state.wishes.slice(0, 8).forEach(function (text, index) {
        var tag = document.createElement("span");
        tag.textContent = text;
        tag.style.setProperty("--i", index);
        wishTags.appendChild(tag);
      });
    }

    function syncSceneUI() {
      var lit = sceneType === "tree" ? state.ignited :
        sceneType === "winter" ? state.lampOn :
        sceneType === "halloween" ? state.litPumpkins !== false : state.ignited;
      root.classList.toggle("is-lit", !!lit);
      root.classList.toggle("is-interacted", !!state.interacted);
      root.classList.toggle("is-paused", !!state.paused);
      root.classList.toggle("is-pure", !!state.pure);
      root.classList.toggle("is-day", !!state.dayMode);
      if (pauseBtn) {
        pauseBtn.innerHTML = icon(state.paused ? "play" : "pause") + "<span>" + (state.paused ? "继续" : "暂停") + "</span>";
        pauseBtn.setAttribute("aria-pressed", String(state.paused));
      }
      if (soundBtn) {
        soundBtn.innerHTML = icon(state.soundOn ? "volume" : "mute") + "<span>" + (state.soundOn ? "声音开" : "声音") + "</span>";
        soundBtn.setAttribute("aria-pressed", String(state.soundOn));
        soundBtn.classList.toggle("is-active", state.soundOn);
      }
      if (snowBtn) {
        snowBtn.innerHTML = icon("snow") + "<span>" + (state.snowOn ? "飘雪" : "雪停") + "</span>";
        snowBtn.setAttribute("aria-pressed", String(state.snowOn));
        snowBtn.classList.toggle("is-active", state.snowOn);
      }
      if (snowCompat) snowCompat.classList.toggle("is-paused", !state.snowOn);
      if (timeBtn) {
        timeBtn.innerHTML = icon("eye") + "<span>" + (state.dayMode ? "回夜" : "日夜") + "</span>";
        timeBtn.setAttribute("aria-pressed", String(state.dayMode));
        timeBtn.classList.toggle("is-active", state.dayMode);
      }
      lanternButtons.forEach(function (button, index) {
        var active = !!state.lanterns[index];
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      if (dumplingsEl) dumplingsEl.textContent = state.dumplings;
      if (wishDisplay) {
        wishDisplay.hidden = !state.wish;
        wishDisplay.textContent = state.wish ? "此刻心愿 · " + state.wish : "";
      }
    }

    function igniteScene() {
      if (sceneType === "tree") {
        state.ignited = !state.ignited;
        state.ignitionTarget = state.ignited ? 1 : 0;
        if (state.ignited) {
          state.interacted = true;
          addBurst(state, width * 0.5, height * 0.34, {
            count: 46, speed: Math.min(width, height) * 0.24, gravity: -8, life: 1.8,
            colors: [state.theme.accent, state.theme.accent2, state.theme.highlight]
          });
          state.rings.push({ x: width * 0.5, y: height * 0.4, age: 0, life: 1.05, radius: Math.min(width, height) * 0.37, color: state.theme.accent2 });
          audio.fanfare();
          showLocalToast(root, "星愿树亮起来了，把心愿也挂上去吧");
        } else {
          showLocalToast(root, "星愿树暂时暗下，再轻触一次即可点亮");
        }
      } else if (sceneType === "winter") {
        state.lampOn = !state.lampOn;
        state.interacted = true;
        if (state.lampOn) {
          addBurst(state, width * 0.26, height * 0.38, { count: 34, speed: 118, gravity: -10, life: 1.5 });
          audio.chime(1);
          showLocalToast(root, "窗灯亮起来了，屋里更暖了");
        } else {
          showLocalToast(root, "窗灯暂时暗下，冬夜仍在继续");
        }
      } else if (sceneType === "halloween") {
        state.litPumpkins = state.litPumpkins === false;
        state.interacted = true;
        if (state.litPumpkins) {
          addBurst(state, width * 0.5, height * 0.68, { count: 38, speed: 130, gravity: -16, life: 1.5 });
          audio.sparkle();
          showLocalToast(root, "南瓜灯一盏盏亮起来了");
        } else {
          showLocalToast(root, "夜色暗下，蝙蝠飞得更欢了");
        }
      } else if (sceneType === "lantern") {
        state.interacted = true;
        state.lanterns = state.lanterns.map(function (_, index) { return index < 3; });
        state.rings.push({ x: width * 0.5, y: height * 0.78, age: 0, life: 1.2, radius: width * 0.29, color: state.theme.accent2 });
        audio.fanfare();
        showLocalToast(root, "河面亮起三盏花灯，也可以逐盏点亮");
      } else {
        state.ignited = true;
        state.interacted = true;
        addBurst(state, width * 0.5, height * 0.43, { count: 54, speed: Math.min(width, height) * 0.28, life: 1.8, doubleRing: true });
        audio.sparkle();
      }
      syncSceneUI();
    }

    function burstAt(x, y, forceStar) {
      state.interacted = true;
      if (forceStar) {
        starBurst(state);
        audio.fanfare();
        showLocalToast(root, "星爆点亮，整片夜空都在回应");
      } else {
        if (sceneType === "lantern") {
          state.releasedLanterns.push({
            x: x == null ? width * 0.5 : x,
            y: y == null ? height * 0.62 : y,
            age: 0, phase: Math.random() * Math.PI * 2,
            size: Math.min(width, height) * 0.035,
            speed: 12 + Math.random() * 12
          });
        }
        var burstKind = sceneType === "qixi" ? "heart" : sceneType === "moon" || sceneType === "boat" || sceneType === "season" ? "petal" : "spark";
        addBurst(state, x == null ? width * (0.28 + Math.random() * 0.44) : x, y == null ? height * (0.2 + Math.random() * 0.25) : y, {
          count: burstKind === "spark" ? 62 : 38,
          speed: Math.min(width, height) * (burstKind === "spark" ? 0.31 : 0.23),
          gravity: burstKind === "petal" ? 26 : burstKind === "heart" ? -8 : 34,
          kind: burstKind, life: 1.8, doubleRing: burstKind === "spark"
        });
        state.rings.push({
          x: x == null ? width * 0.5 : x, y: y == null ? height * 0.34 : y,
          age: 0, life: 0.82, radius: Math.min(width, height) * 0.17, color: state.theme.accent2
        });
        audio.sparkle();
      }
      syncSceneUI();
    }

    function addWish(value, fromPanel) {
      var text = String(value || "").trim().slice(0, 42);
      if (!text) {
        showLocalToast(root, "先写下一条心愿，再把它挂上去");
        if (fromPanel && customizeInput) customizeInput.focus();
        else if (treeWish) treeWish.focus();
        return false;
      }
      state.wish = text;
      if (state.wishes.indexOf(text) === -1) state.wishes.unshift(text);
      if (state.wishes.length > 8) state.wishes = state.wishes.slice(0, 8);
      state.interacted = true;
      if (sceneType === "tree" && !state.ignited) {
        state.ignited = true;
        state.ignitionTarget = 1;
      }
      renderWishTags();
      syncSceneUI();
      addBurst(state, width * 0.5, height * 0.54, {
        count: 32, speed: Math.min(width, height) * 0.16, gravity: -26, life: 2.2,
        colors: [state.theme.accent, state.theme.accent2, "#ffe6a7", "#ff9bb4"], kind: "spark"
      });
      state.rings.push({ x: width * 0.5, y: height * 0.46, age: 0, life: 0.95, radius: Math.min(width, height) * 0.25, color: state.theme.accent2 });
      audio.chime(state.wishes.length);
      activeShare = { configId: config.id, themeId: state.theme.id, wish: state.wish };
      syncUrl();
      showLocalToast(root, "心愿已挂上，愿它被星光听见");
      if (treeWish) treeWish.value = "";
      return true;
    }

    function togglePause(force) {
      state.paused = force == null ? !state.paused : !!force;
      syncSceneUI();
      if (state.paused) showLocalToast(root, "画面已暂停，按空格或“继续”恢复");
    }

    function toggleSound(force) {
      state.soundOn = force == null ? !state.soundOn : !!force;
      audio.setEnabled(state.soundOn);
      syncSceneUI();
      if (state.soundOn) showLocalToast(root, "声音已开启");
    }

    function togglePure(force) {
      state.pure = force == null ? !state.pure : !!force;
      syncSceneUI();
    }

    function replayScene() {
      state.bursts = [];
      state.rings = [];
      state.releasedLanterns = [];
      state.rotY = 0.24;
      state.tilt = 0;
      state.nextFirework = 0.7;
      state.paused = false;
      state.interacted = false;
      state.wish = "";
      state.lanterns = [false, false, false, false, false, false];
      state.dumplings = 6;
      state.lampOn = true;
      state.snowOn = true;
      state.dayMode = false;
      state.litPumpkins = true;
      if (sceneType === "tree") {
        state.ignited = false;
        state.ignition = 0;
        state.ignitionTarget = 0;
      } else {
        state.ignited = true;
        state.ignition = 1;
        state.ignitionTarget = 1;
      }
      syncSceneUI();
      activeShare = { configId: config.id, themeId: state.theme.id, wish: "" };
      syncUrl();
      showLocalToast(root, "场景已回到最初的一帧");
    }

    function openCustomize() {
      if (!customizePanel) return;
      customizePanel.hidden = !customizePanel.hidden;
      root.classList.toggle("is-customizing", !customizePanel.hidden);
      if (!customizePanel.hidden) {
        customizeInput.value = state.wish || "";
        setTimeout(function () { if (customizeInput) customizeInput.focus(); }, 30);
      }
    }

    function closeCustomize() {
      if (!customizePanel) return;
      customizePanel.hidden = true;
      root.classList.remove("is-customizing");
    }

    function lightLantern(index) {
      if (!(index >= 0 && index < state.lanterns.length)) return;
      state.interacted = true;
      state.lanterns[index] = !state.lanterns[index];
      var lx = width * (0.14 + index * 0.145);
      var ly = height * (0.815 + (index % 2) * 0.042);
      if (state.lanterns[index]) {
        state.rings.push({ x: lx, y: ly, age: 0, life: 1.05, radius: Math.min(width, height) * 0.13, color: state.theme.accent2 });
        audio.chime(index);
      }
      syncSceneUI();
    }

    function lightAllLanterns() {
      state.interacted = true;
      state.lanterns = state.lanterns.map(function () { return true; });
      for (var index = 0; index < state.lanterns.length; index += 1) {
        state.rings.push({
          x: width * (0.14 + index * 0.145),
          y: height * (0.815 + (index % 2) * 0.042),
          age: -index * 0.06, life: 1.15, radius: Math.min(width, height) * 0.11,
          color: state.theme.accent2
        });
      }
      audio.fanfare();
      syncSceneUI();
      showLocalToast(root, "满河花灯都亮起来了");
    }

    function addDumpling() {
      state.interacted = true;
      state.dumplings = Math.min(20, state.dumplings + 1);
      state.rings.push({ x: width * 0.6, y: height * 0.68, age: 0, life: 0.75, radius: Math.min(width, height) * 0.09, color: "#ffe0a0" });
      audio.chime(state.dumplings);
      syncSceneUI();
      showLocalToast(root, "热腾腾的饺子 +1");
    }

    function shareScene() {
      var url = buildCreativeShareUrl(state, "creative", standalone);
      activeShare = { configId: config.id, themeId: state.theme.id, wish: state.wish };
      copyText(url, "分享链接已复制，好友打开就是同一片主题与心愿", root);
    }

    function copySceneWish() {
      var lines = [config.name + " · " + config.creative.title, config.message];
      if (state.wish) lines.push("此刻心愿：" + state.wish);
      lines.push(buildCreativeShareUrl(state, "creative", standalone));
      copyText(lines.join("\n"), "祝福已复制，把这份好心情分享出去吧", root);
    }

    function openStandalone() {
      var url = buildCreativeShareUrl(state, "creative", standalone);
      window.open(url, "_blank", "noopener,noreferrer");
    }

    function handleAction(event) {
      var target = event.target.closest("button, a");
      if (!target || !root.contains(target)) return;
      if (target.matches("[data-ignite]")) { igniteScene(); return; }
      if (target.matches("[data-toggle-glow]")) { igniteScene(); return; }
      if (target.matches("[data-theme-cycle]")) { applyTheme(state.themeIndex + 1, true); return; }
      if (target.matches("[data-theme-pick]")) { applyTheme(Number(target.dataset.themePick), true); return; }
      if (target.matches("[data-toggle-snow]")) {
        state.snowOn = !state.snowOn;
        syncSceneUI();
        showLocalToast(root, state.snowOn ? "雪花继续飘落" : "雪花暂时停在半空");
        return;
      }
      if (target.matches("[data-toggle-time]")) {
        state.dayMode = !state.dayMode;
        syncSceneUI();
        addBurst(state, width * 0.5, height * 0.36, { count: 28, speed: 96, gravity: -12, life: 1.4 });
        return;
      }
      if (target.matches("[data-burst]")) { burstAt(); return; }
      if (target.matches("[data-launch]")) { burstAt(width * (0.26 + Math.random() * 0.48), height * (0.16 + Math.random() * 0.2)); return; }
      if (target.matches("[data-star-burst]")) { burstAt(null, null, true); return; }
      if (target.matches("[data-pause]")) { togglePause(); return; }
      if (target.matches("[data-sound]")) { toggleSound(); return; }
      if (target.matches("[data-replay]")) { replayScene(); return; }
      if (target.matches("[data-customize]")) { openCustomize(); return; }
      if (target.matches("[data-close-customize]")) { closeCustomize(); return; }
      if (target.matches("[data-apply-wish]")) {
        if (addWish(customizeInput ? customizeInput.value : "", true)) closeCustomize();
        return;
      }
      if (target.matches("[data-add-wish]")) { addWish(treeWish ? treeWish.value : "", false); return; }
      if (target.matches("[data-lantern]")) { lightLantern(Number(target.dataset.lantern)); return; }
      if (target.matches("[data-light-all]")) { lightAllLanterns(); return; }
      if (target.matches("[data-add-dumpling]")) { addDumpling(); return; }
      if (target.matches("[data-share]")) { shareScene(); return; }
      if (target.matches("[data-open-standalone]")) { openStandalone(); return; }
      if (target.matches("[data-copy-wish]")) { copySceneWish(); return; }
      if (target.matches("[data-hud-toggle]")) { togglePure(); }
    }

    function canvasPoint(event) {
      var rect = canvas.getBoundingClientRect();
      var x = clamp(event.clientX - rect.left, 0, rect.width);
      var y = clamp(event.clientY - rect.top, 0, rect.height);
      return {
        x: x * (width / Math.max(1, rect.width)),
        y: y * (height / Math.max(1, rect.height)),
        normalizedX: x / Math.max(1, rect.width),
        normalizedY: y / Math.max(1, rect.height)
      };
    }

    function pointerDown(event) {
      if (event.button != null && event.button !== 0) return;
      var point = canvasPoint(event);
      state.drag = {
        id: event.pointerId, startX: point.x, startY: point.y,
        lastX: point.x, lastY: point.y, moved: false, time: performance.now()
      };
      try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
      canvas.classList.add("is-dragging");
    }

    function pointerMove(event) {
      var point = canvasPoint(event);
      state.pointerX = point.normalizedX;
      state.pointerY = point.normalizedY;
      if (!state.drag || state.drag.id !== event.pointerId) return;
      var dx = point.x - state.drag.lastX;
      var dy = point.y - state.drag.lastY;
      if (Math.hypot(point.x - state.drag.startX, point.y - state.drag.startY) > 4) state.drag.moved = true;
      if (state.drag.moved) {
        state.rotY += dx * 0.0062;
        state.tilt = clamp(state.tilt + dy * 0.0016, -0.45, 0.45);
        state.interacted = true;
        syncSceneUI();
      }
      state.drag.lastX = point.x;
      state.drag.lastY = point.y;
    }

    function pointerUp(event) {
      if (!state.drag || state.drag.id !== event.pointerId) return;
      var drag = state.drag;
      state.drag = null;
      canvas.classList.remove("is-dragging");
      try { canvas.releasePointerCapture(event.pointerId); } catch (error) {}
      if (!drag.moved && performance.now() - drag.time < 700) {
        var point = canvasPoint(event);
        if (sceneType === "tree" && !state.ignited && state.ignition < 0.16) {
          igniteScene();
        } else {
          burstAt(point.x, point.y);
        }
      }
    }

    function pointerCancel() {
      state.drag = null;
      canvas.classList.remove("is-dragging");
    }

    function keydown(event) {
      var target = event.target;
      var editing = target && (/input|textarea|select/i.test(target.tagName || "") || target.isContentEditable);
      if (event.key === "Escape" && customizePanel && !customizePanel.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeCustomize();
        return;
      }
      if (editing) return;
      if (event.code === "Space") {
        event.preventDefault();
        togglePause();
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        replayScene();
      } else if (event.key === "h" || event.key === "H") {
        event.preventDefault();
        togglePure();
      } else if (event.key === "m" || event.key === "M") {
        event.preventDefault();
        burstAt(null, null, true);
      } else if (event.key === "s" || event.key === "S") {
        event.preventDefault();
        toggleSound();
      } else if (event.key === "t" || event.key === "T") {
        event.preventDefault();
        applyTheme(state.themeIndex + 1, true);
      }
    }

    function keypressWish(event) {
      if (event.key === "Enter" && treeWish) {
        event.preventDefault();
        addWish(treeWish.value, false);
      }
    }

    function resize() {
      setup.resize();
      width = setup.metrics.width;
      height = setup.metrics.height;
      state.width = width;
      state.height = height;
      state.dpr = setup.metrics.dpr;
    }

    function frame(now) {
      if (destroyed) return;
      if (!document.hidden && now - lastDraw >= 15) {
        var delta = Math.min(0.045, Math.max(0.001, (now - lastFrame) / 1000));
        lastFrame = now;
        lastDraw = now;
        if (!state.paused && !reduceMotion) {
          state.time += delta;
          if (sceneType === "tree" && !state.drag && state.autoRotate) state.rotY += delta * 0.1;
        }
        context.setTransform(setup.metrics.dpr, 0, 0, setup.metrics.dpr, 0, 0);
        context.clearRect(0, 0, width, height);
        renderScene(context, state, now, state.paused || reduceMotion ? 0 : delta);
      } else if (document.hidden) {
        lastFrame = now;
      }
      raf = requestAnimationFrame(frame);
    }

    root.addEventListener("click", handleAction);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerCancel);
    window.addEventListener("keydown", keydown, true);
    window.addEventListener("resize", resize, { passive: true });
    if (treeWish) treeWish.addEventListener("keydown", keypressWish);
    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(function () {
        requestAnimationFrame(resize);
      });
      resizeObserver.observe(root);
    }
    renderWishTags();
    syncSceneUI();
    applyTheme(themeIndex, false);
    activeShare = { configId: config.id, themeId: state.theme.id, wish: state.wish };
    resize();
    raf = requestAnimationFrame(frame);

    return function () {
      destroyed = true;
      cancelAnimationFrame(raf);
      root.removeEventListener("click", handleAction);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerCancel);
      window.removeEventListener("keydown", keydown, true);
      window.removeEventListener("resize", resize);
      if (treeWish) treeWish.removeEventListener("keydown", keypressWish);
      if (resizeObserver) resizeObserver.disconnect();
      audio.destroy();
      if (standalone) document.body.classList.remove("hx-standalone-creative");
      activeShare = null;
    };
  }

  function decorateStandaloneUrl(url, kind, config) {
    if (kind !== "creative" || !activeShare || !config || activeShare.configId !== config.id) return String(url);
    try {
      var parsed = new URL(String(url), location.href);
      parsed.searchParams.set("theme", activeShare.themeId);
      if (activeShare.wish) parsed.searchParams.set("wish", activeShare.wish);
      else parsed.searchParams.delete("wish");
      return parsed.toString();
    } catch (error) {
      return String(url);
    }
  }

  window.HUAFestivalExperience = {
    version: VERSION,
    riddles: RIDDLES.slice(),
    mountGame: mountGame,
    mountCreative: mountCreative,
    decorateStandaloneUrl: decorateStandaloneUrl,
    scenes: ["tree", "winter", "spring", "lantern", "moon", "boat", "qixi", "halloween", "fireworks", "season"]
  };

})();
