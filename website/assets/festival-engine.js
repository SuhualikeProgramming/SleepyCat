(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var RAD = Math.PI / 180;
  var DAY = 86400000;
  var SCRIPT_BASE = (function () {
    try {
      var script = document.currentScript || Array.prototype.slice.call(document.scripts).filter(function (item) {
        return /festival-engine\.js/i.test(item.src || "");
      }).pop();
      if (!script || !script.src) return "/";
      var url = new URL(script.src, location.href);
      var index = url.pathname.indexOf("/assets/festival-engine.js");
      if (index >= 0) return url.pathname.slice(0, index + 1);
      return "/";
    } catch (error) {
      return "/";
    }
  })();
  if (/\/hua-fun(?:\/|$)/i.test(location.pathname)) SCRIPT_BASE = "/hua-fun/";
  else if (/\/sleepy-cat(?:\/|$)/i.test(location.pathname)) SCRIPT_BASE = "/sleepy-cat/";

  var TONES = {
    spring: {
      accent: "#e56687", accent2: "#70b985", soft: "#ffe7ee", deep: "#9b3150", ink: "#213026",
      pageBg: "linear-gradient(155deg,#fff8ec 0%,#f7e6e5 46%,#e5f1e5 100%)",
      pagePanel: "rgba(255,252,245,.88)", particles: ["petals", "sparkle"]
    },
    summer: {
      accent: "#ef9a37", accent2: "#32a69e", soft: "#fff0cb", deep: "#a75512", ink: "#153239",
      pageBg: "linear-gradient(155deg,#eef9f2 0%,#e5f4f5 50%,#fff2cf 100%)",
      pagePanel: "rgba(250,255,252,.88)", particles: ["fireflies", "sunmotes"]
    },
    autumn: {
      accent: "#d3692a", accent2: "#b68a36", soft: "#f8e3c5", deep: "#853a12", ink: "#342217",
      pageBg: "linear-gradient(155deg,#fff6e9 0%,#f7e5ce 48%,#e9d2b2 100%)",
      pagePanel: "rgba(255,249,239,.88)", particles: ["leaves", "sparkle"]
    },
    winter: {
      accent: "#d53b47", accent2: "#78b5d1", soft: "#e7f1f6", deep: "#9f2733", ink: "#f4faff",
      pageBg: "linear-gradient(155deg,#071521 0%,#10283a 46%,#1a3345 100%)",
      pagePanel: "rgba(13,31,45,.82)", particles: ["snow", "sparkle"]
    },
    red: {
      accent: "#e43a32", accent2: "#f1bd58", soft: "#ffe5cd", deep: "#9c1718", ink: "#fff5e7",
      pageBg: "linear-gradient(155deg,#260b10 0%,#48121a 48%,#6d1c1e 100%)",
      pagePanel: "rgba(46,14,18,.84)", particles: ["fireworks", "confetti"]
    },
    night: {
      accent: "#8ddcff", accent2: "#ffd06e", soft: "#dff3ff", deep: "#195b87", ink: "#f2f8ff",
      pageBg: "linear-gradient(155deg,#050d19 0%,#0c1c35 50%,#182a46 100%)",
      pagePanel: "rgba(9,21,39,.84)", particles: ["sparkle", "fireworks"]
    },
    romance: {
      accent: "#ec6b9c", accent2: "#a68dff", soft: "#ffe4ef", deep: "#a22e63", ink: "#fff4fa",
      pageBg: "linear-gradient(155deg,#1d0c22 0%,#341536 48%,#492045 100%)",
      pagePanel: "rgba(36,15,40,.84)", particles: ["hearts", "sparkle"]
    },
    halloween: {
      accent: "#f18a32", accent2: "#9b73ff", soft: "#ffe5c2", deep: "#984209", ink: "#fff1dc",
      pageBg: "linear-gradient(155deg,#160d22 0%,#271436 48%,#3b1b42 100%)",
      pagePanel: "rgba(28,16,42,.84)", particles: ["fireflies", "bubbles"]
    },
    candy: {
      accent: "#eb6ca6", accent2: "#52c6e9", soft: "#ffe7f5", deep: "#9e2d64", ink: "#35243f",
      pageBg: "linear-gradient(155deg,#fff7fb 0%,#f2f4ff 52%,#eafcff 100%)",
      pagePanel: "rgba(255,252,255,.9)", particles: ["confetti", "sparkle"]
    },
    plain: {
      accent: "#2b8a78", accent2: "#ee9d62", soft: "#e7f3ef", deep: "#1c6658", ink: "#172126",
      pageBg: "linear-gradient(155deg,#fff7ea 0%,#eef5ef 50%,#e4ecdf 100%)",
      pagePanel: "rgba(255,253,248,.9)", particles: ["sparkle"]
    }
  };

  var WISH_BANK = {
    spring: [
      "春信已到，愿你眼里有光，脚下有花。",
      "愿新芽破土，愿好事发芽。",
      "风开始变软了，愿你的心情也是。",
      "把今天的温柔种下，等一场花开。",
      "愿每一场春雨，都落在值得的地方。"
    ],
    summer: [
      "夏风正好，愿你清澈又明亮。",
      "愿你有西瓜的甜，也有晚风的凉。",
      "白昼很长，愿热爱也长。",
      "把烦恼交给风，把清凉留给自己。",
      "愿这个夏天，有人陪你看落日。"
    ],
    autumn: [
      "一叶知秋，愿心有收获，眼里有光。",
      "愿秋风带走疲惫，留下刚刚好的温柔。",
      "所有认真走过的路，都在秋天有了回响。",
      "愿你收藏的每一片落叶，都写着好消息。",
      "天高云淡，愿你自在又从容。"
    ],
    winter: [
      "愿你三冬暖，春不寒，天黑有灯，下雨有伞。",
      "雪落无声，愿好事正在悄悄靠近。",
      "风有寒意，愿你有暖灯与热汤。",
      "把双手揣进暖意里，把日子过成小太阳。",
      "愿这个冬天，想念的人都在身边。"
    ],
    red: [
      "愿新岁胜旧岁，所愿皆所得。",
      "灯火可亲，愿家人常伴，喜乐长安。",
      "把旧年的遗憾翻篇，把新年的好运签收。",
      "愿门前的红灯笼，照亮你回家的路。",
      "愿热闹与团圆，都奔你而来。"
    ],
    night: [
      "愿夜空的每一颗星，都替你守着心愿。",
      "新的一程，愿你眼里有星河，脚下有远方。",
      "时间翻开新页，愿好运从此常驻。",
      "愿所有告别都有回声，所有出发都有光。",
      "把愿望说给烟花听，它会替你送到天上。"
    ],
    romance: [
      "愿星河作桥，想念的人都能相见。",
      "喜欢不必喧哗，愿有人懂你的安静与热烈。",
      "愿心动有回应，偏爱有归处。",
      "把今天的晚风，送给最想见的人。",
      "愿你被坚定地选择，也被温柔地收藏。"
    ],
    halloween: [
      "不给糖也没关系，愿你有足够的甜。",
      "愿所有小惊吓，最后都变成小惊喜。",
      "提着南瓜灯，愿夜路也亮晶晶。",
      "今天的快乐很调皮，愿你刚好接住它。",
      "愿烦恼像糖纸一样，被轻轻拆开丢掉。"
    ],
    candy: [
      "愿你今天拥有双倍快乐，烦恼自动清零。",
      "保持童心，快乐就会一直续费。",
      "愿你被世界温柔对待，也保留一点小任性。",
      "把笑意装满口袋，走到哪里都亮晶晶。",
      "愿每一个小心愿，都被认真听见。"
    ],
    plain: [
      "愿你今天顺顺利利，也有意外的小欢喜。",
      "慢慢走，沿途的花会开。",
      "认真生活的你，值得所有好消息。",
      "愿心里有光，日子有糖。",
      "把平凡的一天，过成值得收藏的一天。"
    ]
  };

  function makeWishes(tone, name, message, custom) {
    if (custom && custom.length) return custom.slice(0, 8);
    var bank = WISH_BANK[tone] || WISH_BANK.plain;
    var values = [message].concat(bank.map(function (text) {
      return text.indexOf("{name}") >= 0 ? text.replace(/\{name\}/g, name) : text;
    }));
    return values.filter(function (value, index, list) {
      return value && list.indexOf(value) === index;
    }).slice(0, 6);
  }

  function createTerm(id, name, en, month, approx, lon, tone, motif, glyph, message, gameTitle, creativeTitle, extra) {
    var toneInfo = TONES[tone] || TONES.plain;
    var options = extra || {};
    var item = {
      id: id,
      name: name,
      en: en,
      type: "solar-term",
      month: month,
      approx: approx,
      lon: lon,
      tone: tone,
      motif: motif,
      glyph: glyph,
      message: message,
      accent: options.accent || toneInfo.accent,
      accent2: options.accent2 || toneInfo.accent2,
      particles: options.particles || toneInfo.particles.slice(),
      game: options.game || {
        kind: "catch",
        title: gameTitle,
        desc: "移动节气竹篮，接住从天而降的 " + name + " 专属好物，看看三十秒能收获多少好运。",
        item: options.gameItem || motif,
        itemLabel: name + "好物"
      },
      wishTitle: name + "祝福签",
      wishes: makeWishes(tone, name, message, options.wishes),
      creative: options.creative || {
        kind: "season",
        title: creativeTitle,
        desc: "一片会回应的 " + name + " 画境：点击画面撒下对应节气元素，也可以切换日与夜。"
      }
    };
    return item;
  }

  var SOLAR_TERMS = [
    createTerm("xiaohan", "小寒", "Minor Cold", 1, 5, 285, "winter", "plum", "❄", "小寒已至，愿你手中有暖，心里有光。", "接住暖阳", "小寒梅雪"),
    createTerm("dahan", "大寒", "Major Cold", 1, 20, 300, "winter", "ice", "🧊", "大寒到顶点，春日就在不远处。", "接雪花", "冰灯小屋"),
    createTerm("lichun", "立春", "Start of Spring", 2, 4, 315, "spring", "blossom", "🌱", "立春啦，愿新一年的好运开始发芽。", "接住春天", "春日花园", { gameItem: "sprout" }),
    createTerm("yushui", "雨水", "Rain Water", 2, 19, 330, "spring", "rain", "🌧", "好雨知时节，愿你被温柔浸润。", "接春雨", "雨巷新芽", { gameItem: "raindrop", particles: ["rain", "petals"] }),
    createTerm("jingzhe", "惊蛰", "Awakening of Insects", 3, 5, 345, "spring", "thunder", "⚡", "春雷乍动，万物醒来，愿你也勇气满满。", "唤醒春雷", "春雷花园", { gameItem: "star", particles: ["petals", "fireflies"] }),
    createTerm("chunfen", "春分", "Spring Equinox", 3, 20, 0, "spring", "blossom", "🌸", "昼夜均分，愿你诸事正好，喜乐各半。", "接花瓣", "平分春色", { gameItem: "petal" }),
    createTerm("qingming", "清明", "Pure Brightness", 4, 5, 15, "spring", "willow", "🌿", "气清景明，愿思念有归处，眼前有春光。", "接青团", "清明烟雨", { accent: "#4c9872", accent2: "#d4a85c", gameItem: "leaf", particles: ["petals", "rain"] }),
    createTerm("guyu", "谷雨", "Grain Rain", 4, 20, 30, "spring", "grain", "🌾", "雨生百谷，愿每一份努力都有回响。", "接谷雨", "雨生百谷", { gameItem: "grain", particles: ["rain", "sparkle"] }),
    createTerm("lixia", "立夏", "Start of Summer", 5, 5, 45, "summer", "lotus", "🪷", "风开始有了夏天的温度，愿日子也亮起来。", "接莲叶", "初夏荷塘", { gameItem: "lotus" }),
    createTerm("xiaoman", "小满", "Grain Buds", 5, 21, 60, "summer", "wheat", "🌾", "小得盈满，来日方长，愿你刚好拥有。", "接麦穗", "小满麦田", { gameItem: "grain" }),
    createTerm("mangzhong", "芒种", "Grain in Ear", 6, 5, 75, "summer", "rice", "🌱", "忙而不茫，愿每一粒种子都有收成。", "插秧小游戏", "芒种田野", { gameItem: "sprout" }),
    createTerm("xiazhi", "夏至", "Summer Solstice", 6, 21, 90, "summer", "sun", "☀", "白昼最长，愿你的热爱也长。", "追夏日", "最长白昼", { gameItem: "sun", particles: ["sunmotes", "fireflies"] }),
    createTerm("xiaoshu", "小暑", "Minor Heat", 7, 7, 105, "summer", "watermelon", "🍉", "荷风送香，愿你清凉一夏。", "接西瓜", "荷风小暑", { gameItem: "watermelon" }),
    createTerm("dashu", "大暑", "Major Heat", 7, 23, 120, "summer", "firefly", "🪰", "暑气正盛，记得避晒补水，也别忘了晚风。", "避暑大作战", "夏夜萤火", { gameItem: "ice", particles: ["fireflies", "sparkle"] }),
    createTerm("liqiu", "立秋", "Start of Autumn", 8, 7, 135, "autumn", "leaf", "🍃", "一叶知秋，愿心有收获，步履从容。", "接秋叶", "一叶知秋", { gameItem: "leaf" }),
    createTerm("chushu", "处暑", "End of Heat", 8, 23, 150, "autumn", "cloud", "☁", "暑气渐退，晚风开始温柔。", "接晚风", "处暑晚风", { gameItem: "cloud", particles: ["leaves", "sparkle"] }),
    createTerm("bailu", "白露", "White Dew", 9, 7, 165, "autumn", "dew", "💧", "白露生凉，添衣莫忘，愿心仍温热。", "接晨露", "白露蒹葭", { gameItem: "dew" }),
    createTerm("qiufen", "秋分", "Autumn Equinox", 9, 23, 180, "autumn", "maple", "🍁", "秋色平分，愿你心安自在，所得皆愿。", "接枫叶", "平分秋色", { gameItem: "leaf" }),
    createTerm("hanlu", "寒露", "Cold Dew", 10, 8, 195, "autumn", "chrysanthemum", "🌼", "露气寒冷，记得添衣，也记得看菊花。", "接秋菊", "寒露菊影", { gameItem: "flower" }),
    createTerm("shuangjiang", "霜降", "Frost's Descent", 10, 23, 210, "autumn", "persimmon", "🍂", "霜落红叶，愿好事成双，甜意正浓。", "接柿子", "霜染红枫", { gameItem: "persimmon" }),
    createTerm("lidong", "立冬", "Start of Winter", 11, 7, 225, "winter", "dumpling", "🍲", "万物收藏，愿你被热汤与暖灯包围。", "接暖汤", "冬日围炉", { gameItem: "dumpling" }),
    createTerm("xiaoxue", "小雪", "Minor Snow", 11, 22, 240, "winter", "snow", "❄", "初雪将至，愿好事像雪花一样慢慢落下。", "接初雪", "小雪落梅", { gameItem: "snow" }),
    createTerm("daxue", "大雪", "Major Snow", 12, 7, 255, "winter", "snow", "❄", "大雪纷飞，愿屋里有暖灯，身边有惦念。", "滚雪球", "大雪人家", { gameItem: "snow" }),
    createTerm("dongzhi", "冬至", "Winter Solstice", 12, 22, 270, "winter", "dumpling", "🥟", "冬至大如年，愿你团圆吃饺子，长夜有暖灯。", "接饺子", "冬至团圆", {
      gameItem: "dumpling",
      particles: ["snow", "embers"],
      wishes: [
        "冬至大如年，愿你有人一起包饺子、等春来。",
        "长夜将尽，愿所有等待都通向团圆。",
        "一碗热饺子，一屋暖灯光，愿你今冬不寒。",
        "从今天开始，白昼一天比一天长，好事也是。",
        "愿远方的牵挂有回应，身边的人常安宁。",
        "冬至福至，愿你三冬暖，春不寒。"
      ],
      creative: {
        kind: "winter-solstice",
        title: "冬至团圆夜",
        desc: "点亮窗灯，和家人围坐吃一碗热饺子，让雪花与蒸汽一起慢慢升起。"
      }
    })
  ];

  function createHoliday(id, name, en, rule, tone, motif, glyph, message, extra) {
    var toneInfo = TONES[tone] || TONES.plain;
    var options = extra || {};
    var item = {
      id: id,
      name: name,
      en: en,
      type: "holiday",
      rule: rule,
      tone: tone,
      motif: motif,
      glyph: glyph,
      message: message,
      accent: options.accent || toneInfo.accent,
      accent2: options.accent2 || toneInfo.accent2,
      particles: options.particles || toneInfo.particles.slice(),
      game: options.game || {
        kind: tone === "night" || tone === "red" ? "target" : "catch",
        title: name + "小游戏",
        desc: "抓住节日里的每一份好运，轻松玩三十秒。",
        item: options.gameItem || motif,
        itemLabel: name + "好运"
      },
      wishTitle: options.wishTitle || name + "祝福签",
      wishes: makeWishes(tone, name, message, options.wishes),
      creative: options.creative || {
        kind: options.creativeKind || "season",
        title: name + "主题画境",
        desc: "点击画面，让 " + name + " 的元素回应你。"
      }
    };
    return item;
  }

  var HOLIDAYS = [
    createHoliday("new-year", "元旦", "New Year's Day", { month: 1, day: 1 }, "night", "firework", "🎆", "新年快乐！愿新岁胜旧岁，所行皆坦途，所愿皆所得。", {
      game: { kind: "target", title: "点亮新年烟花", desc: "点击升起的烟花与气球，把新年的第一份好运收入囊中。", item: "firework", itemLabel: "新年好运" },
      wishTitle: "新年上上签",
      wishes: ["新年快乐！愿新岁胜旧岁，所行皆坦途。", "愿新年的第一束烟花，为你照亮整年的好心情。", "把旧年的遗憾留在昨夜，把新年的好运装进口袋。", "愿新一程有钱有闲，有人惦记，有梦可追。", "愿日历翻过新页，好事也一页接一页。", "新岁启封，愿平安、健康、自由与爱都如期而至。"],
      creative: { kind: "fireworks", title: "新年烟花秀", desc: "点击夜空放一场只属于你的烟花，把新年愿望送上天空。" }
    }),
    createHoliday("valentine", "情人节", "Valentine's Day", { month: 2, day: 14 }, "romance", "heart", "💗", "情人节快乐，愿心动有回应，偏爱有归处。", {
      game: { kind: "catch", title: "接住一筐心动", desc: "移动爱心篮，接住飘落的玫瑰与情书。", item: "heart", itemLabel: "心动" }
    }),
    createHoliday("womens-day", "妇女节", "Women's Day", { month: 3, day: 8 }, "spring", "carnation", "🌷", "愿你自信、自由、松弛又闪亮，妇女节快乐。", {
      game: { kind: "catch", title: "接住春日花束", desc: "接住飘落的郁金香与祝福。", item: "flower", itemLabel: "花束" }
    }),
    createHoliday("arbor-day", "植树节", "Arbor Day", { month: 3, day: 12 }, "spring", "tree", "🌳", "种下一棵树，也种下一份会慢慢长大的希望。", {
      game: { kind: "catch", title: "接住绿色希望", desc: "接住树苗与雨露，让春天多一点绿。", item: "sprout", itemLabel: "树苗" }
    }),
    createHoliday("april-fools", "愚人节", "April Fools' Day", { month: 4, day: 1 }, "candy", "confetti", "🃏", "今天可以调皮一点，但快乐必须是真的。", {
      game: { kind: "target", title: "抓住捣蛋鬼", desc: "点击冒出来的彩纸与小丑球，别被小恶作剧骗到。", item: "confetti", itemLabel: "彩纸" }
    }),
    createHoliday("labor-day", "劳动节", "Labor Day", { month: 5, day: 1 }, "summer", "sun", "🌻", "向每一份认真劳动致敬，也别忘了好好休息。", {
      game: { kind: "catch", title: "接住假期好运", desc: "接住向阳花与冰汽水，把假期过成喜欢的样子。", item: "sun", itemLabel: "向日葵" }
    }),
    createHoliday("youth-day", "青年节", "Youth Day", { month: 5, day: 4 }, "summer", "firefly", "🌟", "愿你永远热烈，永远有重新出发的勇气。", {
      game: { kind: "catch", title: "追逐萤火", desc: "接住夏日萤火与星光。", item: "firefly", itemLabel: "萤火" }
    }),
    createHoliday("mothers-day", "母亲节", "Mother's Day", { month: 5, weekday: 0, nth: 2 }, "spring", "carnation", "💐", "妈妈，节日快乐。愿岁月温柔，健康常伴。", {
      game: { kind: "catch", title: "接住康乃馨", desc: "接住一束束康乃馨，把感谢送给妈妈。", item: "flower", itemLabel: "康乃馨" }
    }),
    createHoliday("childrens-day", "儿童节", "Children's Day", { month: 6, day: 1 }, "candy", "balloon", "🎈", "愿你今天做一个无忧无虑的小朋友，儿童节快乐。", {
      game: { kind: "target", title: "戳破快乐气球", desc: "点击飘起的气球与纸飞机，收集童年的快乐。", item: "balloon", itemLabel: "气球" },
      creative: { kind: "balloons", title: "童趣气球屋", desc: "点击放飞气球，让童年里的小愿望重新升空。" }
    }),
    createHoliday("fathers-day", "父亲节", "Father's Day", { month: 6, weekday: 0, nth: 3 }, "summer", "cloud", "👔", "爸爸，节日快乐。愿时光慢一点，愿你轻松一点。", {
      game: { kind: "catch", title: "接住夏日暖风", desc: "接住云朵与冰汽水，给爸爸也留一份清凉。", item: "cloud", itemLabel: "清凉" }
    }),
    createHoliday("party-day", "建党节", "CPC Founding Day", { month: 7, day: 1 }, "red", "star", "⭐", "不忘初心，砥砺前行。", {
      game: { kind: "target", title: "点亮红星", desc: "点击升起的红星与光芒。", item: "star", itemLabel: "红星" }
    }),
    createHoliday("army-day", "建军节", "Army Day", { month: 8, day: 1 }, "red", "star", "⭐", "致敬最可爱的人，八一建军节快乐。", {
      game: { kind: "target", title: "守护星光", desc: "点击飞过的星芒，收集荣耀。", item: "star", itemLabel: "星芒" }
    }),
    createHoliday("teachers-day", "教师节", "Teachers' Day", { month: 9, day: 10 }, "autumn", "book", "📚", "一朝沐杏雨，一生念师恩。教师节快乐。", {
      game: { kind: "catch", title: "接住书香", desc: "接住书本与粉笔星屑，向老师道一声谢谢。", item: "book", itemLabel: "书香" }
    }),
    createHoliday("national-day", "国庆节", "National Day", { month: 10, day: 1, duration: 7 }, "red", "firework", "🎇", "山河锦绣，国泰民安。国庆快乐！", {
      accent: "#e53d2f", accent2: "#ffc84f",
      game: { kind: "target", title: "祝福烟花秀", desc: "点击升空的烟花与灯笼，为祖国送上祝福。", item: "firework", itemLabel: "祝福" },
      wishes: ["山河锦绣，国泰民安，国庆快乐！", "愿万里山河无恙，愿人间烟火寻常。", "把祝福写进烟花里，愿祖国繁荣昌盛。", "愿每一次出发，都能看见更辽阔的中国。", "家有山河锦绣，国有岁月芳华。", "祝祖国生日快乐，也祝你假期愉快。"],
      creative: { kind: "fireworks", title: "盛世烟花夜", desc: "点击夜空燃放烟花，让祝福在星空中绽放。" }
    }),
    createHoliday("halloween", "万圣节", "Halloween", { month: 10, day: 31 }, "halloween", "pumpkin", "🎃", "不给糖就捣蛋！愿你的十月结尾又甜又好玩。", {
      game: { kind: "target", title: "接糖果大作战", desc: "点击冒出来的南瓜与糖果，避开捣蛋小幽灵。", item: "candy", itemLabel: "糖果" },
      creative: { kind: "halloween", title: "南瓜灯奇妙夜", desc: "点击南瓜点亮小灯，让蝙蝠和糖果一起飞起来。" }
    }),
    createHoliday("double-eleven", "双十一", "Double 11", { month: 11, day: 11 }, "candy", "gift", "🛍", "愿你想买的好物都有好价，快乐不只今天。", {
      game: { kind: "catch", title: "接住购物好运", desc: "接住礼物盒与优惠券，快乐下单不迷路。", item: "gift", itemLabel: "好物" }
    }),
    createHoliday("christmas-eve", "平安夜", "Christmas Eve", { month: 12, day: 24 }, "winter", "christmas-eve", "✨", "平安夜快乐，愿你今夜有好梦，明天有惊喜。", {
      accent: "#d9434d", accent2: "#f2bf62", particles: ["snow", "sparkle"],
      game: { kind: "catch", title: "接住平安果", desc: "移动圣诞袜，接住平安果、铃铛和雪花。", item: "apple", itemLabel: "平安果" },
      wishTitle: "平安夜祝福签",
      wishes: ["平安夜快乐，愿你今夜好梦，来日皆安。", "愿平安像烛光一样，整夜都亮在你身边。", "雪落平安夜，愿所有惦念都有回音。", "把愿望挂在圣诞树上，等明早的惊喜。", "愿你被温柔的灯光包围，被喜欢的人惦记。", "平安夜，愿你平安、喜乐、得偿所愿。"],
      creative: { kind: "christmas", title: "平安夜灯光树", desc: "轻点圣诞树点亮彩灯，挂上你的平安夜心愿。" }
    }),
    createHoliday("christmas", "圣诞节", "Christmas", { month: 12, day: 25 }, "winter", "christmas", "🎄", "圣诞快乐！愿你被温暖、惊喜与爱意包围。", {
      accent: "#d93b45", accent2: "#f4c568", particles: ["snow", "sparkle"],
      game: { kind: "catch", title: "接住圣诞礼物", desc: "移动圣诞袜，接住从天而降的礼物、铃铛和星星，别让煤球捣乱。", item: "gift", itemLabel: "圣诞礼物" },
      wishTitle: "圣诞祝福签",
      wishes: ["圣诞快乐！愿你今年收到的每份礼物，都刚好是心里想要的。", "愿冬夜的灯都为你亮着，愿想念的人都在身边。", "愿你像圣诞树一样，闪闪发光，也被满满挂念。", "把愿望写进雪里，等春天来的时候悄悄发芽。", "圣诞快乐，愿你被爱包围，平安喜乐。", "愿今晚的雪花，替你捎去最温柔的祝福。"],
      creative: { kind: "christmas", title: "动态圣诞树", desc: "点亮属于你的圣诞树，挂上心愿，让雪花、彩灯与星星一起闪烁。" }
    }),
    createHoliday("new-years-eve", "跨年夜", "New Year's Eve", { month: 12, day: 31 }, "night", "firework", "🎆", "旧岁千般皆如意，新年万事定称心。", {
      game: { kind: "target", title: "点燃跨年烟花", desc: "点击烟花与气球，一起倒数迎接新年。", item: "firework", itemLabel: "跨年烟花" },
      creative: { kind: "fireworks", title: "跨年烟花夜", desc: "点击夜空，把旧年的最后一束烟花送给新的一年。" }
    }),
    createHoliday("lunar-new-year-eve", "除夕", "Lunar New Year's Eve", { lunar: "lunar-new-year-eve" }, "red", "spring-festival", "🧨", "除夕快乐，愿你岁岁常欢愉，年年皆胜意。", {
      accent: "#df3b2d", accent2: "#f7c45a", particles: ["fireworks", "embers"],
      game: { kind: "target", title: "放鞭炮迎新年", desc: "点击升起的鞭炮与烟花，把年味点得热热闹闹。", item: "firecracker", itemLabel: "新年好彩" },
      wishes: ["除夕快乐，愿旧岁烦恼清零，新年好运满格。", "灯火团聚，辞旧迎新，愿你岁岁常欢愉。", "愿年夜饭热气腾腾，愿身边人团团圆圆。", "守岁守的是团圆，迎新迎的是希望。", "把一年的辛苦留在今天，把新年的好运带回家。", "除夕纳福，愿你新年皆得所愿。"],
      creative: { kind: "fireworks", title: "除夕烟花夜", desc: "点击夜空燃放烟花，让鞭炮、灯笼与祝福一起点亮除夕。" }
    }),
    createHoliday("spring-festival", "春节", "Spring Festival", { lunar: "spring-festival" }, "red", "spring-festival", "🧧", "新春快乐！愿你万事顺意，阖家幸福，财源滚滚。", {
      accent: "#e33f2e", accent2: "#f6c34e", particles: ["fireworks", "confetti"],
      game: { kind: "target", title: "热闹春节抢红包", desc: "点击冒出来的红包、灯笼与烟花，把新春喜气统统收下。", item: "redpacket", itemLabel: "新春好运" },
      wishTitle: "新春上上签",
      wishes: ["新春快乐，愿你万事顺意，阖家幸福。", "愿新的一年，平安喜乐，财源广进。", "爆竹声中一岁除，愿春风送暖入你心。", "愿你新年的每个愿望，都有回响。", "愿团圆常在，愿日子红红火火。", "新春纳福，愿你福气满满，好运连连。"],
      creative: { kind: "fireworks", title: "新春烟花会", desc: "点击夜空燃放烟花，和舞狮、灯笼一起热热闹闹过大年。" }
    }),
    createHoliday("lantern-festival", "元宵节", "Lantern Festival", { lunar: "lantern-festival" }, "red", "lantern", "🏮", "元宵快乐，愿花好月圆，日子甜甜，团团圆圆。", {
      accent: "#e24032", accent2: "#ffd36c", particles: ["lanterns", "sparkle"],
      game: { kind: "riddle", title: "元宵猜灯谜", desc: "看花灯、猜灯谜，答对越多福气越多。", item: "lantern", itemLabel: "花灯" },
      wishes: ["元宵快乐，愿花好月圆人团圆。", "愿生活像汤圆一样，软糯香甜，圆满滚烫。", "灯火映万家，愿你所念皆如愿。", "猜中一盏灯谜，收下一年的好彩头。", "月圆向吉，花开向喜，祝你元宵安康。", "汤圆甜甜，好运连连，愿你岁岁圆满。"],
      creative: { kind: "lanterns", title: "花灯祈福廊", desc: "点亮一盏盏花灯，把元宵祝福挂进灯廊。" }
    }),
    createHoliday("dragon-boat", "端午节", "Dragon Boat Festival", { lunar: "dragon-boat" }, "summer", "dragon-boat", "🍙", "端午安康，愿你乘风破浪，平安顺遂，粽有好运。", {
      accent: "#3c9e78", accent2: "#e7b24f", particles: ["leaves", "water"],
      game: { kind: "catch", title: "接住端午粽子", desc: "移动龙舟篮，接住甜粽、咸粽与艾草香囊。", item: "zongzi", itemLabel: "粽子" },
      wishes: ["端午安康，愿你平安顺遂，万事胜意。", "愿生活像粽子一样，包住甜蜜，解开惊喜。", "艾叶飘香，愿你百病不侵，岁岁安康。", "龙舟向前，愿你也不惧风浪，一路顺风。", "端午临仲夏，愿清凉与好运常伴。", "粽有千般好，唯愿你安康。"],
      creative: { kind: "dragon-boat", title: "龙舟竞渡", desc: "点击鼓点，为龙舟加速，一起穿过粽香与浪花。" }
    }),
    createHoliday("qixi", "七夕", "Qixi Festival", { lunar: "qixi" }, "romance", "qixi", "💫", "七夕快乐，愿星河作桥，想念的人都能相见。", {
      accent: "#e96a9e", accent2: "#b7a2ff", particles: ["hearts", "sparkle"],
      game: { kind: "catch", title: "接住银河星愿", desc: "接住流星、鹊羽与小心心，把愿望送给星河。", item: "heart", itemLabel: "星愿" },
      wishes: ["七夕快乐，愿星河作桥，想念的人都能相见。", "愿心动有回应，偏爱有归处。", "两情若是久长时，又岂在朝朝暮暮。", "把今天的晚风，送给最想见的人。", "愿你不止七夕，朝朝夕夕都被温柔以待。", "星河滚烫，你是人间理想。"],
      creative: { kind: "qixi", title: "星河鹊桥", desc: "点击星光，让鹊桥一点点亮起来，把心愿交给银河。" }
    }),
    createHoliday("mid-autumn", "中秋节", "Mid-Autumn Festival", { lunar: "mid-autumn" }, "autumn", "mid-autumn", "🌕", "中秋快乐，愿月圆人团圆，所念皆如愿。", {
      accent: "#e1a23f", accent2: "#f4dc9f", particles: ["sparkle", "fireflies"],
      game: { kind: "catch", title: "接住团圆月饼", desc: "移动月兔篮，接住月饼、桂花与圆月。", item: "mooncake", itemLabel: "月饼" },
      wishes: ["中秋快乐，愿月圆人团圆。", "愿今夜月光所照，皆是团圆与欢喜。", "月饼甜，桂花香，愿你的日子也圆满。", "海上生明月，天涯共此时，愿惦念的人皆平安。", "愿你抬头有月，低头有家，身边有爱。", "月满中秋，愿所有心愿都得圆满。"],
      creative: { kind: "mid-autumn", title: "月下团圆夜", desc: "点亮桂树下的花灯，和玉兔一起赏月、吃月饼。" }
    }),
    createHoliday("double-ninth", "重阳节", "Double Ninth Festival", { lunar: "double-ninth" }, "autumn", "autumn", "🌼", "九九重阳，愿久久安康，岁岁常相伴。", {
      game: { kind: "catch", title: "接住重阳菊", desc: "接住菊花与茱萸，把安康送给牵挂的人。", item: "flower", itemLabel: "秋菊" }
    }),
    createHoliday("laba", "腊八节", "Laba Festival", { lunar: "laba" }, "winter", "laba", "🥣", "过了腊八就是年，愿你喝一碗热粥，暖一整个冬天。", {
      accent: "#b9462f", accent2: "#e3ae61", particles: ["snow", "embers"],
      game: { kind: "catch", title: "接住腊八好料", desc: "接住红豆、桂圆、莲子与花生，熬一锅团圆好粥。", item: "bean", itemLabel: "腊八好料" }
    })
  ];

  var LUNAR_DATES = {
    2024: {"2024-01-18":"laba", "2024-02-09":"lunar-new-year-eve", "2024-02-10":"spring-festival", "2024-02-24":"lantern-festival", "2024-06-10":"dragon-boat", "2024-08-10":"qixi", "2024-09-17":"mid-autumn", "2024-10-11":"double-ninth"},
    2025: {"2025-01-07":"laba", "2025-01-28":"lunar-new-year-eve", "2025-01-29":"spring-festival", "2025-02-12":"lantern-festival", "2025-05-31":"dragon-boat", "2025-08-29":"qixi", "2025-10-06":"mid-autumn", "2025-10-29":"double-ninth"},
    2026: {"2026-01-26":"laba", "2026-02-16":"lunar-new-year-eve", "2026-02-17":"spring-festival", "2026-03-03":"lantern-festival", "2026-06-19":"dragon-boat", "2026-08-19":"qixi", "2026-09-25":"mid-autumn", "2026-10-18":"double-ninth"},
    2027: {"2027-01-15":"laba", "2027-02-05":"lunar-new-year-eve", "2027-02-06":"spring-festival", "2027-02-20":"lantern-festival", "2027-06-09":"dragon-boat", "2027-08-08":"qixi", "2027-09-15":"mid-autumn", "2027-10-08":"double-ninth"},
    2028: {"2028-01-04":"laba", "2028-01-25":"lunar-new-year-eve", "2028-01-26":"spring-festival", "2028-02-09":"lantern-festival", "2028-05-28":"dragon-boat", "2028-08-26":"qixi", "2028-10-03":"mid-autumn", "2028-10-26":"double-ninth"},
    2029: {"2029-01-22":"laba", "2029-02-12":"lunar-new-year-eve", "2029-02-13":"spring-festival", "2029-02-27":"lantern-festival", "2029-06-16":"dragon-boat", "2029-08-16":"qixi", "2029-09-22":"mid-autumn", "2029-10-16":"double-ninth"},
    2030: {"2030-01-11":"laba", "2030-02-02":"lunar-new-year-eve", "2030-02-03":"spring-festival", "2030-02-17":"lantern-festival", "2030-06-05":"dragon-boat", "2030-08-05":"qixi", "2030-09-12":"mid-autumn", "2030-10-05":"double-ninth"},
    2031: {"2031-01-01":"laba", "2031-01-22":"lunar-new-year-eve", "2031-01-23":"spring-festival", "2031-02-06":"lantern-festival", "2031-06-24":"dragon-boat", "2031-08-24":"qixi", "2031-10-01":"mid-autumn", "2031-10-24":"double-ninth"},
    2032: {"2032-01-20":"laba", "2032-02-10":"lunar-new-year-eve", "2032-02-11":"spring-festival", "2032-02-25":"lantern-festival", "2032-06-12":"dragon-boat", "2032-08-12":"qixi", "2032-09-19":"mid-autumn", "2032-10-12":"double-ninth"},
    2033: {"2033-01-08":"laba", "2033-01-30":"lunar-new-year-eve", "2033-01-31":"spring-festival", "2033-02-14":"lantern-festival", "2033-06-01":"dragon-boat", "2033-08-01":"qixi", "2033-09-08":"mid-autumn", "2033-10-01":"double-ninth"},
    2034: {"2034-01-27":"laba", "2034-02-18":"lunar-new-year-eve", "2034-02-19":"spring-festival", "2034-03-05":"lantern-festival", "2034-06-20":"dragon-boat", "2034-08-20":"qixi", "2034-09-27":"mid-autumn", "2034-10-20":"double-ninth"},
    2035: {"2035-01-16":"laba", "2035-02-07":"lunar-new-year-eve", "2035-02-08":"spring-festival", "2035-02-22":"lantern-festival", "2035-06-10":"dragon-boat", "2035-08-10":"qixi", "2035-09-16":"mid-autumn", "2035-10-09":"double-ninth"},
    2036: {"2036-01-05":"laba", "2036-01-27":"lunar-new-year-eve", "2036-01-28":"spring-festival", "2036-02-11":"lantern-festival", "2036-05-30":"dragon-boat", "2036-08-28":"qixi", "2036-10-04":"mid-autumn", "2036-10-27":"double-ninth"},
    2037: {"2037-01-23":"laba", "2037-02-14":"lunar-new-year-eve", "2037-02-15":"spring-festival", "2037-03-01":"lantern-festival", "2037-06-18":"dragon-boat", "2037-08-17":"qixi", "2037-09-24":"mid-autumn", "2037-10-17":"double-ninth"},
    2038: {"2038-01-12":"laba", "2038-02-03":"lunar-new-year-eve", "2038-02-04":"spring-festival", "2038-02-18":"lantern-festival", "2038-06-07":"dragon-boat", "2038-08-07":"qixi", "2038-09-13":"mid-autumn", "2038-10-07":"double-ninth"},
    2039: {"2039-01-02":"laba", "2039-01-23":"lunar-new-year-eve", "2039-01-24":"spring-festival", "2039-02-07":"lantern-festival", "2039-05-27":"dragon-boat", "2039-08-26":"qixi", "2039-10-02":"mid-autumn", "2039-10-26":"double-ninth"},
    2040: {"2040-01-21":"laba", "2040-02-11":"lunar-new-year-eve", "2040-02-12":"spring-festival", "2040-02-26":"lantern-festival", "2040-06-14":"dragon-boat", "2040-08-14":"qixi", "2040-09-20":"mid-autumn", "2040-10-14":"double-ninth"},
    2041: {"2041-01-10":"laba", "2041-01-31":"lunar-new-year-eve", "2041-02-01":"spring-festival", "2041-02-15":"lantern-festival", "2041-06-03":"dragon-boat", "2041-08-03":"qixi", "2041-09-10":"mid-autumn", "2041-10-03":"double-ninth", "2041-12-30":"laba"},
    2042: {"2042-01-21":"lunar-new-year-eve", "2042-01-22":"spring-festival", "2042-02-05":"lantern-festival", "2042-06-22":"dragon-boat", "2042-08-22":"qixi", "2042-09-28":"mid-autumn", "2042-10-22":"double-ninth"},
    2043: {"2043-01-18":"laba", "2043-02-09":"lunar-new-year-eve", "2043-02-10":"spring-festival", "2043-02-24":"lantern-festival", "2043-06-11":"dragon-boat", "2043-08-11":"qixi", "2043-09-17":"mid-autumn", "2043-10-11":"double-ninth"},
    2044: {"2044-01-07":"laba", "2044-01-29":"lunar-new-year-eve", "2044-01-30":"spring-festival", "2044-02-13":"lantern-festival", "2044-05-31":"dragon-boat", "2044-07-31":"qixi", "2044-10-05":"mid-autumn", "2044-10-29":"double-ninth"},
    2045: {"2045-01-25":"laba", "2045-02-16":"lunar-new-year-eve", "2045-02-17":"spring-festival", "2045-03-03":"lantern-festival", "2045-06-19":"dragon-boat", "2045-08-19":"qixi", "2045-09-25":"mid-autumn", "2045-10-18":"double-ninth"},
    2046: {"2046-01-14":"laba", "2046-02-05":"lunar-new-year-eve", "2046-02-06":"spring-festival", "2046-02-20":"lantern-festival", "2046-06-08":"dragon-boat", "2046-08-08":"qixi", "2046-09-15":"mid-autumn", "2046-10-08":"double-ninth"},
    2047: {"2047-01-03":"laba", "2047-01-25":"lunar-new-year-eve", "2047-01-26":"spring-festival", "2047-02-09":"lantern-festival", "2047-05-29":"dragon-boat", "2047-08-27":"qixi", "2047-10-04":"mid-autumn", "2047-10-27":"double-ninth"},
    2048: {"2048-01-22":"laba", "2048-02-13":"lunar-new-year-eve", "2048-02-14":"spring-festival", "2048-02-28":"lantern-festival", "2048-06-15":"dragon-boat", "2048-08-16":"qixi", "2048-09-22":"mid-autumn", "2048-10-16":"double-ninth"},
    2049: {"2049-01-11":"laba", "2049-02-01":"lunar-new-year-eve", "2049-02-02":"spring-festival", "2049-02-16":"lantern-festival", "2049-06-04":"dragon-boat", "2049-08-05":"qixi", "2049-09-11":"mid-autumn", "2049-10-05":"double-ninth"},
    2050: {"2050-01-01":"laba", "2050-01-22":"lunar-new-year-eve", "2050-01-23":"spring-festival", "2050-02-06":"lantern-festival", "2050-06-23":"dragon-boat", "2050-08-23":"qixi", "2050-09-30":"mid-autumn", "2050-10-24":"double-ninth"}
  };

  var BY_ID = {};
  SOLAR_TERMS.forEach(function (item) { BY_ID[item.id] = item; });
  HOLIDAYS.forEach(function (item) { BY_ID[item.id] = item; });

  function pad2(value) { return String(value).padStart(2, "0"); }
  function dateKey(date) {
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
  }
  function parseLocalDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
    if (!match) return null;
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0, 0);
    if (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 || date.getDate() !== Number(match[3])) return null;
    return date;
  }
  function addDays(date, amount) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount, 12, 0, 0, 0);
  }
  function dayDiff(from, to) {
    return Math.round((new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime() - new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()) / DAY);
  }

  function julianDay(ms) { return ms / 86400000 + 2440587.5; }
  function sunLongitude(jd) {
    var t = (jd - 2451545.0) / 36525.0;
    var l0 = 280.46646 + t * (36000.76983 + t * 0.0003032);
    var m = 357.52911 + t * (35999.05029 - 0.0001537 * t);
    var c = (1.914602 - t * (0.004817 + 0.000014 * t)) * Math.sin(m * RAD)
      + (0.019993 - 0.000101 * t) * Math.sin(2 * m * RAD)
      + 0.000289 * Math.sin(3 * m * RAD);
    var omega = 125.04 - 1934.136 * t;
    var lambda = l0 + c - 0.00569 - 0.00478 * Math.sin(omega * RAD);
    return ((lambda % 360) + 360) % 360;
  }
  function angularDiff(lon, target) { return ((lon - target + 540) % 360) - 180; }
  function findTermMoment(year, approxMonth, approxDay, targetLon) {
    var start = Date.UTC(year, approxMonth - 1, approxDay - 2, 0, 0, 0);
    var end = Date.UTC(year, approxMonth - 1, approxDay + 2, 0, 0, 0);
    var step = 6 * 3600000;
    var prevTime = start;
    var prevDiff = angularDiff(sunLongitude(julianDay(start)), targetLon);
    for (var time = start + step; time <= end; time += step) {
      var diff = angularDiff(sunLongitude(julianDay(time)), targetLon);
      if (prevDiff < 0 && diff >= 0) {
        var low = prevTime;
        var high = time;
        for (var i = 0; i < 26; i += 1) {
          var middle = (low + high) / 2;
          var value = angularDiff(sunLongitude(julianDay(middle)), targetLon);
          if (value < 0) low = middle; else high = middle;
        }
        return Math.round((low + high) / 2);
      }
      prevTime = time;
      prevDiff = diff;
    }
    return null;
  }
  var termYearCache = {};
  function termMapForYear(year) {
    if (termYearCache[year]) return termYearCache[year];
    var map = {};
    SOLAR_TERMS.forEach(function (term) {
      var moment = findTermMoment(year, term.month, term.approx, term.lon);
      if (moment === null) return;
      var local = new Date(moment);
      var key = dateKey(local);
      map[key] = term;
    });
    termYearCache[year] = map;
    return map;
  }
  function solarTermForDate(date) {
    var key = dateKey(date);
    var year = date.getFullYear();
    return termMapForYear(year)[key] || termMapForYear(year - 1)[key] || termMapForYear(year + 1)[key] || null;
  }
  function nthWeekdayOfMonth(year, monthIndex, weekday, nth) {
    var first = new Date(year, monthIndex, 1, 12);
    var offset = (weekday - first.getDay() + 7) % 7;
    return new Date(year, monthIndex, 1 + offset + (nth - 1) * 7, 12);
  }
  var lunarYearCache = {};
  function lunarMapForYear(year) {
    if (lunarYearCache[year]) return lunarYearCache[year];
    var events = LUNAR_DATES[year];
    var map = {};
    if (events) {
      Object.keys(events).forEach(function (key) {
        map[key] = BY_ID[events[key]];
      });
    }
    lunarYearCache[year] = map;
    return map;
  }
  function holidayForDate(date) {
    var key = dateKey(date);
    var year = date.getFullYear();
    var month = date.getMonth() + 1;
    var day = date.getDate();
    var holiday = null;
    HOLIDAYS.forEach(function (item) {
      if (holiday) return;
      var rule = item.rule || {};
      if (rule.lunar) {
        if (item.id === rule.lunar && lunarMapForYear(year)[key] === item) holiday = item;
        return;
      }
      if (rule.weekday !== undefined && rule.nth) {
        var target = nthWeekdayOfMonth(year, rule.month - 1, rule.weekday, rule.nth);
        if (target.getMonth() + 1 === month && target.getDate() === day) holiday = item;
        return;
      }
      if (rule.month === month) {
        var duration = rule.duration || 1;
        if (day >= rule.day && day < rule.day + duration) holiday = item;
      }
    });
    if (holiday) return holiday;
    var lunar = lunarMapForYear(year);
    if (lunar[key]) return lunar[key];
    if (lunarMapForYear(year + 1)[key]) return lunarMapForYear(year + 1)[key];
    if (lunarMapForYear(year - 1)[key]) return lunarMapForYear(year - 1)[key];
    return null;
  }

  function readOverride() {
    var params = new URLSearchParams(location.search || "");
    var forced = (params.get("festival") || "").trim();
    var dateValue = (params.get("date") || "").trim();
    if (!dateValue && typeof window.__HUA_FESTIVAL_DATE__ === "string") dateValue = window.__HUA_FESTIVAL_DATE__;
    if (!dateValue) {
      try { dateValue = localStorage.getItem("hua-festival-date-preview") || ""; } catch (error) {}
    }
    return { forced: forced, date: parseLocalDate(dateValue) };
  }
  function resolveState(date, forcedId) {
    var day = date || new Date();
    var term = solarTermForDate(day);
    var holiday = holidayForDate(day);
    var primary = forcedId && BY_ID[forcedId] ? BY_ID[forcedId] : (holiday || term);
    var secondary = null;
    if (term && holiday && term.id !== holiday.id && primary && (primary.id === term.id || primary.id === holiday.id)) {
      secondary = primary.id === term.id ? holiday : term;
    }
    return {
      date: day,
      dateKey: dateKey(day),
      primary: primary,
      secondary: secondary,
      solarTerm: term,
      holiday: holiday,
      forcedId: forcedId || "",
      preview: !primary
    };
  }
  function nextFestival(date) {
    for (var offset = 1; offset <= 75; offset += 1) {
      var day = addDays(date, offset);
      var term = solarTermForDate(day);
      var holiday = holidayForDate(day);
      var item = holiday || term;
      if (item) return { item: item, date: day, dateKey: dateKey(day), days: offset };
    }
    return null;
  }

  function ensureRoot() {
    var shell = document.getElementById("festivalRoot");
    if (!shell) {
      shell = document.createElement("div");
      shell.id = "festivalRoot";
      document.body.appendChild(shell);
    }
    return shell;
  }

  var state = null;
  var currentShell = null;
  var canvasController = null;
  var gameCleanup = null;
  var modalLastFocus = null;
  var currentModalKind = "";
  var modalKeydownBound = false;
  var modalCloseTimer = 0;
  var toyboxCollapsed = true;
  var blessingTimer = 0;
  var chromeLayoutBound = false;
  var blessingLayoutQueued = false;
  var toastTimer = 0;

  function standaloneBase() { return SCRIPT_BASE; }
  function isStandalonePage() {
    return !!(document.getElementById("festivalStandalone") || document.body.classList.contains("festival-standalone"));
  }
  function standaloneUrl(kind, config, stateValue) {
    var file = kind === "game" ? "play.html" : kind === "wish" ? "wish.html" : "creative.html";
    var url = new URL(standaloneBase() + "festival/" + file, location.href);
    if (config) url.searchParams.set("festival", config.id);
    if (stateValue && stateValue.dateKey) url.searchParams.set("date", stateValue.dateKey);
    if (window.HUAFestivalExperience && typeof window.HUAFestivalExperience.decorateStandaloneUrl === "function") {
      return window.HUAFestivalExperience.decorateStandaloneUrl(url.toString(), kind, config);
    }
    return url.toString();
  }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  var ORNAMENT_GLYPHS = {
    plum: ["❄", "✿", "❅"], blossom: ["✿", "❀", "·"], ice: ["❄", "❅", "✦"],
    rain: ["·", "✧", "☂"], thunder: ["✦", "ϟ", "✧"], willow: ["❦", "✧", "·"],
    grain: ["✾", "·", "✦"], lotus: ["✿", "·", "✧"], wheat: ["✾", "✦", "·"],
    rice: ["✿", "·", "✧"], sun: ["☀", "✦", "·"], watermelon: ["✿", "·", "✧"],
    firefly: ["✦", "·", "✧"], leaf: ["❦", "·", "✦"], cloud: ["☁", "·", "✧"],
    dew: ["·", "✦", "✧"], maple: ["❦", "✿", "·"], chrysanthemum: ["✾", "✿", "·"],
    persimmon: ["✿", "❦", "·"], dumpling: ["❄", "✦", "·"], snow: ["❄", "❅", "✧"],
    firework: ["✦", "✧", "·"], heart: ["♡", "✦", "·"], carnation: ["✿", "❀", "·"],
    tree: ["❦", "✦", "·"], confetti: ["▴", "✦", "·"], star: ["✦", "✧", "★"],
    book: ["❦", "✦", "·"], pumpkin: ["✦", "✧", "·"], gift: ["✦", "✧", "·"],
    balloon: ["○", "✦", "·"], qixi: ["✦", "♡", "✧"], "dragon-boat": ["≈", "✦", "·"],
    "mid-autumn": ["✦", "☾", "·"], autumn: ["❦", "✿", "·"], laba: ["✦", "❄", "·"],
    "spring-festival": ["✦", "✧", "·"], lantern: ["✦", "✧", "·"], default: ["✦", "✧", "·"]
  };

  function ornamentsHtml(config) {
    var glyphs = ORNAMENT_GLYPHS[config.motif] || ORNAMENT_GLYPHS.default;
    var items = [];
    for (var i = 0; i < 14; i += 1) {
      var x = 5 + ((i * 37 + 11) % 90);
      var y = 12 + ((i * 29 + 7) % 76);
      var size = 12 + ((i * 7) % 17);
      var delay = -(i * 0.73).toFixed(2);
      var duration = 5.5 + ((i * 3) % 7) * 0.8;
      var rotate = ((i * 23) % 50) - 25;
      items.push('<span class="festival-ornament" style="--x:' + x + '%;--y:' + y + '%;--size:' + size + 'px;--delay:' + delay + 's;--dur:' + duration + 's;--rot:' + rotate + 'deg">' + glyphs[i % glyphs.length] + "</span>");
    }
    return items.join("");
  }

  function christmasDecor() {
    return [
      '<div class="fx-string-lights" aria-hidden="true">',
      Array.from({ length: 11 }, function (_, index) { return '<i style="--d:' + (index * 0.18).toFixed(2) + 's;--c:' + (index % 3 === 0 ? "#ffd36e" : index % 3 === 1 ? "#f25b62" : "#7be3cf") + '"></i>'; }).join(""),
      "</div>",
      '<div class="fx-snowman"><span class="fx-snow-head"></span><span class="fx-snow-body"></span><span class="fx-snow-eye fx-snow-eye--l"></span><span class="fx-snow-eye fx-snow-eye--r"></span><span class="fx-snow-nose"></span><span class="fx-snow-scarf"></span></div>',
      '<div class="fx-tree">',
      '<span class="fx-tree-star"></span>',
      '<span class="fx-tree-tier fx-tree-tier--1"></span><span class="fx-tree-tier fx-tree-tier--2"></span><span class="fx-tree-tier fx-tree-tier--3"></span>',
      '<span class="fx-tree-trunk"></span>',
      '<span class="fx-bulb fx-bulb--1"></span><span class="fx-bulb fx-bulb--2"></span><span class="fx-bulb fx-bulb--3"></span><span class="fx-bulb fx-bulb--4"></span><span class="fx-bulb fx-bulb--5"></span><span class="fx-bulb fx-bulb--6"></span>',
      "</div>",
      '<div class="fx-gifts"><span class="fx-gift fx-gift--1"></span><span class="fx-gift fx-gift--2"></span><span class="fx-gift fx-gift--3"></span></div>',
      '<div class="fx-reindeer"><span class="fx-reindeer-body"></span><span class="fx-reindeer-head"></span><span class="fx-reindeer-antler fx-reindeer-antler--l"></span><span class="fx-reindeer-antler fx-reindeer-antler--r"></span><span class="fx-reindeer-leg fx-reindeer-leg--a"></span><span class="fx-reindeer-leg fx-reindeer-leg--b"></span></div>'
    ].join("");
  }

  function familyDecor() {
    return [
      '<div class="fx-family">',
      '<div class="fx-house"><span class="fx-house-roof"></span><span class="fx-house-window"><i></i></span></div>',
      '<div class="fx-table"><span class="fx-table-top"></span><span class="fx-table-leg"></span><span class="fx-dish fx-dish--1"></span><span class="fx-dish fx-dish--2"></span><span class="fx-steam fx-steam--1"></span><span class="fx-steam fx-steam--2"></span><span class="fx-steam fx-steam--3"></span></div>',
      '<div class="fx-person fx-person--a"><span class="fx-person-head"></span><span class="fx-person-body"></span></div>',
      '<div class="fx-person fx-person--b"><span class="fx-person-head"></span><span class="fx-person-body"></span></div>',
      '<div class="fx-person fx-person--c"><span class="fx-person-head"></span><span class="fx-person-body"></span></div>',
      "</div>"
    ].join("");
  }

  function redFestivalDecor() {
    return [
      '<div class="fx-lantern-row">',
      Array.from({ length: 5 }, function (_, index) { return '<span class="fx-lantern" style="--i:' + index + '"><i></i></span>'; }).join(""),
      "</div>",
      '<div class="fx-couplet fx-couplet--l"><span>新春大吉</span></div>',
      '<div class="fx-couplet fx-couplet--r"><span>阖家欢乐</span></div>',
      '<div class="fx-lion"><span class="fx-lion-head"></span><span class="fx-lion-eye fx-lion-eye--l"></span><span class="fx-lion-eye fx-lion-eye--r"></span><span class="fx-lion-nose"></span><span class="fx-lion-body"></span></div>',
      '<div class="fx-firecrackers"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
    ].join("");
  }

  function lanternDecor() {
    return [
      '<div class="fx-lantern-row fx-lantern-row--dense">',
      Array.from({ length: 7 }, function (_, index) { return '<span class="fx-lantern" style="--i:' + index + '"><i></i></span>'; }).join(""),
      "</div>",
      '<div class="fx-riddle-scroll"><span>灯</span><span>谜</span></div>'
    ].join("");
  }

  function moonDecor() {
    return [
      '<div class="fx-moon"><span class="fx-moon-glow"></span><span class="fx-moon-rabbit"></span></div>',
      '<div class="fx-osmanthus"><i></i><i></i><i></i><i></i></div>',
      '<div class="fx-mooncakes"><span></span><span></span><span></span></div>'
    ].join("");
  }

  function fireworksDecor() {
    return [
      '<div class="fx-firework-burst fx-firework-burst--1"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>',
      '<div class="fx-firework-burst fx-firework-burst--2"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>',
      '<div class="fx-lantern-row fx-lantern-row--soft"><span class="fx-lantern" style="--i:0"><i></i></span><span class="fx-lantern" style="--i:1"><i></i></span><span class="fx-lantern" style="--i:2"><i></i></span></div>'
    ].join("");
  }

  function halloweenDecor() {
    return [
      '<div class="fx-pumpkins"><span class="fx-pumpkin fx-pumpkin--1"></span><span class="fx-pumpkin fx-pumpkin--2"></span></div>',
      '<div class="fx-bats"><i></i><i></i><i></i></div>'
    ].join("");
  }

  function boatDecor() {
    return [
      '<div class="fx-waves"><i></i><i></i><i></i></div>',
      '<div class="fx-zongzi"><span></span><span></span></div>',
      '<div class="fx-boat"><span class="fx-boat-body"></span><span class="fx-boat-head"></span><span class="fx-boat-oar"></span></div>'
    ].join("");
  }

  function qixiDecor() {
    return [
      '<div class="fx-bridge"><span></span><span></span><span></span><span></span><span></span></div>',
      '<div class="fx-hearts"><i>♡</i><i>♡</i><i>♡</i></div>'
    ].join("");
  }

  function genericDecor(config) {
    var glyphs = ORNAMENT_GLYPHS[config.motif] || ORNAMENT_GLYPHS.default;
    return [
      '<div class="fx-branch fx-branch--left"><i></i><i></i><i></i></div>',
      '<div class="fx-branch fx-branch--right"><i></i><i></i><i></i></div>',
      ornamentsHtml(config),
      '<div class="fx-season-mark">' + escapeHtml(config.name) + "<small>" + escapeHtml(config.en || "") + "</small></div>"
    ].join("");
  }

  function buildDecor(config, secondary) {
    var motif = config.motif || "default";
    var scene = "";
    if (motif === "christmas" || motif === "christmas-eve") scene = christmasDecor();
    else if (motif === "dumpling" || motif === "laba") scene = familyDecor() + genericDecor(config);
    else if (motif === "spring-festival" || motif === "firecracker") scene = redFestivalDecor() + fireworksDecor();
    else if (motif === "lantern") scene = lanternDecor();
    else if (motif === "mid-autumn") scene = moonDecor();
    else if (motif === "firework" || motif === "star") scene = fireworksDecor();
    else if (motif === "pumpkin") scene = halloweenDecor();
    else if (motif === "dragon-boat") scene = boatDecor();
    else if (motif === "qixi" || motif === "heart") scene = qixiDecor() + fireworksDecor();
    else scene = genericDecor(config);
    var buntingGlyphs = (ORNAMENT_GLYPHS[motif] || ORNAMENT_GLYPHS.default);
    var bunting = "";
    for (var i = 0; i < 9; i += 1) {
      bunting += '<span style="--i:' + i + '">' + buntingGlyphs[i % buntingGlyphs.length] + "</span>";
    }
    var secondaryScene = "";
    if (secondary && secondary.id !== config.id) {
      secondaryScene = '<div class="festival-secondary-scene" data-festival-secondary-scene style="--fest-secondary-accent:' + escapeHtml(secondary.accent || "#2b8a78") + ";--fest-secondary-accent-2:" + escapeHtml(secondary.accent2 || "#ee9d62") + '">' +
        '<div class="fx-secondary-seal"><b>' + escapeHtml(secondary.glyph || "✦") + "</b><span>" + escapeHtml(secondary.name) + "<small>" + escapeHtml(secondary.en || "") + "</small></span></div>" +
        ornamentsHtml(secondary) +
        "</div>";
    }
    return '<div class="festival-atmosphere"></div>' +
      '<div class="festival-scene festival-scene--' + escapeHtml(motif) + '" aria-hidden="true">' +
      '<div class="festival-bunting">' + bunting + "</div>" +
      scene +
      secondaryScene +
      "</div>";
  }

  function buildBlessing(config, secondary) {
    return [
      '<section class="festival-blessing" data-festival-blessing role="status" aria-live="polite">',
      '<span class="fb-ribbon">' + escapeHtml(config.type === "solar-term" ? "节气" : "节日") + "</span>",
      '<span class="fb-glyph" aria-hidden="true">' + escapeHtml(config.glyph || "✦") + "</span>",
      '<div class="fb-copy"><small>' + escapeHtml(config.name) + " · " + escapeHtml(config.en || "") +
        (secondary && secondary.id !== config.id ? '<span class="fb-secondary-tag"> · 同逢 ' + escapeHtml(secondary.glyph || "✦") + " " + escapeHtml(secondary.name) + "</span>" : "") +
        "</small>",
      "<strong>" + escapeHtml(config.message) + "</strong></div>",
      '<button type="button" class="fb-toy" data-open-toybox>打开玩具箱</button>',
      '<button type="button" class="fb-close" aria-label="收起祝福语" data-close-blessing>×</button>',
      "</section>"
    ].join("");
  }

  function buildToybox(config, stateValue) {
    var isPreview = !stateValue.primary;
    var title = isPreview ? "下一站 · " + config.name : config.name + "玩具箱";
    var kicker = isPreview
      ? (stateValue.next ? stateValue.next.days + " 天后到来" : "节气与节日")
      : (config.type === "solar-term" ? "二十四节气" : "热门节日");
    var gameLink = escapeHtml(standaloneUrl("game", config, stateValue));
    var wishLink = escapeHtml(standaloneUrl("wish", config, stateValue));
    var creativeLink = escapeHtml(standaloneUrl("creative", config, stateValue));
    return [
      '<aside class="festival-toybox' + (toyboxCollapsed ? " is-collapsed" : "") + '" data-festival-toybox aria-label="' + escapeHtml(title) + '">',
      '<span class="toybox-rope" aria-hidden="true"></span>',
      '<button type="button" class="toybox-handle" data-toybox-toggle aria-expanded="' + String(!toyboxCollapsed) + '">',
      '<span class="toybox-handle-icon" aria-hidden="true">' + escapeHtml(config.glyph || "🎁") + "</span>",
      '<span class="toybox-handle-copy"><small>' + escapeHtml(kicker) + "</small><b>" + escapeHtml(title) + "</b></span>",
      '<i class="toybox-caret" aria-hidden="true">' + (toyboxCollapsed ? "‹" : "›") + "</i>",
      "</button>",
      '<div class="toybox-panel">',
      '<div class="toybox-panel-note"><span>' + escapeHtml(config.message) + "</span></div>",
      (!isPreview && stateValue.secondary && stateValue.secondary.id !== config.id
        ? '<div class="toybox-secondary-note"><b>' + escapeHtml(stateValue.secondary.glyph || "✦") + " 今日同逢 " + escapeHtml(stateValue.secondary.name) + "</b><span>" + escapeHtml(stateValue.secondary.message) + "</span></div>"
        : ""),
      '<article class="toy-item">',
      '<span class="toy-item-icon" aria-hidden="true">🎮</span>',
      '<div class="toy-item-copy"><b>' + escapeHtml(config.game.title) + "</b><small>" + escapeHtml(config.game.desc) + "</small></div>",
      '<div class="toy-item-actions"><button type="button" data-open-toy="game">立即玩</button><button type="button" class="toy-copy" data-copy-toy="game" data-url="' + gameLink + '">复制链接</button></div>',
      "</article>",
      '<article class="toy-item">',
      '<span class="toy-item-icon" aria-hidden="true">🎋</span>',
      '<div class="toy-item-copy"><b>' + escapeHtml(config.wishTitle) + "</b><small>摇一支属于 " + escapeHtml(config.name) + " 的祝福签，把好运带走。</small></div>",
      '<div class="toy-item-actions"><button type="button" data-open-toy="wish">立即抽签</button><button type="button" class="toy-copy" data-copy-toy="wish" data-url="' + wishLink + '">复制链接</button></div>',
      "</article>",
      '<article class="toy-item">',
      '<span class="toy-item-icon" aria-hidden="true">✨</span>',
      '<div class="toy-item-copy"><b>' + escapeHtml(config.creative.title) + "</b><small>" + escapeHtml(config.creative.desc) + "</small></div>",
      '<div class="toy-item-actions"><button type="button" data-open-toy="creative">立即开启</button><button type="button" class="toy-copy" data-copy-toy="creative" data-url="' + creativeLink + '">复制链接</button></div>',
      "</article>",
      isPreview && stateValue.next ? '<p class="toybox-next-hint">' + escapeHtml(stateValue.next.dateKey) + " 将至，先在官网预览这场" + escapeHtml(config.type === "solar-term" ? "节气" : "节日") + "吧。</p>" : "",
      "</div>",
      "</aside>"
    ].join("");
  }

  function buildModal() {
    return [
      '<div class="festival-modal" id="festivalModal" hidden>',
      '<div class="festival-modal-backdrop" data-festival-close></div>',
      '<section class="festival-dialog" role="dialog" aria-modal="true" aria-labelledby="festivalModalTitle" tabindex="-1">',
      '<header class="festival-dialog-head">',
      '<div class="festival-dialog-title"><span class="fd-glyph" id="festivalModalGlyph" aria-hidden="true">✦</span><div><small id="festivalModalKicker">节气 / 节日</small><h2 id="festivalModalTitle">节日玩具箱</h2></div></div>',
      '<div class="festival-dialog-tools">',
      '<button type="button" class="fd-tool" id="festivalCopyLink">复制链接</button>',
      '<a class="fd-tool" id="festivalOpenStandalone" href="#" target="_blank" rel="noopener">独立页面 ↗</a>',
      '<button type="button" class="fd-close" aria-label="关闭" data-festival-close>×</button>',
      "</div>",
      "</header>",
      '<div class="festival-dialog-body" id="festivalModalBody"></div>',
      "</section>",
      "</div>",
      '<div class="festival-toast" id="festivalToast" role="status" aria-live="polite" hidden></div>'
    ].join("");
  }

  function showToast(message) {
    var toast = document.getElementById("festivalToast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.remove("is-show");
    void toast.offsetWidth;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-show");
      setTimeout(function () { toast.hidden = true; }, 220);
    }, 2400);
  }
  function copyText(text, okMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { showToast(okMessage || "链接已复制，可发给朋友独立打开"); }).catch(function () { fallbackCopy(text, okMessage); });
    }
    fallbackCopy(text, okMessage);
    return Promise.resolve();
  }
  function fallbackCopy(text, okMessage) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (error) {}
    area.remove();
    showToast(okMessage || "链接已复制，可发给朋友独立打开");
  }

  /* ---------- Theme canvas: snow, petals, leaves, fireflies, fireworks, confetti ---------- */
  function mountCanvas(config) {
    if (canvasController) { canvasController.destroy(); canvasController = null; }
    var canvas = document.querySelector(".festival-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "festival-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.getElementById("festivalRoot").appendChild(canvas);
    }
    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    var width = 0, height = 0, dpr = 1, raf = 0, running = true, last = 0;
    var palette = tonePalette(config);
    var types = (config.particles || []).slice();
    if (config.motif === "christmas" || config.motif === "christmas-eve") types = ["snow", "sparkle", "confetti"];
    if (config.motif === "spring-festival" || config.motif === "firework" || config.motif === "star") types = ["fireworks", "confetti", "sparkle"];
    if (config.motif === "mid-autumn") types = ["sparkle", "fireflies"];
    var count = Math.max(28, Math.min(window.innerWidth < 720 ? 42 : 84, Math.round((window.innerWidth * window.innerHeight) / 18000)));
    var particles = [];
    var bursts = [];
    var nextBurst = 0;
    var paletteColors = [palette.accent, palette.accent2, "#ffffff", "#ffd777"];
    function resetParticle(p, initial) {
      p.x = Math.random() * width;
      p.y = initial ? Math.random() * height : -20;
      p.vx = (Math.random() - 0.5) * 0.7;
      p.vy = 0.35 + Math.random() * 1.15;
      p.size = 2 + Math.random() * 4;
      p.phase = Math.random() * Math.PI * 2;
      p.speed = 0.4 + Math.random() * 0.9;
      p.kind = types[Math.floor(Math.random() * types.length)] || "sparkle";
      p.color = paletteColors[Math.floor(Math.random() * paletteColors.length)];
      p.alpha = 0.35 + Math.random() * 0.55;
      p.rot = Math.random() * Math.PI * 2;
    }
    for (var i = 0; i < count; i += 1) {
      var p = {};
      resetParticle(p, true);
      particles.push(p);
    }
    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      var budget = Math.sqrt(2300000 / Math.max(1, width * height));
      dpr = Math.max(0.6, Math.min(dpr, budget));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) draw(0, true);
    }
    function drawStar(x, y, r, points, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (var n = 0; n < points * 2; n += 1) {
        var radius = n % 2 === 0 ? r : r * 0.42;
        var angle = (Math.PI / points) * n - Math.PI / 2;
        var px = x + Math.cos(angle) * radius;
        var py = y + Math.sin(angle) * radius;
        if (n === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    function spawnBurst(x, y) {
      var color = paletteColors[Math.floor(Math.random() * paletteColors.length)];
      var parts = [];
      var total = 22 + Math.floor(Math.random() * 14);
      for (var n = 0; n < total; n += 1) {
        var angle = (Math.PI * 2 * n) / total + Math.random() * 0.2;
        var speed = 1.2 + Math.random() * 2.8;
        parts.push({ x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color: color });
      }
      bursts.push({ parts: parts, life: 1 });
      if (bursts.length > 5) bursts.shift();
    }
    function draw(time, still) {
      ctx.clearRect(0, 0, width, height);
      if (reduceMotion && still) {
        particles.slice(0, 26).forEach(function (p) { ctx.globalAlpha = 0.38; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2); ctx.fill(); });
        ctx.globalAlpha = 1;
        return;
      }
      for (var i = 0; i < particles.length; i += 1) {
        var p = particles[i];
        if (p.kind === "snow") {
          p.y += 0.45 + p.speed * 1.05;
          p.x += Math.sin(time * 0.0006 + p.phase) * 0.45 + p.vx * 0.35;
          if (p.y > height + 10) resetParticle(p, false);
          ctx.globalAlpha = p.alpha * 0.9;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
          if (p.size > 4.2) {
            ctx.strokeStyle = "rgba(255,255,255,.65)";
            ctx.lineWidth = 0.8;
            for (var k = 0; k < 3; k += 1) {
              var a = p.rot + (Math.PI / 3) * k;
              ctx.beginPath();
              ctx.moveTo(p.x - Math.cos(a) * p.size, p.y - Math.sin(a) * p.size);
              ctx.lineTo(p.x + Math.cos(a) * p.size, p.y + Math.sin(a) * p.size);
              ctx.stroke();
            }
          }
        } else if (p.kind === "petals") {
          p.y += 0.35 + p.speed * 0.75;
          p.x += Math.sin(time * 0.0008 + p.phase) * 0.9 + 0.28;
          p.rot += 0.012;
          if (p.y > height + 16) resetParticle(p, false);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * 0.78;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.46, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "leaves") {
          p.y += 0.55 + p.speed * 0.85;
          p.x += Math.sin(time * 0.0008 + p.phase) * 1.1 + 0.38;
          p.rot += 0.018;
          if (p.y > height + 18) resetParticle(p, false);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * 0.75;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(p.size, 0, 0, p.size);
          ctx.quadraticCurveTo(-p.size, 0, 0, -p.size);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "fireflies" || p.kind === "embers" || p.kind === "sunmotes") {
          var rise = p.kind === "fireflies" ? -0.18 : p.kind === "embers" ? -0.62 : -0.25;
          p.x += Math.sin(time * 0.001 + p.phase) * 0.32;
          p.y += rise + Math.cos(time * 0.0009 + p.phase) * 0.25;
          if (p.y < -16 || p.y > height + 16) { resetParticle(p, false); p.y = height + 10; }
          var glow = 0.5 + 0.5 * Math.sin(time * 0.002 + p.phase);
          ctx.globalAlpha = p.alpha * (0.35 + glow * 0.55);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.2, p.size * 0.42), 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (p.kind === "hearts") {
          p.y -= 0.35 + p.speed * 0.6;
          p.x += Math.sin(time * 0.001 + p.phase) * 0.55;
          if (p.y < -20) { resetParticle(p, false); p.y = height + 20; }
          drawHeart(ctx, p.x, p.y, p.size * 0.72, p.color, p.alpha * 0.65);
        } else if (p.kind === "confetti") {
          p.y += 0.6 + p.speed * 0.8;
          p.x += Math.sin(time * 0.001 + p.phase) * 0.7 + 0.25;
          p.rot += 0.04;
          if (p.y > height + 12) resetParticle(p, false);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * 0.7;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size, -p.size * 0.3, p.size * 2, p.size * 0.6);
          ctx.restore();
        } else if (p.kind === "fireworks") {
          p.x += 0.15;
          p.y += 0.1;
          ctx.globalAlpha = p.alpha * (0.35 + 0.35 * Math.sin(time * 0.002 + p.phase));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc((p.x + width) % width, p.y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          p.x += (Math.random() - 0.5) * 0.1;
          p.y += Math.sin(time * 0.001 + p.phase) * 0.06;
          var twinkle = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(time * 0.0025 + p.phase));
          drawStar(p.x, p.y, p.size * 0.95, 4, p.color, p.alpha * twinkle);
        }
      }
      ctx.globalAlpha = 1;
      if (types.indexOf("fireworks") >= 0 && !reduceMotion) {
        if (time >= nextBurst) {
          nextBurst = time + 950 + Math.random() * 900;
          spawnBurst(width * (0.18 + Math.random() * 0.64), height * (0.12 + Math.random() * 0.34));
        }
        bursts.forEach(function (burst) {
          burst.life -= 0.014;
          burst.parts.forEach(function (part) {
            part.x += part.vx;
            part.y += part.vy;
            part.vy += 0.035;
            part.vx *= 0.985;
            part.vy *= 0.985;
            ctx.globalAlpha = Math.max(0, burst.life) * 0.82;
            ctx.strokeStyle = part.color;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(part.x, part.y);
            ctx.lineTo(part.x - part.vx * 2.2, part.y - part.vy * 2.2);
            ctx.stroke();
          });
        });
        bursts = bursts.filter(function (burst) { return burst.life > 0; });
        ctx.globalAlpha = 1;
      }
    }
    function loop(now) {
      if (!running) return;
      if (!document.hidden && now - last >= 33) {
        draw(now, false);
        last = now;
      }
      raf = requestAnimationFrame(loop);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    if (!reduceMotion) raf = requestAnimationFrame(loop);
    canvasController = {
      destroy: function () {
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        if (canvas && canvas.parentNode) canvas.remove();
      }
    };
  }
  function drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size * 1.2, -size * 0.45, -size * 0.5, -size * 1.35, 0, -size * 0.42);
    ctx.bezierCurveTo(size * 0.5, -size * 1.35, size * 1.2, -size * 0.45, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }
  function tonePalette(config) {
    var tone = TONES[config.tone] || TONES.plain;
    return { accent: config.accent || tone.accent, accent2: config.accent2 || tone.accent2, soft: tone.soft, deep: tone.deep, ink: tone.ink, pageBg: tone.pageBg, pagePanel: tone.pagePanel };
  }

  /* ---------- Mini games ---------- */
  var MEMORY_ICONS = {
    christmas: ["🎄", "🎁", "⛄", "🔔", "⭐", "🦌", "🧦", "🍪"],
    "christmas-eve": ["✨", "🍎", "🔔", "🕯", "⭐", "🎁", "❄", "🎄"],
    "spring-festival": ["🧧", "🧨", "🏮", "🐉", "🍊", "🎆", "福", "春"],
    "lantern-festival": ["🏮", "🌕", "🧧", "✨", "🍡", "🎐", "福", "圆"],
    "mid-autumn": ["🌕", "🥮", "🐇", "🌼", "🏮", "✨", "桂", "圆"],
    "dragon-boat": ["🍙", "🐉", "🌿", "🛶", "≈", "🌊", "粽", "舟"],
    standard: ["✦", "✧", "❄", "✿", "☀", "☾", "❦", "♡"]
  };
  var RIDDLES = [
    { q: "身穿绿衣裳，肚里水汪汪，生的子儿多，个个黑脸膛。（打一水果）", options: ["西瓜", "苹果", "葡萄", "石榴"], answer: 0 },
    { q: "有时落在山腰，有时挂在树梢，有时像面圆镜，有时像把镰刀。（打一天体）", options: ["太阳", "月亮", "星星", "云朵"], answer: 1 },
    { q: "一个黑孩，从不开口，要是开口，掉出舌头。（打一食物）", options: ["瓜子", "糖果", "汤圆", "饺子"], answer: 0 },
    { q: "红公鸡，绿尾巴，身体钻到地底下，又甜又脆营养大。（打一蔬菜）", options: ["萝卜", "黄瓜", "西红柿", "白菜"], answer: 0 },
    { q: "千条线，万条线，掉到水里看不见。（打一自然现象）", options: ["雨", "雪", "风", "雾"], answer: 0 }
  ];
  function itemShape(ctx, item, x, y, r, palette) {
    var accent = palette.accent, accent2 = palette.accent2;
    ctx.save();
    ctx.translate(x, y);
    if (item === "gift" || item === "redpacket" || item === "giftbox") {
      ctx.fillStyle = item === "redpacket" ? "#df3c32" : accent;
      ctx.beginPath(); ctx.roundRect(-r, -r * 0.85, r * 2, r * 1.75, r * 0.22); ctx.fill();
      ctx.strokeStyle = "#ffe5a7"; ctx.lineWidth = Math.max(2, r * 0.16);
      ctx.beginPath(); ctx.moveTo(0, -r * 0.85); ctx.lineTo(0, r * 0.9); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
      ctx.fillStyle = "#ffe5a7"; ctx.beginPath(); ctx.arc(0, -r * 0.85, r * 0.28, 0, Math.PI * 2); ctx.fill();
    } else if (item === "dumpling") {
      ctx.fillStyle = "#fff8ea"; ctx.strokeStyle = accent2; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, r * 0.2, r, Math.PI, Math.PI * 2); ctx.quadraticCurveTo(0, r * 0.85, -r, r * 0.2); ctx.fill(); ctx.stroke();
      for (var d = -2; d <= 2; d += 1) { ctx.beginPath(); ctx.moveTo(d * r * 0.28, -r * 0.62); ctx.lineTo(d * r * 0.24, -r * 0.2); ctx.stroke(); }
    } else if (item === "zongzi") {
      ctx.fillStyle = "#4b9f68"; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.92, r * 0.72); ctx.lineTo(-r * 0.92, r * 0.72); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d9efb4"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-r * 0.65, -r * 0.12); ctx.lineTo(r * 0.65, r * 0.28); ctx.stroke();
    } else if (item === "mooncake") {
      ctx.fillStyle = "#d89c44"; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffe6a7"; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#ffe6a7"; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
    } else if (item === "snow") {
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      for (var s = 0; s < 3; s += 1) { var a = (Math.PI / 3) * s; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
    } else if (item === "petal" || item === "flower") {
      ctx.fillStyle = accent; for (var f = 0; f < 5; f += 1) { var ang = (Math.PI * 2 * f) / 5 - Math.PI / 2; ctx.beginPath(); ctx.ellipse(Math.cos(ang) * r * 0.48, Math.sin(ang) * r * 0.48, r * 0.48, r * 0.31, ang, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = accent2; ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2); ctx.fill();
    } else if (item === "leaf" || item === "sprout" || item === "grain") {
      ctx.fillStyle = accent2; ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r, 0, 0, r); ctx.quadraticCurveTo(-r, 0, 0, -r); ctx.fill();
      ctx.strokeStyle = palette.ink; ctx.globalAlpha *= 0.35; ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(0, r * 0.9); ctx.stroke();
    } else if (item === "heart") {
      drawHeart(ctx, 0, 0, r * 0.95, accent, 1);
    } else if (item === "apple") {
      ctx.fillStyle = "#d9433f"; ctx.beginPath(); ctx.arc(0, r * 0.1, r * 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#55a06d"; ctx.beginPath(); ctx.ellipse(r * 0.35, -r * 0.8, r * 0.35, r * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
    } else if (item === "pumpkin") {
      ctx.fillStyle = "#ed7c2d"; ctx.beginPath(); ctx.ellipse(-r * 0.38, 0, r * 0.52, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.38, 0, r * 0.52, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r * 0.96, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5b7f37"; ctx.fillRect(-r * 0.1, -r * 1.15, r * 0.2, r * 0.35);
      ctx.fillStyle = "#331d1a"; ctx.beginPath(); ctx.moveTo(-r * 0.48, -r * 0.1); ctx.lineTo(-r * 0.18, -r * 0.36); ctx.lineTo(-r * 0.05, -r * 0.08); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.48, -r * 0.1); ctx.lineTo(r * 0.18, -r * 0.36); ctx.lineTo(r * 0.05, -r * 0.08); ctx.fill();
    } else if (item === "balloon") {
      ctx.fillStyle = accent; ctx.beginPath(); ctx.ellipse(0, -r * 0.18, r * 0.72, r * 0.92, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, r * 0.7); ctx.quadraticCurveTo(r * 0.2, r * 1.1, -r * 0.1, r * 1.55); ctx.stroke();
    } else if (item === "firework" || item === "star" || item === "firecracker") {
      ctx.strokeStyle = item === "firecracker" ? "#d9433f" : accent2; ctx.lineWidth = 2.4;
      for (var k = 0; k < 8; k += 1) { var aa = (Math.PI * 2 * k) / 8; ctx.beginPath(); ctx.moveTo(Math.cos(aa) * r * 0.3, Math.sin(aa) * r * 0.3); ctx.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); ctx.stroke(); }
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
    } else if (item === "book") {
      ctx.fillStyle = accent; ctx.fillRect(-r, -r * 0.75, r * 0.48, r * 1.5); ctx.fillRect(r * 0.05, -r * 0.75, r * 0.48, r * 1.5);
      ctx.fillStyle = "#fff5e1"; ctx.fillRect(-r * 0.36, -r * 0.62, r * 0.18, r * 1.24); ctx.fillRect(r * 0.18, -r * 0.62, r * 0.18, r * 1.24);
    } else if (item === "cloud") {
      ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath();
      ctx.arc(-r * 0.45, r * 0.1, r * 0.5, 0, Math.PI * 2); ctx.arc(0, -r * 0.15, r * 0.65, 0, Math.PI * 2); ctx.arc(r * 0.45, r * 0.1, r * 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (item === "candy") {
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r, -r * 0.48); ctx.lineTo(-r, r * 0.48); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.45, 0); ctx.lineTo(r, -r * 0.48); ctx.lineTo(r, r * 0.48); ctx.fill();
    } else if (item === "sun" || item === "watermelon") {
      if (item === "watermelon") {
        ctx.fillStyle = "#4d9e63"; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#eb5a57"; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#321e1e"; for (var w = 0; w < 5; w += 1) { var wa = w * 1.3; ctx.beginPath(); ctx.ellipse(Math.cos(wa) * r * 0.36, Math.sin(wa) * r * 0.36, 2, 3.5, wa, 0, Math.PI * 2); ctx.fill(); }
      } else {
        ctx.fillStyle = accent2; ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = accent2; ctx.lineWidth = 2; for (var q = 0; q < 8; q += 1) { var qa = (Math.PI * 2 * q) / 8; ctx.beginPath(); ctx.moveTo(Math.cos(qa) * r * 0.72, Math.sin(qa) * r * 0.72); ctx.lineTo(Math.cos(qa) * r, Math.sin(qa) * r); ctx.stroke(); }
      }
    } else {
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff8e8"; ctx.font = "bold " + Math.round(r * 0.75) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("福", 0, 1);
    }
    ctx.restore();
  }

  function createCatchGame(container, config, palette) {
    container.innerHTML = '<div class="festival-game-shell"><canvas class="fg-canvas" aria-label="' + escapeHtml(config.game.title) + '"></canvas><div class="fg-hud"><span>得分 <b data-score>0</b></span><span>时间 <b data-time>30</b>s</span></div><div class="fg-overlay"><b data-msg>' + escapeHtml(config.game.title) + '</b><span>' + escapeHtml(config.game.desc) + '</span><button type="button" class="fp-btn" data-start>开始游戏</button></div></div>';
    var canvas = container.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var scoreEl = container.querySelector("[data-score]");
    var timeEl = container.querySelector("[data-time]");
    var overlay = container.querySelector(".fg-overlay");
    var msgEl = container.querySelector("[data-msg]");
    var startBtn = container.querySelector("[data-start]");
    var width = 760, height = 420, playerX = 380, keys = { left: false, right: false };
    var drops = [], score = 0, timeLeft = 30, playing = false, raf = 0, last = 0, spawnAt = 0, endAt = 0, destroyed = false;
    var item = config.game.item || config.motif;
    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width || 760);
      height = Math.max(280, rect.height || 420);
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      playerX = Math.min(Math.max(60, playerX), width - 60);
    }
    function spawn() {
      drops.push({ x: 40 + Math.random() * (width - 80), y: -30, vy: 1.5 + Math.random() * 1.7 + (30 - timeLeft) * 0.03, r: 16 + Math.random() * 8, rot: Math.random() * 6, bad: Math.random() < 0.14 });
    }
    function finish(win) {
      playing = false;
      overlay.classList.remove("is-hidden");
      msgEl.textContent = "本轮收获 " + score + " 分";
      startBtn.textContent = "再玩一次";
    }
    function draw(now) {
      if (destroyed) return;
      ctx.clearRect(0, 0, width, height);
      var gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, palette.deep + "22"); gradient.addColorStop(1, palette.accent + "26");
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      if (playing) {
        if (keys.left) playerX -= 7;
        if (keys.right) playerX += 7;
        playerX = Math.min(Math.max(54, playerX), width - 54);
        if (now >= spawnAt) { spawnAt = now + 480 + Math.random() * 360; spawn(); }
        for (var i = drops.length - 1; i >= 0; i -= 1) {
          var drop = drops[i];
          drop.y += drop.vy;
          drop.rot += 0.018;
          itemShape(ctx, drop.bad ? "coal" : item, drop.x, drop.y, drop.r, palette);
          if (drop.bad) { ctx.fillStyle = "#392c31"; ctx.beginPath(); ctx.arc(drop.x, drop.y, drop.r * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#ffcf70"; ctx.beginPath(); ctx.arc(drop.x - 5, drop.y - 3, 2, 0, Math.PI * 2); ctx.arc(drop.x + 5, drop.y - 3, 2, 0, Math.PI * 2); ctx.fill(); }
          if (drop.y > height - 72 && Math.abs(drop.x - playerX) < 62) {
            score += drop.bad ? -5 : 10;
            if (score < 0) score = 0;
            scoreEl.textContent = score;
            drops.splice(i, 1);
          } else if (drop.y > height + 30) drops.splice(i, 1);
        }
        timeLeft = Math.max(0, (endAt - now) / 1000);
        timeEl.textContent = Math.ceil(timeLeft);
        if (now >= endAt) finish(score >= 60);
      }
      var px = playerX, py = height - 42;
      ctx.save();
      ctx.fillStyle = palette.accent;
      ctx.beginPath(); ctx.roundRect(px - 50, py - 8, 100, 42, 18); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.32)";
      ctx.beginPath(); ctx.ellipse(px, py - 8, 46, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = palette.accent2; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py + 15, 50, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.restore();
      raf = requestAnimationFrame(draw);
    }
    function start() {
      resize();
      score = 0; timeLeft = 30; drops = []; playing = true;
      scoreEl.textContent = "0"; timeEl.textContent = "30";
      overlay.classList.add("is-hidden");
      var now = performance.now();
      spawnAt = now + 300; endAt = now + 30000; last = now;
    }
    function pointer(event) {
      var rect = canvas.getBoundingClientRect();
      var clientX = event.touches ? event.touches[0].clientX : event.clientX;
      playerX = clientX - rect.left;
      if (!playing) start();
      event.preventDefault();
    }
    function keydown(event) {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") keys.left = true;
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") keys.right = true;
    }
    function keyup(event) {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") keys.left = false;
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") keys.right = false;
    }
    startBtn.addEventListener("click", start);
    canvas.addEventListener("pointermove", pointer);
    canvas.addEventListener("pointerdown", pointer);
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    resize();
    raf = requestAnimationFrame(draw);
    return function () {
      destroyed = true; cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", pointer); canvas.removeEventListener("pointerdown", pointer);
      window.removeEventListener("keydown", keydown); window.removeEventListener("keyup", keyup);
    };
  }

  function createTargetGame(container, config, palette) {
    container.innerHTML = '<div class="festival-game-shell"><canvas class="fg-canvas" aria-label="' + escapeHtml(config.game.title) + '"></canvas><div class="fg-hud"><span>得分 <b data-score>0</b></span><span>时间 <b data-time>30</b>s</span></div><div class="fg-overlay"><b data-msg>' + escapeHtml(config.game.title) + '</b><span>' + escapeHtml(config.game.desc) + '</span><button type="button" class="fp-btn" data-start>开始游戏</button></div></div>';
    var canvas = container.querySelector("canvas"), ctx = canvas.getContext("2d");
    var scoreEl = container.querySelector("[data-score]"), timeEl = container.querySelector("[data-time]");
    var overlay = container.querySelector(".fg-overlay"), msgEl = container.querySelector("[data-msg]"), startBtn = container.querySelector("[data-start]");
    var width = 760, height = 420, targets = [], score = 0, timeLeft = 30, playing = false, raf = 0, spawnAt = 0, endAt = 0, destroyed = false;
    var item = config.game.item || "firework";
    function resize() {
      var rect = canvas.getBoundingClientRect(); width = Math.max(300, rect.width || 760); height = Math.max(280, rect.height || 420);
      var dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn() {
      var bad = Math.random() < 0.18;
      targets.push({ x: 50 + Math.random() * (width - 100), y: height + 30, vy: -(1.2 + Math.random() * 1.8), r: 19 + Math.random() * 10, t: 0, bad: bad, phase: Math.random() * 6 });
    }
    function finish() {
      playing = false; overlay.classList.remove("is-hidden"); msgEl.textContent = "本轮收获 " + score + " 分"; startBtn.textContent = "再玩一次";
    }
    function draw(now) {
      if (destroyed) return;
      ctx.clearRect(0, 0, width, height);
      var gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, palette.deep + "cc"); gradient.addColorStop(1, "#07111ecc");
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      for (var i = 0; i < 26; i += 1) { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(now * 0.001 + i); ctx.fillStyle = "#fff8e2"; ctx.beginPath(); ctx.arc((i * 97) % width, (i * 53) % (height * 0.6), 1, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (playing) {
        if (now >= spawnAt) { spawnAt = now + 430 + Math.random() * 250; spawn(); }
        for (var n = targets.length - 1; n >= 0; n -= 1) {
          var target = targets[n]; target.t += 1; target.y += target.vy; target.x += Math.sin(target.t * 0.04 + target.phase) * 0.9;
          ctx.save(); ctx.globalAlpha = 0.92;
          if (target.bad) { ctx.fillStyle = "#25253f"; ctx.beginPath(); ctx.arc(target.x, target.y, target.r * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(target.x - 6, target.y - 3, 3, 0, Math.PI * 2); ctx.arc(target.x + 6, target.y - 3, 3, 0, Math.PI * 2); ctx.fill(); }
          else itemShape(ctx, item, target.x, target.y, target.r, palette);
          ctx.restore();
          if (target.y < -40) targets.splice(n, 1);
        }
        timeLeft = Math.max(0, (endAt - now) / 1000); timeEl.textContent = Math.ceil(timeLeft);
        if (now >= endAt) finish();
      }
      raf = requestAnimationFrame(draw);
    }
    function click(event) {
      if (!playing) { start(); return; }
      var rect = canvas.getBoundingClientRect(), x = event.clientX - rect.left, y = event.clientY - rect.top;
      for (var i = targets.length - 1; i >= 0; i -= 1) {
        var target = targets[i];
        if (Math.hypot(x - target.x, y - target.y) < target.r + 8) {
          score += target.bad ? -5 : 10; if (score < 0) score = 0; scoreEl.textContent = score; targets.splice(i, 1); break;
        }
      }
    }
    function start() {
      resize(); score = 0; targets = []; playing = true; overlay.classList.add("is-hidden"); scoreEl.textContent = "0"; timeEl.textContent = "30";
      var now = performance.now(); spawnAt = now + 250; endAt = now + 30000;
    }
    startBtn.addEventListener("click", start); canvas.addEventListener("pointerdown", click);
    resize(); raf = requestAnimationFrame(draw);
    return function () { destroyed = true; cancelAnimationFrame(raf); canvas.removeEventListener("pointerdown", click); };
  }

  function createMemoryGame(container, config, palette) {
    var icons = MEMORY_ICONS[config.id] || MEMORY_ICONS[config.tone] || MEMORY_ICONS.standard;
    var deck = icons.concat(icons).map(function (glyph, index) { return { glyph: glyph, index: index, matched: false }; }).sort(function () { return Math.random() - 0.5; });
    container.innerHTML = '<div class="festival-memory"><div class="fm-status"><span>已配对 <b data-matched>0</b>/8</span><span>步数 <b data-moves>0</b></span><span>时间 <b data-time>0</b>s</span></div><div class="fm-grid" role="grid">' + deck.map(function (card, index) { return '<button type="button" class="fm-card" data-card="' + index + '" aria-label="翻开卡片"><span class="fm-back">✦</span><span class="fm-face">' + card.glyph + "</span></button>"; }).join("") + '</div><div class="fm-win" hidden><b>全部配对完成！</b><span data-win-text></span><button type="button" class="fp-btn" data-reset>再玩一次</button></div></div>';
    var grid = container.querySelector(".fm-grid"), matchedEl = container.querySelector("[data-matched]"), movesEl = container.querySelector("[data-moves]"), timeEl = container.querySelector("[data-time]"), winEl = container.querySelector(".fm-win"), winText = container.querySelector("[data-win-text]"), reset = container.querySelector("[data-reset]");
    var open = [], matched = 0, moves = 0, lock = false, startAt = Date.now(), timer = 0, destroyed = false;
    function updateTimer() { if (!destroyed && matched < 8) timeEl.textContent = Math.floor((Date.now() - startAt) / 1000); }
    timer = setInterval(updateTimer, 500);
    function resetGame() {
      deck.sort(function () { return Math.random() - 0.5; });
      open = []; matched = 0; moves = 0; lock = false; startAt = Date.now();
      matchedEl.textContent = "0"; movesEl.textContent = "0"; timeEl.textContent = "0"; winEl.hidden = true;
      Array.prototype.forEach.call(grid.children, function (button, index) { button.classList.remove("is-open", "is-matched"); button.querySelector(".fm-face").textContent = deck[index].glyph; button.disabled = false; });
    }
    function flip(event) {
      var button = event.target.closest(".fm-card");
      if (!button || lock || button.classList.contains("is-matched") || button.classList.contains("is-open")) return;
      var index = Number(button.dataset.card);
      button.classList.add("is-open");
      open.push({ button: button, index: index });
      if (open.length === 2) {
        moves += 1; movesEl.textContent = moves; lock = true;
        var a = open[0], b = open[1];
        if (deck[a.index].glyph === deck[b.index].glyph) {
          setTimeout(function () {
            a.button.classList.add("is-matched"); b.button.classList.add("is-matched"); a.button.disabled = true; b.button.disabled = true;
            matched += 1; matchedEl.textContent = matched; open = []; lock = false;
            if (matched === 8) { winEl.hidden = false; winText.textContent = "用了 " + moves + " 步，记忆力和好运都在线！"; }
          }, 220);
        } else {
          setTimeout(function () { a.button.classList.remove("is-open"); b.button.classList.remove("is-open"); open = []; lock = false; }, 520);
        }
      }
    }
    grid.addEventListener("click", flip); reset.addEventListener("click", resetGame);
    return function () { destroyed = true; clearInterval(timer); grid.removeEventListener("click", flip); };
  }

  function createRiddleGame(container, config, palette) {
    var index = 0, score = 0;
    container.innerHTML = '<div class="festival-riddle"><div class="fr-head"><span>第 <b data-step>1</b>/5 题</span><span>答对 <b data-score>0</b> 题</span></div><article class="fr-card"><small>灯谜</small><h3 data-question></h3><div class="fr-options" data-options></div><p class="fr-feedback" data-feedback></p></article></div>';
    var stepEl = container.querySelector("[data-step]"), scoreEl = container.querySelector("[data-score]"), qEl = container.querySelector("[data-question]"), optEl = container.querySelector("[data-options]"), fbEl = container.querySelector("[data-feedback]");
    function render() {
      var row = RIDDLES[index]; stepEl.textContent = index + 1; scoreEl.textContent = score; qEl.textContent = row.q; fbEl.textContent = "";
      optEl.innerHTML = row.options.map(function (option, idx) { return '<button type="button" data-option="' + idx + '">' + escapeHtml(option) + "</button>"; }).join("");
    }
    function choose(event) {
      var button = event.target.closest("[data-option]"); if (!button || button.disabled) return;
      var row = RIDDLES[index]; var chosen = Number(button.dataset.option);
      Array.prototype.forEach.call(optEl.children, function (item, idx) { item.disabled = true; if (idx === row.answer) item.classList.add("is-right"); else if (idx === chosen) item.classList.add("is-wrong"); });
      if (chosen === row.answer) { score += 1; scoreEl.textContent = score; fbEl.textContent = "答对啦！福气 +1 ✦"; fbEl.className = "fr-feedback is-right"; }
      else { fbEl.textContent = "差一点，正确答案是「" + row.options[row.answer] + "」"; fbEl.className = "fr-feedback is-wrong"; }
      setTimeout(function () {
        if (index < RIDDLES.length - 1) { index += 1; render(); }
        else { optEl.innerHTML = '<div class="fr-done"><b>五题完成，答对 ' + score + ' 题！</b><span>愿灯谜里的好彩头都属于你。</span><button type="button" class="fp-btn" data-restart>再猜一轮</button></div>'; }
      }, 900);
    }
    container.addEventListener("click", function (event) { if (event.target.closest("[data-restart]")) { index = 0; score = 0; render(); } });
    optEl.addEventListener("click", choose);
    render();
    return function () {};
  }

  /* ---------- Wish slips ---------- */
  function mountWish(container, config, palette) {
    var wishes = config.wishes && config.wishes.length ? config.wishes : [config.message];
    var last = -1;
    container.innerHTML = [
      '<div class="festival-wish">',
      '<div class="fw-tube" aria-hidden="true"><span class="fw-tube-mouth"></span><span class="fw-tube-body"></span><i class="fw-stick fw-stick--1"></i><i class="fw-stick fw-stick--2"></i><i class="fw-stick fw-stick--3"></i></div>',
      '<div class="fw-copy"><p class="fp-kicker">' + escapeHtml(config.name) + ' · 祝福签</p><h3>' + escapeHtml(config.wishTitle) + '</h3><p>摇一摇签筒，抽一支专属祝福。把签文复制下来，也可以把这份好运分享给朋友。</p></div>',
      '<div class="fw-slip-wrap"><article class="fw-slip" data-slip><span class="fw-seal">吉</span><small data-slip-kicker>' + escapeHtml(config.name) + ' · 第 -- 签</small><strong data-slip-text>点击下方按钮，抽取今天的祝福。</strong><i data-slip-mark>✦</i></article></div>',
      '<div class="fw-actions"><button type="button" class="fp-btn" data-draw>抽一支祝福签</button><button type="button" class="fp-btn fp-btn--ghost" data-copy-wish disabled>复制签文</button></div>',
      '</div>'
    ].join("");
    var slip = container.querySelector("[data-slip]"), textEl = container.querySelector("[data-slip-text]"), kickerEl = container.querySelector("[data-slip-kicker]"), drawBtn = container.querySelector("[data-draw]"), copyBtn = container.querySelector("[data-copy-wish]");
    var current = "";
    function draw() {
      var next = Math.floor(Math.random() * wishes.length);
      if (wishes.length > 1 && next === last) next = (next + 1) % wishes.length;
      last = next; current = wishes[next];
      slip.classList.remove("is-revealed"); void slip.offsetWidth; slip.classList.add("is-revealed");
      var number = String(8 + Math.floor(Math.random() * 88)).padStart(2, "0");
      kickerEl.textContent = config.name + " · 第 " + number + " 签";
      textEl.textContent = current;
      copyBtn.disabled = false;
      drawBtn.textContent = "再抽一签";
    }
    drawBtn.addEventListener("click", draw);
    copyBtn.addEventListener("click", function () { if (current) { copyText(current + " —— " + config.name + " · " + config.wishTitle, "签文已复制，好运也一起带走"); } });
    return function () {};
  }

  /* ---------- Creative interactive scenes ---------- */
  function createChristmasTreeScene(container, config, palette) {
    container.innerHTML = '<div class="festival-creative festival-creative--tree"><div class="fc-aurora" aria-hidden="true"></div><div class="fc-snow" aria-hidden="true"></div><div class="fc-tree-stage"><div class="fc-tree-star" data-star role="button" tabindex="0" aria-label="点亮树顶星星">★</div><div class="fc-tree"><i class="tier t1"></i><i class="tier t2"></i><i class="tier t3"></i><i class="trunk"></i><span class="fc-bulb b1"></span><span class="fc-bulb b2"></span><span class="fc-bulb b3"></span><span class="fc-bulb b4"></span><span class="fc-bulb b5"></span><span class="fc-bulb b6"></span><span class="fc-bulb b7"></span></div><div class="fc-gifts"><i></i><i></i><i></i></div></div><div class="fc-panel"><p class="fp-kicker">' + escapeHtml(config.name) + " · 创意界面</p><h3>" + escapeHtml(config.creative.title) + "</h3><p>" + escapeHtml(config.creative.desc) + '</p><label class="fc-wish-input"><span>挂一个心愿到树上</span><input type="text" maxlength="28" placeholder="例如：平安喜乐，万事胜意" data-tree-wish><button type="button" class="fp-btn" data-add-wish>挂上去</button></label><div class="fc-tags" data-wish-tags></div><div class="fc-actions"><button type="button" class="fp-btn fp-btn--ghost" data-toggle-snow>暂停 / 继续飘雪</button><button type="button" class="fp-btn fp-btn--ghost" data-copy-wish>复制祝福</button></div></div></div>';
    var tree = container.querySelector(".festival-creative"), star = container.querySelector("[data-star]"), snow = container.querySelector(".fc-snow"), tags = container.querySelector("[data-wish-tags]"), input = container.querySelector("[data-tree-wish]"), add = container.querySelector("[data-add-wish]"), toggle = container.querySelector("[data-toggle-snow]"), copy = container.querySelector("[data-copy-wish]");
    var snowOn = true, defaultWishes = ["平安喜乐", "得偿所愿", "被爱包围", "好运常在"];
    defaultWishes.forEach(function (text, index) { var tag = document.createElement("span"); tag.textContent = text; tag.style.setProperty("--i", index); tags.appendChild(tag); });
    function addWish() {
      var value = input.value.trim(); if (!value) { input.focus(); return; }
      var tag = document.createElement("span"); tag.textContent = value; tag.style.setProperty("--i", tags.children.length); tags.appendChild(tag); input.value = "";
      showToast("心愿已挂上圣诞树");
    }
    star.addEventListener("click", function () { tree.classList.toggle("is-lit"); showToast(tree.classList.contains("is-lit") ? "圣诞树亮起来啦" : "灯光暂时暗下"); });
    star.addEventListener("keydown", function (event) { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); star.click(); } });
    add.addEventListener("click", addWish);
    input.addEventListener("keydown", function (event) { if (event.key === "Enter") addWish(); });
    toggle.addEventListener("click", function () { snowOn = !snowOn; snow.classList.toggle("is-paused", !snowOn); });
    copy.addEventListener("click", function () { copyText("圣诞快乐！" + Array.prototype.slice.call(tags.children).map(function (item) { return item.textContent; }).join(" · "), "圣诞祝福已复制"); });
  }

  function createSeasonScene(container, config, palette) {
    container.innerHTML = '<div class="festival-creative festival-creative--season" data-season-scene><canvas class="fc-canvas" aria-label="' + escapeHtml(config.creative.title) + '"></canvas><div class="fc-panel fc-panel--floating"><p class="fp-kicker">' + escapeHtml(config.name) + " · 创意界面</p><h3>" + escapeHtml(config.creative.title) + "</h3><p>" + escapeHtml(config.creative.desc) + '</p><div class="fc-actions"><button type="button" class="fp-btn" data-burst>撒下一把' + escapeHtml(config.name) + '元素</button><button type="button" class="fp-btn fp-btn--ghost" data-toggle-time>切换日 / 夜</button><button type="button" class="fp-btn fp-btn--ghost" data-copy-wish>复制祝福</button></div></div></div>';
    var canvas = container.querySelector("canvas"), ctx = canvas.getContext("2d"), scene = container.querySelector("[data-season-scene]"), burstBtn = container.querySelector("[data-burst]"), timeBtn = container.querySelector("[data-toggle-time]"), copy = container.querySelector("[data-copy-wish]");
    var width = 760, height = 440, dpr = 1, night = false, particles = [], raf = 0, running = true, destroyed = false, item = config.game.item || config.motif;
    var colors = [palette.accent, palette.accent2, "#ffe2a8", "#ffffff"];
    function resize() { var rect = canvas.getBoundingClientRect(); width = Math.max(300, rect.width || 760); height = Math.max(280, rect.height || 440); dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function addParticles(x, y, amount) {
      for (var i = 0; i < amount; i += 1) {
        particles.push({ x: x + (Math.random() - 0.5) * 120, y: y + (Math.random() - 0.5) * 80, vx: (Math.random() - 0.5) * 2.4, vy: -1 - Math.random() * 2.2, r: 5 + Math.random() * 9, life: 1, rot: Math.random() * 6, color: colors[Math.floor(Math.random() * colors.length)] });
      }
      if (particles.length > 160) particles.splice(0, particles.length - 160);
    }
    function draw(now) {
      if (destroyed) return;
      ctx.clearRect(0, 0, width, height);
      var sky = ctx.createLinearGradient(0, 0, 0, height);
      if (night) { sky.addColorStop(0, "#071221"); sky.addColorStop(1, palette.deep + "ee"); }
      else { sky.addColorStop(0, palette.soft); sky.addColorStop(1, palette.accent + "44"); }
      ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
      if (night) { for (var s = 0; s < 40; s += 1) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(now * 0.001 + s); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc((s * 83) % width, (s * 47) % (height * 0.7), 1.1, 0, Math.PI * 2); ctx.fill(); } }
      else { ctx.globalAlpha = 0.72; ctx.fillStyle = "#fff7d4"; ctx.beginPath(); ctx.arc(width * 0.82, height * 0.2, 32, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      var ground = ctx.createLinearGradient(0, height * 0.76, 0, height);
      ground.addColorStop(0, palette.accent2 + "55"); ground.addColorStop(1, palette.deep + "bb");
      ctx.fillStyle = ground; ctx.beginPath(); ctx.moveTo(0, height * 0.78); ctx.quadraticCurveTo(width * 0.28, height * 0.68, width * 0.52, height * 0.8); ctx.quadraticCurveTo(width * 0.78, height * 0.86, width, height * 0.72); ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.fill();
      particles.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.018; p.vx *= 0.992; p.life -= 0.008; p.rot += 0.025;
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (item === "snow" || config.tone === "winter") { ctx.strokeStyle = p.color; ctx.lineWidth = 2; for (var k = 0; k < 3; k += 1) { var a = (Math.PI / 3) * k; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * p.r, -Math.sin(a) * p.r); ctx.lineTo(Math.cos(a) * p.r, Math.sin(a) * p.r); ctx.stroke(); } }
        else if (item === "leaf" || config.tone === "autumn") { ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.quadraticCurveTo(p.r, 0, 0, p.r); ctx.quadraticCurveTo(-p.r, 0, 0, -p.r); ctx.fill(); }
        else if (item === "heart" || config.tone === "romance") { drawHeart(ctx, 0, 0, p.r * 0.7, p.color, 1); }
        else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      });
      particles = particles.filter(function (p) { return p.life > 0 && p.y < height + 30; });
      if (now > 0 && Math.random() < 0.035) addParticles(Math.random() * width, Math.random() * height * 0.6, 1);
      raf = requestAnimationFrame(draw);
    }
    function point(event) { var rect = canvas.getBoundingClientRect(); addParticles(event.clientX - rect.left, event.clientY - rect.top, 18); }
    burstBtn.addEventListener("click", function () { addParticles(width * 0.5, height * 0.45, 42); });
    timeBtn.addEventListener("click", function () { night = !night; scene.classList.toggle("is-night", night); });
    copy.addEventListener("click", function () { copyText(config.name + "：" + config.message, "祝福已复制"); });
    canvas.addEventListener("pointerdown", point);
    resize(); raf = requestAnimationFrame(draw);
    return function () { destroyed = true; cancelAnimationFrame(raf); canvas.removeEventListener("pointerdown", point); };
  }

  function createFireworksScene(container, config, palette) {
    container.innerHTML = '<div class="festival-creative festival-creative--fireworks" data-fireworks-scene><canvas class="fc-canvas" aria-label="' + escapeHtml(config.creative.title) + '"></canvas><div class="fc-panel fc-panel--floating"><p class="fp-kicker">' + escapeHtml(config.name) + " · 创意界面</p><h3>" + escapeHtml(config.creative.title) + "</h3><p>" + escapeHtml(config.creative.desc) + '</p><div class="fc-actions"><button type="button" class="fp-btn" data-launch>放一束烟花</button><button type="button" class="fp-btn fp-btn--ghost" data-copy-wish>复制祝福</button></div></div></div>';
    var canvas = container.querySelector("canvas"), ctx = canvas.getContext("2d"), launchBtn = container.querySelector("[data-launch]"), copy = container.querySelector("[data-copy-wish]");
    var width = 760, height = 440, dpr = 1, bursts = [], raf = 0, running = true, destroyed = false, lastAuto = 0;
    var colors = [palette.accent, palette.accent2, "#ffdf7e", "#84d8ff", "#ff8fa7", "#ffffff"];
    function resize() { var rect = canvas.getBoundingClientRect(); width = Math.max(300, rect.width || 760); height = Math.max(280, rect.height || 440); dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function launch(x, y) {
      x = x == null ? width * (0.2 + Math.random() * 0.6) : x;
      y = y == null ? height * (0.12 + Math.random() * 0.35) : y;
      var color = colors[Math.floor(Math.random() * colors.length)];
      var parts = [];
      for (var i = 0; i < 42; i += 1) { var a = (Math.PI * 2 * i) / 42; var speed = 1.2 + Math.random() * 3.6; parts.push({ x: x, y: y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, color: i % 3 === 0 ? "#ffffff" : color }); }
      bursts.push({ parts: parts, x: x, y: y, age: 0 });
      if (bursts.length > 8) bursts.shift();
    }
    function draw(now) {
      if (destroyed) return;
      ctx.clearRect(0, 0, width, height);
      var bg = ctx.createLinearGradient(0, 0, 0, height); bg.addColorStop(0, "#050c1a"); bg.addColorStop(0.7, palette.deep + "cc"); bg.addColorStop(1, "#10131c");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
      for (var s = 0; s < 42; s += 1) { ctx.globalAlpha = 0.25 + 0.3 * Math.sin(now * 0.001 + s); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc((s * 73) % width, (s * 41) % (height * 0.7), 1, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (now - lastAuto > 1300 && !reduceMotion) { lastAuto = now; launch(); }
      bursts.forEach(function (burst) {
        burst.age += 0.016;
        burst.parts.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.042; p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.013; ctx.globalAlpha = Math.max(0, p.life) * 0.9; ctx.strokeStyle = p.color; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 2.3, p.y - p.vy * 2.3); ctx.stroke(); });
      });
      bursts = bursts.filter(function (burst) { return burst.age < 2.4; });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    function point(event) { var rect = canvas.getBoundingClientRect(); launch(event.clientX - rect.left, event.clientY - rect.top); }
    launchBtn.addEventListener("click", function () { launch(); });
    copy.addEventListener("click", function () { copyText(config.name + "：" + config.message, "祝福已复制"); });
    canvas.addEventListener("pointerdown", point);
    resize(); launch(); launch(); raf = requestAnimationFrame(draw);
    return function () { destroyed = true; cancelAnimationFrame(raf); canvas.removeEventListener("pointerdown", point); };
  }

  function createWinterScene(container, config, palette) {
    container.innerHTML = '<div class="festival-creative festival-creative--winter"><div class="fc-window"><span class="fc-lamp" data-lamp role="button" tabindex="0" aria-label="点亮窗灯">✦</span><div class="fc-table-scene"><span class="fc-person p1"></span><span class="fc-person p2"></span><span class="fc-person p3"></span><span class="fc-table"></span><span class="fc-bowl b1"></span><span class="fc-bowl b2"></span><span class="fc-bowl b3"></span><i class="fc-steam s1"></i><i class="fc-steam s2"></i><i class="fc-steam s3"></i></div></div><div class="fc-panel"><p class="fp-kicker">' + escapeHtml(config.name) + " · 创意界面</p><h3>" + escapeHtml(config.creative.title) + "</h3><p>" + escapeHtml(config.creative.desc) + '</p><div class="fc-actions"><button type="button" class="fp-btn" data-add-dumpling>再添一只饺子</button><button type="button" class="fp-btn fp-btn--ghost" data-copy-wish>复制祝福</button></div><div class="fc-count">桌上已有 <b data-dumplings>6</b> 只热饺子</div></div></div>';
    var wrap = container.querySelector(".festival-creative"), lamp = container.querySelector("[data-lamp]"), add = container.querySelector("[data-add-dumpling]"), count = container.querySelector("[data-dumplings]"), copy = container.querySelector("[data-copy-wish]");
    var dumplings = 6;
    lamp.addEventListener("click", function () { wrap.classList.toggle("is-lit"); showToast(wrap.classList.contains("is-lit") ? "窗灯亮起来啦，屋里更暖了" : "窗灯暂时暗下"); });
    lamp.addEventListener("keydown", function (event) { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); lamp.click(); } });
    add.addEventListener("click", function () { dumplings += 1; count.textContent = dumplings; showToast("热腾腾的饺子 +1"); });
    copy.addEventListener("click", function () { copyText("冬至快乐！愿你三冬暖，春不寒，团团圆圆吃饺子。", "冬至祝福已复制"); });
  }

  function createLanternScene(container, config, palette) {
    container.innerHTML = '<div class="festival-creative festival-creative--lantern"><div class="fc-lantern-gallery" data-gallery>' + Array.from({ length: 6 }, function (_, index) { return '<button type="button" class="fc-paper-lantern" data-lantern="' + index + '"><i></i><span>' + (index % 2 === 0 ? "福" : "圆") + "</span></button>"; }).join("") + '</div><div class="fc-panel"><p class="fp-kicker">' + escapeHtml(config.name) + " · 创意界面</p><h3>" + escapeHtml(config.creative.title) + "</h3><p>" + escapeHtml(config.creative.desc) + '</p><div class="fc-actions"><button type="button" class="fp-btn" data-light-all>点亮全部花灯</button><button type="button" class="fp-btn fp-btn--ghost" data-copy-wish>复制祝福</button></div></div></div>';
    var gallery = container.querySelector("[data-gallery]"), lightAll = container.querySelector("[data-light-all]"), copy = container.querySelector("[data-copy-wish]");
    gallery.addEventListener("click", function (event) { var item = event.target.closest("[data-lantern]"); if (item) { item.classList.toggle("is-lit"); } });
    lightAll.addEventListener("click", function () { Array.prototype.forEach.call(gallery.children, function (item, index) { setTimeout(function () { item.classList.add("is-lit"); }, index * 110); }); });
    copy.addEventListener("click", function () { copyText(config.name + "：" + config.message, "祝福已复制"); });
  }

  function createGenericCreative(container, config, palette) {
    container.innerHTML = '<div class="festival-creative festival-creative--default"><div class="fc-default-art" aria-hidden="true"><span class="fc-sun"></span><span class="fc-hill h1"></span><span class="fc-hill h2"></span><span class="fc-float f1">' + escapeHtml(config.glyph || "✦") + '</span><span class="fc-float f2">' + escapeHtml(config.glyph || "✦") + '</span><span class="fc-float f3">' + escapeHtml(config.glyph || "✦") + "</span></div><div class=\"fc-panel\"><p class=\"fp-kicker\">" + escapeHtml(config.name) + " · 创意界面</p><h3>" + escapeHtml(config.creative.title) + "</h3><p>" + escapeHtml(config.creative.desc) + '</p><div class="fc-actions"><button type="button" class="fp-btn" data-toggle-glow>点亮画卷</button><button type="button" class="fp-btn fp-btn--ghost" data-copy-wish>复制祝福</button></div></div></div>';
    var wrap = container.querySelector(".festival-creative"), toggle = container.querySelector("[data-toggle-glow]"), copy = container.querySelector("[data-copy-wish]");
    toggle.addEventListener("click", function () { wrap.classList.toggle("is-lit"); showToast(wrap.classList.contains("is-lit") ? "画卷亮起来了" : "画卷回到安静模式"); });
    copy.addEventListener("click", function () { copyText(config.name + "：" + config.message, "祝福已复制"); });
  }

  function mountCreative(container, config, palette) {
    if (window.HUAFestivalExperience && typeof window.HUAFestivalExperience.mountCreative === "function") {
      return window.HUAFestivalExperience.mountCreative(container, config, palette) || null;
    }
    var kind = config.creative && config.creative.kind ? config.creative.kind : "default";
    if (kind === "christmas" || (config.motif === "christmas" && kind !== "winter-solstice")) return createChristmasTreeScene(container, config, palette);
    if (kind === "winter-solstice" || kind === "winter") return createWinterScene(container, config, palette);
    if (kind === "fireworks") return createFireworksScene(container, config, palette);
    if (kind === "lanterns" || kind === "lantern") return createLanternScene(container, config, palette);
    if (kind === "season") return createSeasonScene(container, config, palette);
    if (kind === "balloons" || kind === "halloween" || kind === "mid-autumn" || kind === "dragon-boat" || kind === "qixi") return createSeasonScene(container, config, palette);
    return createGenericCreative(container, config, palette);
  }

  function mountGame(container, config, palette) {
    if (window.HUAFestivalExperience && typeof window.HUAFestivalExperience.mountGame === "function") {
      return window.HUAFestivalExperience.mountGame(container, config, palette) || null;
    }
    var kind = config.game && config.game.kind ? config.game.kind : "catch";
    if (kind === "target") return createTargetGame(container, config, palette);
    if (kind === "memory") return createMemoryGame(container, config, palette);
    if (kind === "riddle") return createRiddleGame(container, config, palette);
    return createCatchGame(container, config, palette);
  }

  /* ---------- Modal and toy box interactions ---------- */
  function openModal(kind, config, stateValue) {
    var modal = document.getElementById("festivalModal");
    if (!modal) return;
    clearTimeout(modalCloseTimer);
    if (gameCleanup) { try { gameCleanup(); } catch (error) {} gameCleanup = null; }
    modalLastFocus = document.activeElement;
    currentModalKind = kind;
    var palette = tonePalette(config);
    var title = kind === "game" ? config.game.title : kind === "wish" ? config.wishTitle : config.creative.title;
    var kicker = kind === "game" ? "节日小游戏" : kind === "wish" ? "祝福签" : "创意界面";
    document.getElementById("festivalModalTitle").textContent = title;
    document.getElementById("festivalModalKicker").textContent = config.name + " · " + kicker;
    document.getElementById("festivalModalGlyph").textContent = config.glyph || "✦";
    var body = document.getElementById("festivalModalBody");
    body.innerHTML = "";
    var stage = document.createElement("div");
    stage.className = "festival-stage festival-stage--" + kind;
    body.appendChild(stage);
    var dialog = modal.querySelector(".festival-dialog");
    if (dialog) {
      dialog.classList.toggle("is-immersive", kind === "creative");
      dialog.classList.toggle("is-game", kind === "game");
    }
    if (kind === "game") gameCleanup = mountGame(stage, config, palette) || null;
    else if (kind === "wish") gameCleanup = mountWish(stage, config, palette) || null;
    else gameCleanup = mountCreative(stage, config, palette) || null;
    document.getElementById("festivalCopyLink").onclick = function () { copyText(standaloneUrl(kind, config, stateValue)); };
    document.getElementById("festivalOpenStandalone").href = standaloneUrl(kind, config, stateValue);
    modal.hidden = false;
    modal.classList.remove("is-open");
    void modal.offsetWidth;
    modal.classList.add("is-open");
    document.body.classList.add("festival-modal-open");
    setTimeout(function () { var dialog = modal.querySelector(".festival-dialog"); if (dialog) dialog.focus(); }, 20);
  }
  function closeModal() {
    var modal = document.getElementById("festivalModal");
    if (!modal || modal.hidden) return;
    if (gameCleanup) { try { gameCleanup(); } catch (error) {} gameCleanup = null; }
    var dialog = modal.querySelector(".festival-dialog");
    if (dialog) dialog.classList.remove("is-immersive", "is-game");
    modal.classList.remove("is-open");
    document.body.classList.remove("festival-modal-open");
    clearTimeout(modalCloseTimer);
    modalCloseTimer = setTimeout(function () { modal.hidden = true; }, 180);
    if (modalLastFocus && typeof modalLastFocus.focus === "function") modalLastFocus.focus({ preventScroll: true });
  }

  function applyTheme(config, secondary) {
    var tone = TONES[config.tone] || TONES.plain;
    var palette = tonePalette(config);
    root.setAttribute("data-festival", config.id);
    root.setAttribute("data-festival-kind", config.type || "holiday");
    root.setAttribute("data-festival-tone", config.tone || "plain");
    root.setAttribute("data-festival-motif", config.motif || "default");
    if (secondary && secondary.id !== config.id) {
      root.setAttribute("data-festival-secondary", secondary.id);
      root.setAttribute("data-festival-secondary-kind", secondary.type || "solar-term");
      root.setAttribute("data-festival-secondary-motif", secondary.motif || "default");
      root.style.setProperty("--fest-secondary-accent", secondary.accent || "#2b8a78");
      root.style.setProperty("--fest-secondary-accent-2", secondary.accent2 || "#ee9d62");
    } else {
      ["data-festival-secondary", "data-festival-secondary-kind", "data-festival-secondary-motif"].forEach(function (name) { root.removeAttribute(name); });
      root.style.removeProperty("--fest-secondary-accent");
      root.style.removeProperty("--fest-secondary-accent-2");
    }
    root.style.setProperty("--fest-accent", palette.accent);
    root.style.setProperty("--fest-accent-2", palette.accent2);
    root.style.setProperty("--fest-soft", palette.soft);
    root.style.setProperty("--fest-deep", palette.deep);
    root.style.setProperty("--fest-page-bg", tone.pageBg);
    root.style.setProperty("--fest-page-ink", tone.ink);
    root.style.setProperty("--fest-page-panel", tone.pagePanel);
  }
  function clearTheme() {
    ["data-festival", "data-festival-kind", "data-festival-tone", "data-festival-motif", "data-festival-secondary", "data-festival-secondary-kind", "data-festival-secondary-motif"].forEach(function (name) { root.removeAttribute(name); });
    root.style.removeProperty("--fest-secondary-accent");
    root.style.removeProperty("--fest-secondary-accent-2");
  }

  function renderTheme(stateValue, standaloneMode) {
    var config = stateValue.primary;
    if (!config && stateValue.next) config = stateValue.next.item;
    clearTimeout(blessingTimer);
    var previousBand = document.getElementById("festivalGroundBand");
    if (previousBand) previousBand.remove();
    if (canvasController) { canvasController.destroy(); canvasController = null; }
    if (gameCleanup) { try { gameCleanup(); } catch (error) {} gameCleanup = null; }
    closeModal();
    if (!config) {
      clearTheme();
      var emptyShell = document.getElementById("festivalRoot");
      if (emptyShell) emptyShell.innerHTML = "";
      return;
    }
    var previewOnly = !stateValue.primary && !standaloneMode;
    var shell = ensureRoot();
    if (previewOnly) {
      clearTheme();
      shell.innerHTML = buildToybox(config, stateValue);
      if (!document.getElementById("festivalModal")) shell.insertAdjacentHTML("beforeend", buildModal());
      bindChrome(config, stateValue, false);
      return;
    }
    var secondary = stateValue.secondary && stateValue.secondary.id !== config.id ? stateValue.secondary : null;
    applyTheme(config, secondary);
    shell.innerHTML = buildDecor(config, secondary);
    if (!standaloneMode) {
      shell.insertAdjacentHTML("beforeend", buildBlessing(config, secondary));
      shell.insertAdjacentHTML("beforeend", buildToybox(config, stateValue));
      if (!document.getElementById("festivalModal")) shell.insertAdjacentHTML("beforeend", buildModal());
      mountPortalGroundBand(config, secondary);
    }
    mountCanvas(config);
    bindChrome(config, stateValue, standaloneMode);
  }

  function bindToybox(config, stateValue) {
    var toybox = document.querySelector("[data-festival-toybox]");
    if (!toybox) return;
    var toggle = toybox.querySelector("[data-toybox-toggle]");
    if (toggle) toggle.addEventListener("click", function () {
      toyboxCollapsed = !toybox.classList.contains("is-collapsed");
      toybox.classList.toggle("is-collapsed", toyboxCollapsed);
      toggle.setAttribute("aria-expanded", String(!toyboxCollapsed));
      var caret = toggle.querySelector(".toybox-caret"); if (caret) caret.textContent = toyboxCollapsed ? "‹" : "›";
    });
    toybox.addEventListener("click", function (event) {
      var open = event.target.closest("[data-open-toy]");
      if (open) { openModal(open.dataset.openToy, config, stateValue); return; }
      var copy = event.target.closest("[data-copy-toy]");
      if (copy) { copyText(copy.dataset.url || standaloneUrl(copy.dataset.copyToy, config, stateValue)); }
    });
  }
  function bindChrome(config, stateValue, standaloneMode) {
    if (standaloneMode) return;
    bindToybox(config, stateValue);
    var blessing = document.querySelector("[data-festival-blessing]");
    if (blessing) {
      var closeBlessing = blessing.querySelector("[data-close-blessing]");
      var openToy = blessing.querySelector("[data-open-toybox]");
      if (closeBlessing) closeBlessing.addEventListener("click", function () { blessing.classList.add("is-hidden"); });
      if (openToy) openToy.addEventListener("click", function () {
        var toybox = document.querySelector("[data-festival-toybox]");
        if (toybox) { toyboxCollapsed = false; toybox.classList.remove("is-collapsed"); var toggle = toybox.querySelector("[data-toybox-toggle]"); if (toggle) { toggle.setAttribute("aria-expanded", "true"); var caret = toggle.querySelector(".toybox-caret"); if (caret) caret.textContent = "›"; } }
        blessing.classList.add("is-hidden");
      });
      clearTimeout(blessingTimer);
      if (!reduceMotion) blessingTimer = setTimeout(function () { blessing.classList.add("is-hidden"); }, 16000);
      positionBlessing();
    }
    if (!chromeLayoutBound) {
      chromeLayoutBound = true;
      window.addEventListener("resize", positionBlessing, { passive: true });
      var locateNotice = document.querySelector(".locate-notice");
      if (locateNotice && window.MutationObserver) {
        new MutationObserver(positionBlessing).observe(locateNotice, {
          attributes: true,
          attributeFilter: ["class", "style", "aria-hidden"]
        });
      }
      [120, 420, 1000, 2200].forEach(function (delay) { setTimeout(positionBlessing, delay); });
    }
    var modal = document.getElementById("festivalModal");
    if (modal && !modal.dataset.bound) {
      modal.dataset.bound = "1";
      modal.addEventListener("click", function (event) { if (event.target.closest("[data-festival-close]")) closeModal(); });
    }
    if (modal && !modalKeydownBound) {
      modalKeydownBound = true;
      document.addEventListener("keydown", function (event) { if (event.key === "Escape") closeModal(); });
    }
  }

  function positionBlessing() {
    if (blessingLayoutQueued) return;
    blessingLayoutQueued = true;
    requestAnimationFrame(function () {
      blessingLayoutQueued = false;
      var blessing = document.querySelector("[data-festival-blessing]");
      if (!blessing) return;
      var header = document.querySelector("header.site-head, header.hf-nav, #nav");
      var top = header ? header.getBoundingClientRect().bottom + 12 : 88;
      var notice = document.querySelector(".locate-notice.is-visible");
      if (notice) {
        var noticeRect = notice.getBoundingClientRect();
        if (noticeRect.height > 0 && noticeRect.bottom > 0) top = Math.max(top, noticeRect.bottom + 12);
      }
      blessing.style.top = Math.max(0, Math.round(top)) + "px";
    });
  }

  function mountPortalGroundBand(config, secondary) {
    if (!document.body.classList.contains("portal") || !config) return;
    var hero = document.querySelector(".portal-hero");
    var scene = document.querySelector(".festival-scene");
    if (!hero || !scene) return;
    var specs = [
      { selector: ".fx-family", name: "family", maxHeight: 148, maxWidth: 320 },
      { selector: ".fx-snowman", name: "snowman", maxHeight: 146, maxWidth: 140 },
      { selector: ".fx-reindeer", name: "reindeer", maxHeight: 132, maxWidth: 150 },
      { selector: ".fx-gifts", name: "gifts", maxHeight: 96, maxWidth: 170 },
      { selector: ".fx-tree", name: "tree", maxHeight: 162, maxWidth: 150 },
      { selector: ".fx-lion", name: "lion", maxHeight: 140, maxWidth: 210 },
      { selector: ".fx-firecrackers", name: "firecrackers", maxHeight: 130, maxWidth: 150 },
      { selector: ".fx-pumpkins", name: "pumpkins", maxHeight: 130, maxWidth: 200 },
      { selector: ".fx-mooncakes", name: "mooncakes", maxHeight: 110, maxWidth: 200 },
      { selector: ".fx-osmanthus", name: "osmanthus", maxHeight: 150, maxWidth: 170 },
      { selector: ".fx-moon", name: "moon", maxHeight: 140, maxWidth: 170 },
      { selector: ".fx-zongzi", name: "zongzi", maxHeight: 110, maxWidth: 170 },
      { selector: ".fx-boat", name: "boat", maxHeight: 140, maxWidth: 250 },
      { selector: ".fx-bridge", name: "bridge", maxHeight: 120, maxWidth: 240 },
      { selector: ".fx-hearts", name: "hearts", maxHeight: 110, maxWidth: 190 },
      { selector: ".fx-season-mark", name: "season-mark", maxHeight: 132, maxWidth: 240 }
    ];
    var narrow = window.innerWidth < 720;
    var stage = document.createElement("div");
    stage.className = "fgb-stage";
    var added = 0;
    specs.forEach(function (spec) {
      var source = scene.querySelector(spec.selector);
      if (!source) return;
      var rect = source.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var maxHeight = narrow ? spec.maxHeight * 0.76 : spec.maxHeight;
      var maxWidth = narrow ? Math.min(spec.maxWidth, 230) * 0.78 : spec.maxWidth;
      var scale = Math.min(1, maxHeight / rect.height, maxWidth / rect.width);
      if (!Number.isFinite(scale) || scale <= 0) return;
      var piece = document.createElement("div");
      piece.className = "fgb-piece fgb-piece--" + spec.name;
      piece.style.width = Math.max(1, Math.round(rect.width * scale)) + "px";
      piece.style.height = Math.max(1, Math.round(rect.height * scale)) + "px";
      var scaler = document.createElement("div");
      scaler.className = "fgb-scaler";
      scaler.style.width = Math.round(rect.width) + "px";
      scaler.style.height = Math.round(rect.height) + "px";
      scaler.style.transform = "scale(" + scale.toFixed(4) + ")";
      var clone = source.cloneNode(true);
      clone.classList.add("fgb-clone");
      scaler.appendChild(clone);
      piece.appendChild(scaler);
      stage.appendChild(piece);
      source.style.display = "none";
      added += 1;
    });
    if (!added) return;
    var band = document.createElement("section");
    band.id = "festivalGroundBand";
    band.className = "festival-ground-band";
    band.setAttribute("aria-hidden", "true");
    band.innerHTML = '<div class="fgb-copy"><small>' + escapeHtml(config.type === "solar-term" ? "二十四节气 · 页面彩妆" : "节日限定 · 页面彩妆") + '</small><strong>' + escapeHtml(config.name) + '</strong><p>' + escapeHtml(config.message) + "</p>" +
      (secondary && secondary.id !== config.id ? '<p class="fgb-secondary"><b>' + escapeHtml(secondary.glyph || "✦") + " 今日同逢 " + escapeHtml(secondary.name) + "</b> · " + escapeHtml(secondary.message) + "</p>" : "") +
      "</div>";
    band.appendChild(stage);
    hero.insertAdjacentElement("afterend", band);
  }

  function mountStandalone(kind, config, stateValue) {
    var holder = document.getElementById("festivalStandalone");
    if (!holder) {
      holder = document.createElement("main");
      holder.id = "festivalStandalone";
      document.body.appendChild(holder);
    }
    var palette = tonePalette(config);
    var backUrl = standaloneBase();
    var pageLabel = kind === "game" ? "节日小游戏" : kind === "wish" ? "祝福签" : "创意界面";
    var pageTitle = kind === "game" ? config.game.title : kind === "wish" ? config.wishTitle : config.creative.title;
    document.title = pageTitle + " · " + config.name + " · 苏华suhua";
    holder.innerHTML = '<div class="fp-shell"><header class="fp-bar"><a class="fp-back" href="' + escapeHtml(backUrl) + '">← 返回官网</a><span class="fp-brand"><i>' + escapeHtml(config.glyph || "✦") + "</i>" + escapeHtml(config.name) + " · " + pageLabel + '</span><button type="button" class="fp-copy" data-fp-copy>复制本页链接</button></header><section class="fp-hero"><p class="fp-kicker">' + escapeHtml(config.en || "") + "</p><h1>" + escapeHtml(kind === "game" ? config.game.title : kind === "wish" ? config.wishTitle : config.creative.title) + "</h1><p class=\"fp-lead\">" + escapeHtml(config.message) + '</p></section><section class="fp-stage" data-fp-stage></section><footer class="fp-foot"><span>苏华suhua · ' + escapeHtml(config.name) + '</span><span>' + escapeHtml(stateValue.dateKey) + "</span></footer></div>" + '<div class="festival-toast" id="festivalToast" role="status" aria-live="polite" hidden></div>';
    var stage = holder.querySelector("[data-fp-stage]");
    if (kind === "game") gameCleanup = mountGame(stage, config, palette) || null;
    else if (kind === "wish") gameCleanup = mountWish(stage, config, palette) || null;
    else gameCleanup = mountCreative(stage, config, palette) || null;
    var copy = holder.querySelector("[data-fp-copy]");
    if (copy) copy.addEventListener("click", function () { copyText(location.href); });
  }

  function init() {
    var params = new URLSearchParams(location.search || "");
    var forced = (params.get("festival") || "").trim();
    if (forced === "none") forced = "";
    var override = readOverride();
    var date = override.date || new Date();
    var stateValue = resolveState(date, forced || override.forced);
    stateValue.next = stateValue.primary ? null : nextFestival(date);
    state = stateValue;
    var standaloneKind = (document.body.getAttribute("data-festival-page") || "").trim();
    if (standaloneKind) renderTheme(stateValue, true);
    else renderTheme(stateValue, false);
    if (standaloneKind) {
      var config = stateValue.primary || (stateValue.next && stateValue.next.item);
      if (config) mountStandalone(standaloneKind, config, stateValue);
    }
    root.setAttribute("data-festival-ready", "true");
    try {
      window.dispatchEvent(new CustomEvent("hua:festival", { detail: { state: stateValue, config: stateValue.primary } }));
    } catch (error) {}
  }

  function setDateOverride(value) {
    try { if (value) localStorage.setItem("hua-festival-date-preview", value); else localStorage.removeItem("hua-festival-date-preview"); } catch (error) {}
    var date = parseLocalDate(value) || new Date();
    var nextState = resolveState(date, "");
    nextState.next = nextState.primary ? null : nextFestival(date);
    state = nextState;
    var standaloneKind = (document.body.getAttribute("data-festival-page") || "").trim();
    if (canvasController) { canvasController.destroy(); canvasController = null; }
    if (gameCleanup) { try { gameCleanup(); } catch (error) {} gameCleanup = null; }
    renderTheme(nextState, !!standaloneKind);
    if (standaloneKind) { var config = nextState.primary || (nextState.next && nextState.next.item); if (config) mountStandalone(standaloneKind, config, nextState); }
    try { window.dispatchEvent(new CustomEvent("hua:festival", { detail: { state: nextState, config: nextState.primary } })); } catch (error) {}
    return nextState;
  }

  function boot() {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
  }

  window.HUAFestival = {
    init: init,
    showToast: showToast,
    getState: function () { return state; },
    getConfig: function (id) { return id ? BY_ID[id] : state && state.primary; },
    list: function () { return { solarTerms: SOLAR_TERMS.slice(), holidays: HOLIDAYS.slice(), tones: Object.keys(TONES) }; },
    solarTermForDate: function (date) { return solarTermForDate(date instanceof Date ? date : parseLocalDate(date) || new Date(date)); },
    holidayForDate: function (date) { return holidayForDate(date instanceof Date ? date : parseLocalDate(date) || new Date(date)); },
    setDateOverride: setDateOverride,
    open: function (kind) { if (state && (state.primary || (state.next && state.next.item))) openModal(kind, state.primary || state.next.item, state); },
    copyLink: function (kind) { var config = state && (state.primary || (state.next && state.next.item)); if (config) copyText(standaloneUrl(kind || "game", config, state)); }
  };

  boot();
})();
