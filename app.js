/* ============================================================
 * 利姆波 Limbo
 * 目标环境：小红书小工具（兼容 Chrome 61）
 * 不使用 eval / 内联脚本 / 外链资源 / ES2015+ 语法
 * ============================================================ */

(function () {
  "use strict";

  var DATA = window.ANCHOR_DATA || { A: [], B: [], C: [] };
  var SPECIAL = window.ANCHOR_SPECIAL || [];

  /* ---------- 语言 ---------- */

  var lang = "cn";

  var I18N = {
    cn: {
      titleCn: "利姆波",
      titleEn: "Limbo",
      placeholder: "输入ID",
      lock: "锁定",
      save: "保存结果",
      again: "更换ID",
      saved: "传输成功",
      l1: function (n) { return n + "的锚点是用什么锁定的。"; },
      l2: function (a, b, c) { return a + "，" + b + "和" + c + "。"; },
      l3: function (n) { return n + "的锚点是用这些坐标锁定的。"; },
      empty: "无名者",
      font: '"PingFang SC","Microsoft YaHei","Hiragino Sans GB","Noto Sans SC","Heiti SC",sans-serif'
    },
    en: {
      titleCn: "Limbo",
      titleEn: "",
      placeholder: "Enter your ID",
      lock: "Lock",
      save: "Save",
      again: "Change ID",
      saved: "Transfer complete",
      l1: function (n) { return "What holds down " + n + "'s anchor?"; },
      l2: function (a, b, c) { return a + ", " + b + " and " + c + "."; },
      l3: function (n) { return n + "'s anchor is locked by these coordinates."; },
      empty: "Nameless",
      font: '"Helvetica Neue","Segoe UI","Arial","Noto Sans","sans-serif'
    }
  };

  function t() { return I18N[lang]; }

  /* ---------- 版面 ---------- */

  var LAYOUT = {
    canvas: { w: 900, h: 1200 },
    centerY: 600,
    width: 740,
    size: { l1: 30, l2: 42, l3: 30, special: 34 },
    sizeEn: { l1: 34, l2: 46, l3: 34, special: 36 },
    gap: { l1: 62, l2: 76 },
    // 同一行文字换行成多行时的行内步进（额外量，1 + lineGap 即行高倍数）
    lineGap: 0.7,
    color: "#ffffff"
  };

  var BG_SRC = "./assets/bg.png";

  /* ---------- 随机 ---------- */

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var v = Math.imul(a ^ (a >>> 15), 1 | a);
      v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
      return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickFrom(pool, salt, seedBase) {
    if (!pool || !pool.length) return { cn: "—", en: "—" };
    var rng = mulberry32(hashString(salt + seedBase));
    return pool[Math.floor(rng() * pool.length)];
  }

  function trim(s) {
    return String(s == null ? "" : s).replace(/^\s+|\s+$/g, "");
  }

  /* 特殊结果允许字符串或字符串数组：数组每项独占一行 */
  function asLines(v) {
    if (v == null) return [];
    var arr = Object.prototype.toString.call(v) === "[object Array]" ? v : [v];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var s = trim(arr[i]);
      if (s) out.push(s);
    }
    return out;
  }

  /* ---------- 结果数据 ---------- */

  function findSpecial(name) {
    var key = name.toLowerCase();
    for (var i = 0; i < SPECIAL.length; i++) {
      var item = SPECIAL[i];
      var list = item.match || [];
      for (var j = 0; j < list.length; j++) {
        if (String(list[j]).toLowerCase() === key) return item;
      }
    }
    return null;
  }

  function diagnose(rawName) {
    var name = trim(rawName).slice(0, 24) || t().empty;

    var special = findSpecial(name);
    if (special) {
      return {
        name: name,
        specialCn: special.cn,
        specialEn: special.en
      };
    }

    var seedBase = hashString("anchor::" + name.toLowerCase());
    return {
      name: name,
      lock: pickFrom(DATA.A, "A", seedBase),
      clasp: pickFrom(DATA.B, "B", seedBase),
      chain: pickFrom(DATA.C, "C", seedBase)
    };
  }

  function wordOf(pair) {
    if (!pair) return "—";
    return lang === "en" ? (pair.en || pair.cn) : pair.cn;
  }

  function linesOf(r) {
    var L = t();
    if (r.specialCn) {
      var raw = lang === "en" ? (r.specialEn || r.specialCn) : r.specialCn;
      return { special: asLines(raw) };
    }
    var name = r.name;
    return {
      l1: L.l1(name),
      l2: L.l2(wordOf(r.lock), wordOf(r.clasp), wordOf(r.chain)),
      l3: L.l3(name)
    };
  }

  /* ---------- 底图 ---------- */

  var bgImage = null;
  var bgLoading = null;

  function loadBg() {
    if (bgLoading) return bgLoading;
    bgLoading = new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = BG_SRC;
    });
    return bgLoading;
  }

  /* ---------- 绘制 ---------- */

  function wrap(ctx, text, maxWidth) {
    var lines = [];
    var line = "";
    var chars = text.split("");
    for (var i = 0; i < chars.length; i++) {
      var next = line + chars[i];
      if (ctx.measureText(next).width > maxWidth && line) {
        // 英文按单词断行，避免把单词拦腰切断
        if (lang === "en" && /[A-Za-z0-9']/.test(chars[i]) && line.indexOf(" ") > -1) {
          var cut = line.lastIndexOf(" ");
          lines.push(line.slice(0, cut));
          line = line.slice(cut + 1) + chars[i];
        } else {
          lines.push(line);
          line = chars[i];
        }
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCard(r) {
    var W = LAYOUT.canvas.w;
    var H = LAYOUT.canvas.h;
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");

    ctx.fillStyle = "#23252c";
    ctx.fillRect(0, 0, W, H);

    if (bgImage) {
      var s = Math.max(W / bgImage.width, H / bgImage.height);
      var dw = bgImage.width * s;
      var dh = bgImage.height * s;
      ctx.drawImage(bgImage, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }

    var font = t().font;
    var S = lang === "en" ? LAYOUT.sizeEn : LAYOUT.size;

    ctx.fillStyle = LAYOUT.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    var lines = linesOf(r);

    if (lines.special) {
      ctx.font = S.special + "px " + font;
      var special = [];
      for (var s = 0; s < lines.special.length; s++) {
        var segs = wrap(ctx, lines.special[s], LAYOUT.width);
        for (var w = 0; w < segs.length; w++) special.push(segs[w]);
      }
      var sStep = S.special * (1 + LAYOUT.lineGap);
      var sy = LAYOUT.centerY - (special.length - 1) * sStep / 2;
      for (var k = 0; k < special.length; k++) {
        ctx.fillText(special[k], W / 2, sy + k * sStep);
      }
      return canvas;
    }

    var measure = function (text, size) {
      ctx.font = size + "px " + font;
      return wrap(ctx, text, LAYOUT.width);
    };

    var a1 = measure(lines.l1, S.l1);
    var a2 = measure(lines.l2, S.l2);
    var a3 = measure(lines.l3, S.l3);

    var blockH = function (n, size) {
      return size * (1.5 + (n - 1) * (1 + LAYOUT.lineGap));
    };

    var h1 = blockH(a1.length, S.l1);
    var h2 = blockH(a2.length, S.l2);
    var h3 = blockH(a3.length, S.l3);
    var total = h1 + LAYOUT.gap.l1 + h2 + LAYOUT.gap.l2 + h3;

    var y = LAYOUT.centerY - total / 2;

    var drawBlock = function (arr, size) {
      ctx.font = size + "px " + font;
      if (size === S.l2) {
        ctx.shadowColor = "rgba(255,255,255,0.35)";
        ctx.shadowBlur = 22;
      }
      y += size;
      for (var i = 0; i < arr.length; i++) {
        ctx.fillText(arr[i], W / 2, y);
        if (i < arr.length - 1) y += size * (1 + LAYOUT.lineGap);
      }
      ctx.shadowBlur = 0;
    };

    drawBlock(a1, S.l1);
    y += LAYOUT.gap.l1;
    drawBlock(a2, S.l2);
    y += LAYOUT.gap.l2;
    drawBlock(a3, S.l3);

    return canvas;
  }

  /* ---------- DOM ---------- */

  var startScreen = document.getElementById("screen-start");
  var resultScreen = document.getElementById("screen-result");
  var form = document.getElementById("diag-form");
  var input = document.getElementById("name-input");
  var stage = document.getElementById("stage");
  var specialEl = document.getElementById("special");
  var saveBtn = document.getElementById("save-btn");
  var againBtn = document.getElementById("again-btn");
  var langBtn = document.getElementById("lang-btn");
  var titleCn = document.getElementById("title-cn");
  var titleEn = document.getElementById("title-en");

  var current = null;
  var lastInput = "";

  /* ---------- 渲染 ---------- */

  function applyLang() {
    var L = t();

    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "zh-CN");
    document.body.className = lang === "en" ? "lang-en" : "lang-cn";

    titleCn.textContent = L.titleCn;
    titleEn.textContent = L.titleEn;
    titleEn.style.display = L.titleEn ? "" : "none";

    input.setAttribute("placeholder", L.placeholder);
    input.setAttribute("aria-label", L.placeholder);

    document.getElementById("lock-btn").textContent = L.lock;
    saveBtn.textContent = L.save;
    againBtn.textContent = L.again;

    // 语言按钮显示的是「可以切过去的那一门」
    langBtn.textContent = lang === "en" ? "中文" : "EN";

    if (current) renderResult();
  }

  function clearNode(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  /* ---------- 提示弹窗 ---------- */

  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function showToast(text) {
    if (!toastEl || !text) return;
    toastEl.textContent = text;
    toastEl.classList.add("is-on");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-on");
      toastTimer = null;
    }, 1800);
  }

  function renderResult() {
    if (!current) return;
    var lines = linesOf(current);

    if (lines.special) {
      clearNode(stage);
      stage.hidden = true;
      clearNode(specialEl);
      for (var i = 0; i < lines.special.length; i++) {
        var line = document.createElement("span");
        line.className = "special-line";
        line.textContent = lines.special[i];
        specialEl.appendChild(line);
      }
      specialEl.hidden = false;
      return;
    }

    clearNode(stage);
    stage.appendChild(drawCard(current));
    stage.hidden = false;
    specialEl.hidden = true;
    clearNode(specialEl);
  }

  function show(name) {
    lastInput = name;
    current = diagnose(name);
    renderResult();
    startScreen.hidden = true;
    resultScreen.hidden = false;
  }

  function reset() {
    resultScreen.hidden = true;
    startScreen.hidden = false;
    current = null;
    lastInput = "";
    input.value = "";
    try { input.focus(); } catch (e) { /* 忽略 */ }
  }

  /* ---------- 保存 ---------- */

  function readBuildVersion(launchOptions) {
    var env = launchOptions && launchOptions.miniToolEnv;
    var v = env && env.buildVersion;
    if (typeof v !== "number" && typeof v !== "string") return null;
    if (!/^[1-9]\d{6,}$/.test(String(v))) return null;
    var n = Number(v);
    return isFinite(n) && n > 0 ? n : null;
  }

  function isClientVersionAtLeast(buildVersion, minimum) {
    if (typeof buildVersion !== "number" || !isFinite(buildVersion) || buildVersion <= 0) return false;
    return Math.floor(buildVersion / 1000) >= minimum;
  }

  function saveToAlbum(canvas) {
    var xhs = window.xhs;
    var miniTool = xhs && xhs.miniTool;

    if (!miniTool || typeof miniTool.saveImageToPhotosAlbum !== "function") return;

    var dataURL;
    try {
      dataURL = canvas.toDataURL("image/png");
    } catch (e) {
      return;
    }

    var buildVersion = readBuildVersion(xhs.launchOptions);
    if (buildVersion !== null && !isClientVersionAtLeast(buildVersion, 9420)) return;

    var done = function () { showToast(t().saved); };

    var onFail = function () {
      if (typeof miniTool.writeTempFile !== "function") return;
      miniTool.writeTempFile({ data: dataURL }).then(function (res) {
        return miniTool.saveImageToPhotosAlbum({ filePath: res.filePath });
      }).then(function () {
        done();
      }).catch(function () {
        // 用户拒绝授权或写入失败，静默
      });
    };

    try {
      var p = miniTool.saveImageToPhotosAlbum({ filePath: dataURL });
      if (p && typeof p.then === "function") {
        p.then(function () { done(); }).catch(onFail);
      } else {
        // 无返回 Promise 的实现，按其返回语义无法判定结果，不弹窗
      }
    } catch (e) {
      onFail();
    }
  }

  /* ---------- 事件 ---------- */

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = trim(input.value);
      if (!v) { input.focus(); return; }
      show(v);
    });
  }

  if (againBtn) {
    againBtn.addEventListener("click", reset);
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      lang = lang === "en" ? "cn" : "en";
      applyLang();
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      if (!current) return;
      saveToAlbum(drawCard(current) || drawCard(diagnose(lastInput)));
    });
  }

  /* ---------- 启动 ---------- */

  applyLang();

  loadBg().then(function (img) { bgImage = img; });

  // 调试用：index.html?id=秦彻 直接出结果
  var preset = "";
  try {
    preset = new URLSearchParams(location.search).get("id") || "";
  } catch (e) { preset = ""; }

  if (preset) {
    input.value = preset;
    loadBg().then(function (img) {
      bgImage = img;
      show(preset);
    });
  }

  window.__limbo = {
    diagnose: diagnose,
    drawCard: drawCard,
    linesOf: linesOf,
    setLang: function (l) { lang = l; applyLang(); }
  };
})();
