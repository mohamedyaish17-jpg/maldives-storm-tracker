(function () {
  "use strict";
  var ST = window.ST;
  var D = ST.days;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var C = { navy: "#0B0B3F", head: "#0B3B4A", grey: "#587583", peri: "#5C5CE6", sky: "#38A8D8", amber: "#F5B800", border: "#E5EAF0" };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- shared day state ---------- */
  var listeners = [];
  var day = parseInt(store("st-day") || "0", 10);
  if (!(day >= 0 && day < D.length)) day = 0;
  function setDay(i, src) {
    i = Math.max(0, Math.min(D.length - 1, i));
    if (i === day && src !== "init") return;
    day = i; store("st-day", String(i));
    listeners.forEach(function (fn) { fn(i, src); });
  }
  function onDay(fn) { listeners.push(fn); }

  function chipRow(el, labelFn) {
    el.innerHTML = "";
    D.forEach(function (d, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = labelFn(d);
      b.setAttribute("aria-label", d.long);
      b.addEventListener("click", function () { setDay(i, "chip"); });
      el.appendChild(b);
    });
    onDay(function (i) { $$(".chip", el).forEach(function (b, j) { b.setAttribute("aria-pressed", j === i ? "true" : "false"); }); });
  }

  function smooth(pts) {
    var d = "M" + pts[0][0] + "," + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      var dx = (pts[i][0] - pts[i - 1][0]) / 2;
      d += " C" + (pts[i - 1][0] + dx) + "," + pts[i - 1][1] + " " + (pts[i][0] - dx) + "," + pts[i][1] + " " + pts[i][0] + "," + pts[i][1];
    }
    return d;
  }

  function swapText(el, text) {
    if (!el || el.textContent === text) return;
    if (reduce) { el.textContent = text; return; }
    el.classList.add("swap-out");
    setTimeout(function () { el.textContent = text; el.classList.remove("swap-out"); }, 160);
  }

  /* ---------- home: glass day card ---------- */
  function initDayCard() {
    var card = $("#dayCard"); if (!card) return;
    chipRow($(".chips", card), function (d) { return String(d.num); });
    var big = $("[data-f=big]", card), unit = $("[data-f=unit]", card);
    var spark = $("#spark");
    var sx = function (i) { return 14 + i * 68; }, sy = function (v) { return 58 - (v - 40) * 0.85; };
    var pts = ST.hi.map(function (v, i) { return [sx(i), sy(v)]; });
    var line = smooth(pts);
    var html = '<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5B800" stop-opacity=".35"/><stop offset="1" stop-color="#F5B800" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + line + " L" + sx(4) + ",62 L" + sx(0) + ',62 Z" fill="url(#sg)"/>' +
      '<path class="draw" d="' + line + '" fill="none" stroke="#F5B800" stroke-width="2.5" stroke-linecap="round"/>';
    ST.hi.forEach(function (v, i) {
      html += '<circle data-i="' + i + '" cx="' + sx(i) + '" cy="' + sy(v) + '" r="3.5" fill="#F5B800" stroke="#F5B800" stroke-width="2"/>' +
        '<text x="' + sx(i) + '" y="74" text-anchor="middle" font-size="11" fill="rgba(255,255,255,.75)">' + (7 + i) + "</text>";
    });
    spark.innerHTML = html;
    onDay(function (i) {
      var d = D[i], numeric = /\d/.test(d.wind);
      swapText(big, d.wind.replace(" km/h", ""));
      big.classList.toggle("small", !numeric);
      unit.style.display = numeric ? "" : "none";
      ["stage", "gusts", "seaShort", "rainShort", "long"].forEach(function (k) { swapText($("[data-f=" + k + "]", card), d[k]); });
      $$("circle", spark).forEach(function (c) {
        var on = +c.getAttribute("data-i") === i;
        c.setAttribute("r", on ? "6.5" : "3.5"); c.setAttribute("fill", on ? "#FFFFFF" : "#F5B800");
      });
    });
    // swipe on the card to change day
    var x0 = null;
    card.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener("touchend", function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50 && !e.target.closest(".chips")) setDay(day + (dx < 0 ? 1 : -1), "swipe");
    });
  }

  /* ---------- map ---------- */
  function initMap() {
    var svg = $("#map"); if (!svg) return;
    var mx = function (t) { return 460 - 420 * t; }, my = function (t) { return 100 + 50 * t; }, cw = function (t) { return 6 + 22 * t; };
    var steps = [0, 0.25, 0.5, 0.75, 1];
    var cone = steps.map(function (t) { return mx(t) + "," + (my(t) - cw(t)); }).join(" ") + " " +
      steps.slice().reverse().map(function (t) { return mx(t) + "," + (my(t) + cw(t)); }).join(" ");
    var h = '<defs><radialGradient id="sea" cx="70%" cy="30%" r="90%"><stop offset="0" stop-color="#F3F9FD"/><stop offset="1" stop-color="#DCECF7"/></radialGradient></defs>' +
      '<rect width="520" height="340" rx="18" fill="url(#sea)"/>' +
      '<g class="swell" opacity=".5"><path d="M-40 312 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#C9DEEC" stroke-width="2"/></g>' +
      '<ellipse cx="390" cy="38" rx="46" ry="20" fill="#fff" stroke="#D3DEE8"/><text x="390" y="43" text-anchor="middle" font-size="14" fill="' + C.grey + '">Sri Lanka</text>' +
      '<rect x="86" y="85" width="48" height="130" rx="14" fill="rgba(56,168,216,.2)"/>' +
      '<line x1="110" x2="110" y1="40" y2="275" stroke="#9DB6C6" stroke-width="2"/>';
    [55, 105, 195, 265].forEach(function (y) { h += '<circle cx="110" cy="' + y + '" r="5.5" fill="' + C.head + '"/>'; });
    h += '<text x="124" y="60" font-size="15" fill="' + C.grey + '">North atolls</text>' +
      '<text x="124" y="110" font-size="17" fill="' + C.head + '" font-weight="600">Malé</text>' +
      '<text x="124" y="200" font-size="17" fill="' + C.head + '" font-weight="600">Laamu</text>' +
      '<text x="124" y="270" font-size="15" fill="' + C.grey + '">Addu (south)</text>' +
      '<text x="124" y="228" font-size="14" fill="' + C.grey + '">MMS: worst impacts expected Malé to Laamu</text>' +
      '<line x1="10" x2="510" y1="240" y2="240" stroke="#B7C9D6" stroke-dasharray="3 6"/>' +
      '<text x="510" y="256" text-anchor="end" font-size="14" fill="' + C.grey + '">Equator (approximate)</text>' +
      '<polygon points="' + cone + '" fill="rgba(92,92,230,.13)"/>' +
      '<line class="track" x1="' + mx(0) + '" y1="' + my(0) + '" x2="' + mx(1) + '" y2="' + my(1) + '" stroke="' + C.peri + '" stroke-width="2.5" stroke-dasharray="8 7"/>';
    for (var i = 0; i < 6; i++) {
      var t = ST.dayT[i];
      h += '<g class="dmark" data-i="' + i + '" tabindex="0" role="button" aria-label="' + D[i].long + '" style="cursor:pointer">' +
        '<circle cx="' + mx(t) + '" cy="' + my(t) + '" r="16" fill="transparent"/>' +
        '<circle class="dot" cx="' + mx(t) + '" cy="' + my(t) + '" r="4.5" fill="#fff" stroke="' + C.peri + '" stroke-width="2"/>' +
        '<text x="' + mx(t) + '" y="' + (my(t) + cw(t) + 16) + '" text-anchor="middle" font-size="14" fill="' + C.grey + '">' + D[i].num + "</text></g>";
    }
    h += '<circle cx="440" cy="305" r="6" fill="#9AA9B5"/><line x1="430" y1="309" x2="392" y2="322" stroke="#9AA9B5" stroke-width="2" stroke-dasharray="4 4"/>' +
      '<text x="510" y="284" text-anchor="end" font-size="14" fill="' + C.head + '">Cyclone Bertrand</text>' +
      '<text x="510" y="299" text-anchor="end" font-size="14" fill="' + C.grey + '">south of the equator, moving away</text>' +
      '<g id="marker"><circle class="pulse" r="12" fill="none" stroke="' + C.peri + '" stroke-width="2"/>' +
      '<circle r="9.5" fill="' + C.peri + '" stroke="#fff" stroke-width="2.5"/>' +
      '<path d="M-4 -1 a4 4 0 1 1 4 5 M4 1 a4 4 0 1 1 -4 -5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>' ;
    svg.innerHTML = h;
    var marker = $("#marker", svg);
    $$(".dmark", svg).forEach(function (g) {
      var go = function () { setDay(+g.getAttribute("data-i"), "map"); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    var tCur = ST.dayT[day], raf = 0;
    function place(t) {
      marker.setAttribute("transform", "translate(" + mx(t).toFixed(1) + "," + my(t).toFixed(1) + ")");
    }
    onDay(function (i) {
      marker.style.opacity = i >= 6 ? "0.4" : "1";
      $$(".dmark .dot", svg).forEach(function (c, j) { c.setAttribute("fill", j === i ? C.peri : "#fff"); });
      var from = tCur, to = ST.dayT[i];
      cancelAnimationFrame(raf);
      if (reduce) { tCur = to; place(to); return; }
      var start = null;
      function step(now) {
        if (start === null) start = now;
        var p = Math.min(1, (now - start) / 900), e = 1 - Math.pow(1 - p, 3);
        tCur = from + (to - from) * e; place(tCur);
        if (p < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    });
    place(tCur);

    // readout tiles
    var ro = $("#readout");
    if (ro) onDay(function (i) {
      var d = D[i];
      swapText($("[data-f=rain]", ro), d.rain);
      swapText($("[data-f=wind]", ro), "Sustained " + d.wind + ". Gusts: " + d.gusts + ".");
      swapText($("[data-f=sea]", ro), d.sea);
      swapText($("[data-f=tip]", ro), d.tip);
      var pill = $("[data-f=pill]", ro);
      swapText(pill, d.long + ": " + d.stage);
      pill.className = "status-pill " + (i < 3 ? "before" : "inside");
    });
  }

  /* ---------- scrubber + swipe cards ---------- */
  function initScrubber() {
    var s = $("#scrub"); if (!s) return;
    s.addEventListener("input", function () { setDay(+s.value, "scrub"); });
    onDay(function (i) { s.value = String(i); s.style.setProperty("--p", (i / (D.length - 1)) * 100 + "%"); s.setAttribute("aria-valuetext", D[i].long); });
  }
  function initCards() {
    var rail = $("#dayRail"); if (!rail) return;
    rail.innerHTML = D.map(function (d, i) {
      return '<button type="button" class="day-card" data-i="' + i + '" aria-label="' + d.long + '">' +
        '<span class="dc-top"><span class="dc-num">' + d.num + '</span><span class="dc-wd">' + d.wd + ' · Dec</span></span>' +
        '<span class="dc-wind">' + d.wind + '</span><span class="dc-l">sustained wind</span>' +
        '<span class="dc-stage">' + d.stage + "</span></button>";
    }).join("");
    var cards = $$(".day-card", rail);
    cards.forEach(function (c) { c.addEventListener("click", function () { setDay(+c.getAttribute("data-i"), "card"); }); });
    var lock = false, timer = 0;
    rail.addEventListener("scroll", function () {
      if (lock) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        var mid = rail.scrollLeft + rail.clientWidth / 2, best = 0, bd = 1e9;
        cards.forEach(function (c, j) { var cx = c.offsetLeft + c.offsetWidth / 2; var dd = Math.abs(cx - mid); if (dd < bd) { bd = dd; best = j; } });
        setDay(best, "rail");
      }, 120);
    }, { passive: true });
    onDay(function (i, src) {
      cards.forEach(function (c, j) { c.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      if (src === "rail") return;
      var c = cards[i]; lock = true;
      rail.scrollTo({ left: c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, behavior: reduce || src === "init" ? "auto" : "smooth" });
      setTimeout(function () { lock = false; }, 600);
    });
  }

  /* ---------- wind chart ---------- */
  function initChart() {
    var svg = $("#chart"); if (!svg) return;
    var X0 = 62, X1 = 488, Y0 = 186, Y1 = 34, colW = (X1 - X0) / 4;
    var px = function (i) { return X0 + i * (X1 - X0) / 4; }, py = function (v) { return Y0 - v / 100 * (Y0 - Y1); };
    var hiP = ST.hi.map(function (v, i) { return [px(i), py(v)]; }), loP = ST.lo.map(function (v, i) { return [px(i), py(v)]; });
    var band = smooth(hiP) + " L" + px(4) + "," + py(ST.lo[4]) + " " + smooth(loP.slice().reverse()).replace(/^M[^C]*/, "") + " Z";
    var h = '<defs><linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38A8D8" stop-opacity=".38"/><stop offset="1" stop-color="#38A8D8" stop-opacity=".08"/></linearGradient></defs>' +
      '<rect id="hcol" y="' + (Y1 - 8) + '" width="' + colW + '" height="' + (Y0 - Y1 + 16) + '" rx="10" fill="rgba(92,92,230,.08)"/>';
    [0, 25, 50, 75, 100].forEach(function (t) {
      h += '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + py(t) + '" y2="' + py(t) + '" stroke="' + C.border + '"/>' +
        '<text x="' + (X0 - 10) + '" y="' + (py(t) + 4) + '" text-anchor="end" font-size="15" fill="' + C.grey + '">' + t + "</text>";
    });
    h += '<text x="' + (X0 - 10) + '" y="' + (Y1 - 14) + '" text-anchor="end" font-size="15" fill="' + C.grey + '">km/h</text>' +
      '<path d="' + band + '" fill="url(#bf)"/>' +
      '<path class="draw" d="' + smooth(hiP) + '" fill="none" stroke="#38A8D8" stroke-width="2"/>' +
      '<path class="draw" d="' + smooth(loP) + '" fill="none" stroke="#38A8D8" stroke-width="2"/>' +
      '<path class="draw" d="' + smooth([0, 1, 2].map(function (i) { return [px(i), py(ST.gust[i])]; })) + '" fill="none" stroke="#F5B800" stroke-width="3" stroke-linecap="round"/>';
    ST.gust.forEach(function (g, i) {
      if (g === null) return;
      h += '<circle class="gdot" data-i="' + i + '" cx="' + px(i) + '" cy="' + py(g) + '" r="4.5" fill="#F5B800" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + (px(i) + (i === 0 ? 14 : 0)) + '" y="' + (py(g) - 12) + '" text-anchor="middle" font-size="15" fill="' + C.head + '">' + g + "</text>";
    });
    for (var i = 0; i < 5; i++) h += '<text x="' + px(i) + '" y="' + (Y0 + 22) + '" text-anchor="middle" font-size="15" fill="' + C.grey + '">' + D[i].wd + " " + D[i].num + "</text>";
    h += '<text x="' + (px(0) + 8) + '" y="' + (py(ST.lo[0]) + 20) + '" font-size="15" fill="' + C.head + '">Sustained wind range</text>' +
      '<text x="' + (px(0) + 8) + '" y="' + (py(60) - 26) + '" font-size="15" fill="' + C.head + '">Gusts</text>' +
      '<text x="' + px(3) + '" y="' + py(52) + '" text-anchor="middle" font-size="13" fill="' + C.grey + '">No gust figure for 10 Dec</text>';
    for (var j = 0; j < 5; j++) h += '<rect class="hit" data-i="' + j + '" x="' + (px(j) - colW / 2) + '" y="' + (Y1 - 8) + '" width="' + colW + '" height="' + (Y0 - Y1 + 36) + '" fill="transparent" style="cursor:pointer"/>';
    svg.innerHTML = h;
    var tipEl = $("#chartTip"), hcol = $("#hcol", svg), hov = null;
    function show(i) {
      if (i === null || i > 4) { hcol.style.opacity = "0"; tipEl.textContent = D[day].short + ": no wind figures published yet for this day."; mark(null); return; }
      hcol.style.opacity = "1"; hcol.setAttribute("x", px(i) - colW / 2);
      var g = ST.gust[i];
      tipEl.innerHTML = "<b>" + D[i].short + "</b> · sustained " + ST.lo[i] + "–" + ST.hi[i] + " km/h · gusts " + (g === null ? "not yet forecast" : (i === 4 ? "up to " : "") + g + " km/h");
      mark(i);
    }
    function mark(i) { $$(".gdot", svg).forEach(function (c) { c.setAttribute("r", +c.getAttribute("data-i") === i ? "7" : "4.5"); }); }
    $$(".hit", svg).forEach(function (r) {
      var i = +r.getAttribute("data-i");
      r.addEventListener("mouseenter", function () { hov = i; show(i); });
      r.addEventListener("mouseleave", function () { hov = null; show(day); });
      r.addEventListener("click", function () { setDay(i, "chart"); });
    });
    onDay(function (i) { if (hov === null) show(i); });
  }

  /* ---------- atoll ---------- */
  function initAtoll() {
    var box = $("#atoll"); if (!box) return;
    var tabs = $$("[role=tab]", box);
    var region = store("st-region") || "central";
    function render() {
      var r = ST.regions[region];
      tabs.forEach(function (t) { var on = t.getAttribute("data-r") === region; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; });
      swapText($("[data-f=rlabel]", box), "What to expect · " + r.label);
      swapText($("[data-f=expect]", box), r.expect);
      swapText($("[data-f=when]", box), r.when);
      swapText($("[data-f=good]", box), r.good);
    }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { region = t.getAttribute("data-r"); store("st-region", region); render(); });
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var n = tabs[(k + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); n.click();
      });
    });
    var chips = $("#atollDays"); if (chips) chipRow(chips, function (d) { return d.short; });
    var pill = $("[data-f=apill]", box);
    onDay(function (i) {
      var before = i < 3;
      pill.className = "status-pill " + (before ? "before" : "inside");
      swapText(pill, before ? D[i].short + ": before the MMS window (effects expected from Thu 10 Dec)" : D[i].short + ": inside the MMS 10–14 Dec weather window");
    });
    render();
  }

  /* ---------- ready checklist ---------- */
  function initReady() {
    var list = $("#checks"); if (!list) return;
    var saved = [];
    try { saved = JSON.parse(store("st-ready") || "[]"); } catch (e) { saved = []; }
    var state = ST.ready.map(function (_, i) { return !!saved[i]; });
    list.innerHTML = ST.ready.map(function (t, i) {
      return '<button type="button" class="check" data-i="' + i + '" aria-pressed="' + state[i] + '"><span class="box"><svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg></span><span>' + t + "</span></button>";
    }).join("");
    var bar = $("#progress"), msg = $("#readyMsg"), count = $("#readyCount");
    function update() {
      var n = state.filter(Boolean).length, tot = state.length;
      bar.style.width = Math.round(n / tot * 100) + "%";
      $(".progress").setAttribute("aria-valuenow", String(n));
      count.textContent = n + " of " + tot;
      msg.textContent = n === 0 ? "Tick off what you have already done. The rest can wait for the calm days." :
        n < 4 ? "A good start. There is time to do the rest." :
        n < tot ? "Nearly there. You are well ahead of the weather." :
        "You are prepared. Keep following MMS for updates.";
      $("#readyCard").classList.toggle("all-done", n === tot);
      store("st-ready", JSON.stringify(state));
    }
    $$(".check", list).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.getAttribute("data-i"); state[i] = !state[i];
        b.setAttribute("aria-pressed", String(state[i]));
        if (state[i] && !reduce) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
        if (navigator.vibrate && state[i]) { try { navigator.vibrate(12); } catch (e) {} }
        update();
      });
    });
    var reset = $("#resetReady");
    if (reset) reset.addEventListener("click", function () { state = state.map(function () { return false; }); $$(".check", list).forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); update(); });
    update();
  }

  /* ---------- micro-interactions ---------- */
  function initCounters() {
    var els = $$("[data-count]"); if (!els.length) return;
    function run(el) {
      var to = +el.getAttribute("data-count"), fmt = function (v) { return Math.round(v).toLocaleString("en-US"); };
      if (reduce) { el.textContent = fmt(to); return; }
      var start = null;
      function step(now) { if (start === null) start = now; var p = Math.min(1, (now - start) / 1200), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }); }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }
  function initReveal() {
    var els = $$(".reveal"); if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    els.forEach(function (el) { io.observe(el); });
  }
  function initParallax() {
    var img = $(".hero-img img"); if (!img || reduce) return;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { var y = Math.min(window.scrollY, 600); img.style.transform = "translateY(" + (y * 0.12).toFixed(1) + "px) scale(1.08)"; ticking = false; });
    }, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDayCard(); initMap(); initScrubber(); initCards(); initChart(); initAtoll(); initReady();
    initCounters(); initReveal(); initParallax();
    listeners.forEach(function (fn) { fn(day, "init"); });
  });
})();
