(function () {
  "use strict";
  var ST = window.ST;
  var D = ST.days;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var C = { navy: "#071B2C", head: "#0C3D48", grey: "#3A5560", peri: "#128A8C", sky: "#1AA6A8", amber: "#E8C15A", border: "#C5D9DC" };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- shared day state ---------- */
  var listeners = [];
  /* Default day = the day holding the latest observed track point (last obs:true entry).
     A remembered day is kept only if it was chosen while this data version (asOf) was live. */
  function latestObsDay() {
    var T = ST.track || [], DT = ST.dayTrack || [], ti = -1;
    T.forEach(function (p, i) { if (p.obs) ti = i; });
    var d = DT.indexOf(ti);
    if (d < 0 && ti >= 0) D.forEach(function (x, i) { if (x.num === T[ti].day) d = i; });
    return d >= 0 && d < D.length ? d : 0;
  }
  var saved = store("st-day");
  var onMap = document.body && document.body.getAttribute("data-theme") === "map";
  var day = onMap
    ? (saved !== null && store("st-day-asof") === ST.asOf ? parseInt(saved, 10) : latestObsDay())
    : parseInt(saved || "0", 10);
  if (!(day >= 0 && day < D.length)) day = onMap ? latestObsDay() : 0;
  function setDay(i, src) {
    i = Math.max(0, Math.min(D.length - 1, i));
    if (i === day && src !== "init") return;
    day = i; store("st-day", String(i)); store("st-day-asof", String(ST.asOf));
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
    var sx = function (i) { return 14 + i * 68; }, sy = function (v) { return 58 - (v - 40) * 0.65; };
    var pts = ST.hi.map(function (v, i) { return [sx(i), sy(v)]; });
    var line = smooth(pts);
    var html = '<defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1AA6A8"/><stop offset="1" stop-color="#E8C15A"/></linearGradient><linearGradient id="sfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8C15A" stop-opacity=".32"/><stop offset="1" stop-color="#1AA6A8" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + line + " L" + sx(4) + ",62 L" + sx(0) + ',62 Z" fill="url(#sfill)"/>' +
      '<path class="draw" d="' + line + '" fill="none" stroke="url(#sg)" stroke-width="2.5" stroke-linecap="round"/>';
    ST.hi.forEach(function (v, i) {
      html += '<circle data-i="' + i + '" cx="' + sx(i) + '" cy="' + sy(v) + '" r="3.5" fill="#E8C15A" stroke="#E8C15A" stroke-width="2"/>' +
        '<text x="' + sx(i) + '" y="74" text-anchor="middle" font-size="11" fill="rgba(255,255,255,.75)">' + (7 + i) + "</text>";
    });
    spark.innerHTML = html;
    onDay(function (i) {
      var d = D[i], numeric = /\d/.test(d.wind);
      swapText(big, d.wind.replace(" km/h",""));
      big.classList.toggle("small", !numeric);
      unit.style.display = numeric ? "" : "none";
      ["stage","gusts","seaShort","rainShort","long"].forEach(function (k) { swapText($("[data-f=" + k + "]", card), d[k]); });
      $$("circle", spark).forEach(function (c) {
        var on = +c.getAttribute("data-i") === i;
        c.setAttribute("r", on ? "6.5" : "3.5"); c.setAttribute("fill", on ? "#FFFFFF" : "#E8C15A");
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
    var T = ST.track || [], DT = ST.dayTrack || [];
    /* Schematic projection fitted to the drawing's own landmarks:
       longitude 73.5E (Maldives chain) = x 110, 82.5E = x 460; latitude 4.17N (Malé) = y 105, 1.92N (Laamu) = y 195. */
    var px = function (lon) { return 110 + (460 - 110) / (82.5 - 73.5) * (lon - 73.5); };
    var py = function (lat) { return 105 + (195 - 105) / (4.17 - 1.92) * (4.17 - lat); };
    var P = T.map(function (q) { return [px(q.lon), py(q.lat)]; });
    var n = P.length;
    var cum = [0];
    for (var c = 1; c < n; c++) cum.push(cum[c - 1] + Math.hypot(P[c][0] - P[c - 1][0], P[c][1] - P[c - 1][1]));
    function posAt(u) {
      u = Math.max(0, Math.min(n - 1, u));
      var i = Math.min(n - 2, Math.floor(u)), f = u - i;
      return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f];
    }
    function normalAt(i) {
      var a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      return [-dy / L, dx / L];
    }
    function widthAt(i) { return 7 + 17 * i / (n - 1); }
    var up = [], dn = [];
    for (var k = 0; k < n; k++) {
      var nm = normalAt(k), w = widthAt(k);
      up.push((P[k][0] + nm[0] * w).toFixed(1) + "," + (P[k][1] + nm[1] * w).toFixed(1));
      dn.push((P[k][0] - nm[0] * w).toFixed(1) + "," + (P[k][1] - nm[1] * w).toFixed(1));
    }
    var cone = up.join(" ") + " " + dn.reverse().join(" ");
    var h = '<defs><radialGradient id="sea" cx="70%" cy="30%" r="90%"><stop offset="0" stop-color="#F3F9FD"/><stop offset="1" stop-color="#DCECF7"/></radialGradient></defs>' +
      '<rect width="520" height="340" rx="18" fill="url(#sea)"/>' +
      '<g class="swell" opacity=".5"><path d="M-40 312 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#C9DEEC" stroke-width="2"/></g>' +
      '<ellipse cx="390" cy="38" rx="46" ry="20" fill="#fff" stroke="#D3DEE8"/><text x="390" y="43" text-anchor="middle" font-size="14" fill="' + C.grey + '">Sri Lanka</text>' +
      '<rect x="86" y="85" width="48" height="130" rx="14" fill="rgba(26,166,168,.22)"/>' +
      '<line x1="110" x2="110" y1="40" y2="275" stroke="#9DB6C6" stroke-width="2"/>';
    [55, 105, 195, 265].forEach(function (y) { h += '<circle cx="110" cy="' + y + '" r="5.5" fill="' + C.head + '"/>'; });
    h += '<text x="124" y="60" font-size="15" fill="' + C.grey + '">North atolls</text>' +
      '<text x="124" y="110" font-size="17" fill="' + C.head + '" font-weight="600">Malé</text>' +
      '<text x="124" y="200" font-size="17" fill="' + C.head + '" font-weight="600">Laamu</text>' +
      '<text x="124" y="270" font-size="15" fill="' + C.grey + '">Addu (south)</text>' +
      '<text x="124" y="228" font-size="14" fill="' + C.grey + '">Crossed near Kadhdhoo, early 11 Dec</text>' +
      '<line x1="10" x2="510" y1="240" y2="240" stroke="#B7C9D6" stroke-dasharray="3 6"/>' +
      '<text x="510" y="256" text-anchor="end" font-size="14" fill="' + C.grey + '">Equator (approximate)</text>' +
      '<polygon points="' + cone + '" fill="rgba(26,166,168,.16)"/>' +
      '<polyline class="track" points="' + P.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '" fill="none" stroke="' + C.peri + '" stroke-width="2.5" stroke-dasharray="8 7"/>';
    /* small dots for the 12-hourly forecast points */
    for (var q = 1; q < n; q++) {
      if (DT.indexOf(q) !== -1) continue;
      h += '<circle cx="' + P[q][0].toFixed(1) + '" cy="' + P[q][1].toFixed(1) + '" r="2.6" fill="' + C.peri + '" opacity=".7"/>';
    }
    /* day markers: one per day that has a published position */
    var marks = [];
    for (var i = 0; i < D.length; i++) {
      var ti = DT[i];
      if (ti == null || marks.some(function (m) { return m.ti === ti; })) continue;
      marks.push({i: i, ti: ti});
    }
    /* day-number labels: hand-placed offsets (dx, dy) so they stay clear of the atoll names */
    var LAB_OFF = {"7":[20, 6], "8":[20, 10], "9":[4, -24], "10":[4, -24], "11":[18, -12], "12":[-18, 24]};
    marks.forEach(function (m) {
      var p = P[m.ti];
      var days = [];
      for (var j = 0; j < D.length; j++) if (DT[j] === m.ti) days.push(D[j].num);
      /* the last on-map point is 11 Dec 8:00 PM; 12–14 Dec positions are off the map, so they share that marker */
      var lab = days[0] >= 13 ? "" : String(days[0]);
      var off = LAB_OFF[lab] || [0, 26];
      h += '<g class="dmark" data-i="' + m.i + '" data-ti="' + m.ti + '" tabindex="0" role="button" aria-label="' + D[m.i].long + '" style="cursor:pointer">' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="16" fill="transparent"/>' +
        '<circle class="dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="#fff" stroke="' + C.peri + '" stroke-width="2"/>' +
        '<text x="' + (p[0] + off[0]).toFixed(1) + '" y="' + (p[1] + off[1]).toFixed(1) + '" text-anchor="middle" font-size="14" fill="' + C.grey + '">' + lab + "</text></g>";
    });
    h += '<circle cx="440" cy="305" r="6" fill="#9AA9B5"/><line x1="430" y1="309" x2="392" y2="322" stroke="#9AA9B5" stroke-width="2" stroke-dasharray="4 4"/>' +
      '<text x="510" y="284" text-anchor="end" font-size="14" fill="' + C.head + '">Cyclone Bertrand</text>' +
      '<text x="510" y="299" text-anchor="end" font-size="14" fill="' + C.grey + '">south of the equator, moving away</text>' +
      '<g id="marker"><circle class="pulse" r="12" fill="none" stroke="' + C.peri + '" stroke-width="2"/>' +
      '<circle r="9.5" fill="' + C.peri + '" stroke="#fff" stroke-width="2.5"/>' +
      '<path d="M-4 -1 a4 4 0 1 1 4 5 M4 1 a4 4 0 1 1 -4 -5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>';
    svg.innerHTML = h;
    var marker = $("#marker", svg);
    $$(".dmark", svg).forEach(function (g) {
      var go = function () { setDay(+g.getAttribute("data-i"), "map"); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    var tCur = DT[day] == null ? 0 : DT[day], raf = 0;
    function place(u) {
      var p = posAt(u);
      marker.setAttribute("transform","translate(" + p[0].toFixed(1) + "," + p[1].toFixed(1) + ")");
    }
    onDay(function (i) {
      marker.style.opacity = i >= 5 ? "0.4" : "1";
      $$(".dmark", svg).forEach(function (g) { $(".dot", g).setAttribute("fill", +g.getAttribute("data-ti") === DT[i] ? C.peri : "#fff"); });
      var from = tCur, to = DT[i] == null ? 0 : DT[i];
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
    $$(".dmark", svg).forEach(function (g) { $(".dot", g).setAttribute("fill", +g.getAttribute("data-ti") === DT[day] ? C.peri : "#fff"); });

    /* position readout under the map */
    var box = $("#trackNow");
    if (box) {
      var showPos = function (i) {
        var p = T[DT[i]]; if (!p) return;
        var later = i >= 5;
        box.innerHTML = '<span class="tn-day">' + D[i].short + '</span>' +
          '<span class="tn-pos">' + (later ? (ST.laterNote || "") : "Storm centre: " +
          p.lat.toFixed(1) + "°N, " + p.lon.toFixed(1) + "°E · " + p.cat) + "</span>" +
          '<span class="tn-when">' + (later ? "RSMC forecast, 1:30 AM 12 Dec" : p.when + " MVT" + (p.km ? " · " + p.km : (!p.obs ? " · forecast" : ""))) + "</span>";
      };
      onDay(showPos);
      showPos(day);
    }
  }

  /* ---------- scrubber + swipe cards ---------- */
  function initScrubber() {
    var sliders = $$(".scrub"); if (!sliders.length) return;
    sliders.forEach(function (s) {
      s.addEventListener("input", function () { setDay(+s.value, "scrub"); });
    });
    onDay(function (i) {
      sliders.forEach(function (s) {
        s.value = String(i);
        s.setAttribute("aria-valuetext", D[i].long);
        var fill = s.parentNode && s.parentNode.querySelector(".scrub-fill");
        if (fill) fill.style.width = (i / (D.length - 1)) * 100 + "%";
      });
    });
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
    var px = function (i) { return X0 + i * (X1 - X0) / 4; }, py = function (v) { return Y0 - v / 125 * (Y0 - Y1); };
    var hiP = ST.hi.map(function (v, i) { return [px(i), py(v)]; }), loP = ST.lo.map(function (v, i) { return [px(i), py(v)]; });
    var band = smooth(hiP) + " L" + px(4) + "," + py(ST.lo[4]) + " " + smooth(loP.slice().reverse()).replace(/^M[^C]*/, "") + " Z";
    var gustSegs = [], seg = [];
    ST.gust.forEach(function (g, i) { if (g === null) { if (seg.length > 1) gustSegs.push(seg); seg = []; } else seg.push(i); });
    if (seg.length > 1) gustSegs.push(seg);
    var h = '<defs><linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1AA6A8" stop-opacity=".38"/><stop offset="1" stop-color="#1AA6A8" stop-opacity=".08"/></linearGradient></defs>' +
      '<rect id="hcol" y="' + (Y1 - 8) + '" width="' + colW + '" height="' + (Y0 - Y1 + 16) + '" rx="10" fill="rgba(26,166,168,.12)"/>';
    [0, 25, 50, 75, 100, 125].forEach(function (t) {
      h += '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + py(t) + '" y2="' + py(t) + '" stroke="' + C.border + '"/>' +
        '<text x="' + (X0 - 10) + '" y="' + (py(t) + 4) + '" text-anchor="end" font-size="15" fill="' + C.grey + '">' + t + "</text>";
    });
    h += '<text x="' + (X0 - 10) + '" y="' + (Y1 - 14) + '" text-anchor="end" font-size="15" fill="' + C.grey + '">km/h</text>' +
      '<path d="' + band + '" fill="url(#bf)"/>' +
      '<path class="draw" d="' + smooth(hiP) + '" fill="none" stroke="#1AA6A8" stroke-width="2"/>' +
      '<path class="draw" d="' + smooth(loP) + '" fill="none" stroke="#1AA6A8" stroke-width="2"/>' +
      gustSegs.map(function (seg) { return '<path class="draw" d="' + smooth(seg.map(function (i) { return [px(i), py(ST.gust[i])]; })) + '" fill="none" stroke="#E8C15A" stroke-width="3" stroke-linecap="round"/>'; }).join("");
    ST.gust.forEach(function (g, i) {
      if (g === null) return;
      h += '<circle class="gdot" data-i="' + i + '" cx="' + px(i) + '" cy="' + py(g) + '" r="4.5" fill="#E8C15A" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + (px(i) + (i === 0 ? 14 : 0)) + '" y="' + (py(g) - 12) + '" text-anchor="middle" font-size="15" fill="' + C.head + '">' + g + "</text>";
    });
    for (var i = 0; i < 5; i++) h += '<text x="' + px(i) + '" y="' + (Y0 + 22) + '" text-anchor="middle" font-size="15" fill="' + C.grey + '">' + D[i].wd + " " + D[i].num + "</text>";
    h += '<text x="' + (px(0) + 8) + '" y="' + (py(ST.lo[0]) + 20) + '" font-size="15" fill="' + C.head + '">Sustained wind range</text>' +
      '<text x="' + (px(0) + 8) + '" y="' + (py(60) - 26) + '" font-size="15" fill="' + C.head + '">Gusts</text>' +
      (ST.gust[3] === null ? '<text x="' + px(3) + '" y="' + py(52) + '" text-anchor="middle" font-size="13" fill="' + C.grey + '">No gust figure for 10 Dec</text>' : "");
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

  /* ---------- atoll chain ---------- */
  var ATOLLS = [
    {id:"ha", name:"Haa Alif", short:"HA", region:"north", lat:6.98, xo:-8},
    {id:"hdh", name:"Haa Dhaalu", short:"HDh", region:"north", lat:6.62, xo:-14},
    {id:"sh", name:"Shaviyani", short:"Sh", region:"north", lat:6.28, xo:2},
    {id:"n", name:"Noonu", short:"N", region:"north", lat:5.92, xo:8},
    {id:"r", name:"Raa", short:"R", region:"north", lat:5.62, xo:-18},
    {id:"b", name:"Baa", short:"B", region:"north", lat:5.18, xo:-22},
    {id:"lh", name:"Lhaviyani", short:"Lh", region:"north", lat:5.32, xo:28},
    {id:"k", name:"Kaafu · Malé", short:"K", region:"central", lat:4.25, xo:10},
    {id:"aa", name:"Alif Alif", short:"AA", region:"central", lat:4.02, xo:-26},
    {id:"adh", name:"Alif Dhaal", short:"ADh", region:"central", lat:3.72, xo:-24},
    {id:"v", name:"Vaavu", short:"V", region:"central", lat:3.28, xo:22},
    {id:"f", name:"Faafu", short:"F", region:"central", lat:3.12, xo:-28},
    {id:"m", name:"Meemu", short:"M", region:"central", lat:2.98, xo:8},
    {id:"dh", name:"Dhaalu", short:"Dh", region:"central", lat:2.72, xo:-16},
    {id:"th", name:"Thaa", short:"Th", region:"central", lat:2.28, xo:0},
    {id:"l", name:"Laamu", short:"L", region:"central", lat:1.92, xo:10},
    {id:"ga", name:"Gaafu Alifu", short:"GA", region:"south", lat:0.72, xo:4},
    {id:"gdh", name:"Gaafu Dhaalu", short:"GDh", region:"south", lat:0.30, xo:-8},
    {id:"gn", name:"Gnaviyani", short:"Gn", region:"south", lat:-0.30, xo:8},
    {id:"s", name:"Addu (Seenu)", short:"S", region:"south", lat:-0.64, xo:-4}
  ];
  var ISLANDS = [
    ["Dhidhdhoo","ha","Dhiddhoo"],["Hoarafushi","ha"],["Kelaa","ha"],["Ihavandhoo","ha"],["Baarah","ha"],["Filladhoo","ha"],["Maarandhoo","ha"],["Mulhadhoo","ha"],["Muraidhoo","ha"],["Thakandhoo","ha"],["Thuraakunu","ha"],["Uligamu","ha"],["Utheemu","ha"],["Vashafaru","ha"],
    ["Kulhudhuffushi","hdh"],["Nolhivaranfaru","hdh"],["Nellaidhoo","hdh"],["Hanimaadhoo","hdh"],["Finey","hdh"],["Naivaadhoo","hdh"],["Nolhivaram","hdh"],["Kurinbi","hdh"],["Kumundhoo","hdh"],["Neykurendhoo","hdh"],["Vaikaradhoo","hdh"],["Makunudhoo","hdh"],["Hirimaradhoo","hdh"],
    ["Funadhoo","sh"],["Komandoo","sh"],["Milandhoo","sh"],["Bileffahi","sh"],["Feevah","sh"],["Feydhoo (Shaviyani)","sh"],["Foakaidhoo","sh"],["Goidhoo (Shaviyani)","sh"],["Kanditheemu","sh"],["Lhaimagu","sh"],["Maaungoodhoo","sh"],["Maroshi","sh"],["Narudhoo","sh"],["Noomaraa","sh"],
    ["Manadhoo","n"],["Velidhoo","n"],["Holhudhoo","n"],["Foddhoo","n"],["Henbadhoo","n"],["Kendhikulhudhoo","n"],["Kudafari","n"],["Landhoo","n"],["Lhohi","n"],["Maafaru","n"],["Maalhendhoo","n"],["Magoodhoo (Noonu)","n"],["Miladhoo","n"],
    ["Ungoofaaru","r"],["Alifushi","r"],["Dhuvaafaru","r"],["Inguraidhoo","r"],["Angolhitheemu","r"],["Fainu","r"],["Hulhudhuffaaru","r"],["Innamaadhoo","r"],["Kinolhas","r"],["Maakurathu","r"],["Maduvvaree (Raa)","r"],["Meedhoo (Raa)","r"],["Rasgetheemu","r"],["Rasmaadhoo","r"],["Vaadhoo (Raa)","r"],
    ["Eydhafushi","b"],["Thulhaadhoo","b"],["Dharavandhoo","b"],["Kamadhoo","b"],["Dhonfanu","b"],["Fehendhoo","b"],["Fulhadhoo","b"],["Goidhoo (Baa)","b"],["Hithaadhoo","b"],["Kendhoo","b"],["Kihaadhoo","b"],["Kudarikilu","b"],["Maalhos (Baa)","b"],
    ["Naifaru","lh"],["Hinnavaru","lh"],["Kurendhoo","lh"],["Maafilaafushi","lh"],["Olhuvelifushi","lh"],["Ookolhufinolhu","lh"],
    ["Malé","k"],["Hulhumalé","k"],["Villingili","k","Villimalé"],["Maafushi","k"],["Thulusdhoo","k"],["Guraidhoo","k"],["Himmafushi","k"],["Dhiffushi","k"],["Huraa","k"],["Kaashidhoo","k"],["Gaafaru","k"],["Gulhi","k"],
    ["Rasdhoo","aa"],["Ukulhas","aa"],["Feridhoo","aa"],["Mathiveri","aa"],["Bodufolhudhoo","aa"],["Himandhoo","aa"],["Maalhos (Alif Alif)","aa"],["Thoddoo","aa"],["Fesdhoo","aa"],
    ["Mahibadhoo","adh"],["Maamigili","adh","Maamingili"],["Dhangethi","adh"],["Dhigurah","adh"],["Fenfushi","adh"],["Mandhoo","adh"],["Dhidhdhoo (Alif Dhaal)","adh","Dhiddhoo"],["Haggnaameedhoo","adh"],["Kunburudhoo","adh"],["Omadhoo (Alif Dhaal)","adh"],
    ["Felidhoo","v"],["Keyodhoo","v"],["Rakeedhoo","v"],["Fulidhoo","v"],["Thinadhoo (Vaavu)","v"],
    ["Muli","m"],["Dhiggaru","m"],["Kolhufushi","m"],["Mulah","m","Mulak"],["Maduvvaree (Meemu)","m"],["Naalaafushi","m"],["Raimmandhoo","m"],["Veyvah","m"],
    ["Nilandhoo","f"],["Feeali","f"],["Bilehdhoo","f","Bileddhoo"],["Dharanboodhoo","f"],["Magoodhoo (Faafu)","f"],
    ["Kudahuvadhoo","dh"],["Meedhoo (Dhaalu)","dh"],["Rinbudhoo","dh"],["Bandidhoo","dh"],["Hulhudheli","dh"],["Maaenboodhoo","dh"],["Vaanee","dh"],
    ["Veymandoo","th"],["Thimarafushi","th"],["Kinbidhoo","th"],["Guraidhoo (Thaa)","th"],["Burunee","th"],["Vilufushi","th"],["Madifushi","th"],["Dhiyamingili","th"],["Gaadhiffushi","th"],["Omadhoo (Thaa)","th"],["Hirilandhoo","th"],["Kandoodhoo","th"],["Vandhoo","th"],
    ["Fonadhoo","l"],["Gan (Laamu)","l"],["Isdhoo","l"],["Maamendhoo","l"],["Hithadhoo (Laamu)","l"],["Dhanbidhoo","l"],["Kunahandhoo","l"],["Maabaidhoo","l"],["Maavah","l"],["Mundoo","l"],["Kalaidhoo","l"],
    ["Villingili (GA)","ga"],["Dhaandhoo","ga"],["Dhevvadhoo","ga"],["Gemanafushi","ga"],["Kanduhulhudhoo","ga"],["Kolamaafushi","ga"],["Kondey","ga"],["Maamendhoo (GA)","ga"],["Nilandhoo (GA)","ga"],
    ["Thinadhoo","gdh"],["Fiyoaree","gdh"],["Gadhdhoo","gdh"],["Vaadhoo","gdh"],["Madaveli","gdh"],["Fares-Maathodaa","gdh"],["Hoandeddhoo","gdh"],["Nadellaa","gdh"],["Rathafandhoo","gdh"],
    ["Fuvahmulah","gn"],
    ["Hithadhoo","s"],["Maradhoo","s"],["Feydhoo","s"],["Hulhudhoo","s"],["Meedhoo","s"],["Gan (Addu)","s"],["Addu City","s"],["Maradhoo-Feydhoo","s"]
  ];
  /* Qualitative tint only, from existing regional bulletin text — not a measured per-atoll figure. */
  var LEVEL_COL = ["#8AA0AA","#1488A8","#2ECF9A","#E8C15A"];
  /* 12 Dec: MMS Alert White, Raa to Meemu, until 2 AM (ended); easing elsewhere. */
  var WHITE_12 = ["r","b","lh","k","aa","adh","v","m"];
  function regionLevel(region, i, id) {
    if (i < 3) return (region === "south" && i <= 1) ? 1 : 0;
    if (i === 5) return WHITE_12.indexOf(id) !== -1 ? 2 : 1;
    if (i <= 4) return (region === "central" && i >= 4) ? 3 : 2;
    return 1;
  }
  function normQ(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "");
  }

  function initAtoll() {
    var box = $("#atollApp"); if (!box) return;
    var svg = $("#atollChain");
    var sheet = $("#atollSheet"), backdrop = $("#sheetBackdrop"), closeBtn = $("#sheetClose");
    var selected = null, lastFocus = null;
    var CX = 148, Y0 = 36, Y1 = 944;
    var latMax = 7.15, latMin = -0.85;
    function py(lat) { return Y0 + (latMax - lat) / (latMax - latMin) * (Y1 - Y0); }
    function atollById(id) { for (var i = 0; i < ATOLLS.length; i++) if (ATOLLS[i].id === id) return ATOLLS[i]; return null; }

    var spinePts = ATOLLS.slice().sort(function (a, b) { return b.lat - a.lat; }).map(function (a) { return [CX + a.xo, py(a.lat)]; });
    var path = smooth(spinePts);
    var laamu = ATOLLS.filter(function (a) { return a.id === "l"; })[0];
    var gaafu = ATOLLS.filter(function (a) { return a.id === "ga"; })[0];
    var h = '<defs><linearGradient id="spine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1488A8"/><stop offset=".55" stop-color="#2ECF9A"/><stop offset="1" stop-color="#E8C15A"/></linearGradient></defs>';
    h += '<path d="' + path + '" fill="none" stroke="url(#spine)" stroke-width="3" stroke-linecap="round" opacity=".55"/>';
    if (laamu && gaafu) {
      h += '<text x="' + (CX + 36) + '" y="' + ((py(laamu.lat) + py(gaafu.lat)) / 2) + '" class="code">One and a Half Degree Channel</text>';
    }
    ATOLLS.forEach(function (a) {
      var x = CX + a.xo, y = py(a.lat);
      var right = a.xo >= 4;
      var lx = right ? x + 20 : x - 20;
      var anchor = right ? "start" : "end";
      h += '<g class="atoll-node" data-id="' + a.id + '" tabindex="0" role="button" aria-label="' + a.name + ', ' + ST.regions[a.region].label + '">';
      h += '<circle class="glowc" cx="' + x + '" cy="' + y + '" r="18" fill="' + LEVEL_COL[0] + '" opacity="0"/>';
      h += '<circle class="hit" cx="' + x + '" cy="' + y + '" r="20" fill="transparent"/>';
      h += '<circle class="dot" cx="' + x + '" cy="' + y + '" r="8" fill="' + LEVEL_COL[0] + '" stroke="#fff" stroke-width="2"/>';
      h += '<text class="lab" x="' + lx + '" y="' + (y - 2) + '" text-anchor="' + anchor + '">' + a.name + "</text>";
      h += '<text class="code" x="' + lx + '" y="' + (y + 13) + '" text-anchor="' + anchor + '">' + a.short + " · " + (a.region === "north" ? "North" : a.region === "south" ? "South" : "Central") + "</text>";
      h += "</g>";
    });
    svg.innerHTML = h;

    function paint() {
      ATOLLS.forEach(function (a) {
        var lv = regionLevel(a.region, day, a.id);
        var g = svg.querySelector('.atoll-node[data-id="' + a.id + '"]');
        if (!g) return;
        var on = selected === a.id;
        var dot = $(".dot", g), glow = $(".glowc", g);
        dot.setAttribute("fill", LEVEL_COL[lv]);
        dot.setAttribute("r", on ? "11" : "8");
        dot.setAttribute("stroke", on ? C.navy : "#fff");
        glow.setAttribute("fill", LEVEL_COL[lv]);
        glow.setAttribute("opacity", lv === 0 ? (on ? ".28" : "0") : (on ? ".45" : ".28"));
        glow.setAttribute("r", on ? "26" : (lv > 1 ? "20" : "16"));
        g.setAttribute("aria-current", on ? "true" : "false");
      });
    }
    function windowLine(i) {
      if (i < 3) return D[i].short + ": before Kaani's effects (from Thu 10 Dec)";
      if (i <= 4) return D[i].short + ": during Kaani's passage";
      if (i === 5) return D[i].short + ": Kaani moving away; MMS normal weather from 4 AM";
      return D[i].short + ": after Kaani; MMS normal weather";
    }
    function openSheet(id) {
      var a = atollById(id); if (!a) return;
      selected = id;
      var r = ST.regions[a.region], d = D[day];
      $("#sheetTitle").textContent = a.name;
      var rShort = a.region === "north" ? "Northern atolls" : a.region === "south" ? "Southern atolls" : "Central atolls";
      $("#sheetRegion").textContent = rShort + " · " + a.short;
      var pill = $("#sheetPill");
      pill.className = "status-pill " + (day < 3 ? "before" : "inside");
      pill.textContent = windowLine(day);
      var gust = (d.gusts && d.gusts !== "Not yet forecast") ? "; gusts " + d.gusts.toLowerCase() : "";
      var bits = [
        "Rain: " + d.rainShort + ".",
        "Wind: " + d.wind + (d.windNote ? " " + d.windNote : "") + gust + ".",
        "Sea: " + d.seaShort + ".",
        "From the MMS / RSMC outlook for this day, not a separate forecast for this atoll."
      ];
      if (a.region === "south" && day <= 1) bits.push("On 7 December, MMS expected rain across the southern atolls over the next 24 hours.");
      else if (day < 3) bits.push("Land conditions expected to stay calm until about 10 December.");
      else if (day >= 6) bits.push("Kaani has passed. MMS: normal weather from 4 AM 12 Dec; no active MMS alerts (13 Dec).");
      else if (day === 5) bits.push("Conditions easing as Kaani weakened and moved away west (RSMC).");
      else if (a.region === "central") bits.push("MMS expected the central atolls, Malé to Laamu, to be hit hardest — especially Friday and Saturday.");
      else if (a.region === "north") bits.push("Before the storm, an MMS meteorologist named the north, with the central atolls, among the areas likely to feel the greatest impact.");
      else bits.push("Most significant effects for the Maldives: 10–12 December.");
      var tp = (ST.track || [])[(ST.dayTrack || [])[day]];
      if (tp && day <= 4) bits.push("Storm centre (RSMC" + (!tp.obs ? " forecast" : "") + ", " + tp.when + " MVT): " + tp.lat.toFixed(1) + "°N, " + tp.lon.toFixed(1) + "°E, " + tp.cat.toLowerCase().replace("kaani", "Kaani") + ".");
      else if (tp) bits.push(ST.laterNote || "");
      /* Approximate atoll latitudes against the RSMC track (IMD Bulletin No. 35, 1:30 AM MVT 12 Dec): crossed the chain close to Kadhdhoo 1-2 AM 11 Dec;
         deep depression 2.5N 71.5E at 11 PM 11 Dec, moving W (WML 2.6N 70.0E 5 PM 12 Dec). */
      if (["m","dh","th","l"].indexOf(a.id) !== -1 && day === 3) bits.push("MMS Red Warning, Meemu to Laamu, 9 PM 10 Dec to 7 AM 11 Dec: landfall between Meemu and Laamu; torrential rain, flooding, gusts 70 mph, very rough seas, storm surge.");
      if (["b","aa","adh","k","v","f"].indexOf(a.id) !== -1 && day === 3) bits.push("MMS Yellow Advisory, Baa to Vaavu, 11 PM 10 Dec to 5 AM 11 Dec: winds 25–30 mph, gusts 50 mph, rough seas.");
      if (["m","dh","th","l"].indexOf(a.id) !== -1 && day === 4) bits.push("MMS (11 Dec): Kaani's centre crossed close to here, with very strong winds and tidal surges; flooding on several islands.");
      if (["m","dh","th","l"].indexOf(a.id) !== -1 && day === 4) bits.push("MMS Red Warning, Meemu to Laamu, 7 AM to 1 PM 11 Dec: Kaani about 103 km west-northwest of Kadhdhoo, 65–75 mph, gusts 80 mph; weakening to a cyclonic storm around 11 AM.");
      if (["b","lh","k","aa","adh","v","f","m","dh","th","l"].indexOf(a.id) !== -1 && day === 4) bits.push("MMS Yellow Alert, Baa to Laamu including Greater Malé, 5 AM to 10 AM 11 Dec: heavy rain, winds 25–30 mph, gusts 50 mph, rough seas.");
      if (["r","b","lh","k","aa","adh","v","m"].indexOf(a.id) !== -1 && (day === 4 || day === 5)) bits.push("MMS Alert White, Raa to Meemu, from 2 PM 11 Dec until 2 AM 12 Dec (now ended): winds 22–27 mph, gusts 40–45 mph, rough seas.");
      if (a.id === "l") bits.push("MMS (8 Dec): strong effects were expected as far south as Laamu.");
      if (a.lat >= 1.5 && a.lat <= 3.0) bits.push("Kaani's centre crossed the chain close to Kadhdhoo between 1 and 2 AM 11 Dec (RSMC), within the 1.5–3.0°N band; the landfall process was completed by 10 AM. It then moved away west and weakened, and has passed.");
      else if (a.lat > 3.0 && a.lat <= 4.3) bits.push("Just north of the RSMC crossing band (1.5–3.0°N).");
      else if (a.region === "south") bits.push("South of the RSMC crossing band (1.5–3.0°N), which passed close to Kadhdhoo.");
      else bits.push("North of the RSMC track, which stayed south of about 3.0°N near the islands.");
      if (["m","f","dh","th","l"].indexOf(a.id) !== -1 && day >= 5) bits.push("State of Regional Disaster in force for Meemu, Faafu, Dhaalu, Thaa and Laamu for 30 days from 12 Dec.");
      $("#sheetBits").innerHTML = bits.map(function (b) { return "<li>" + b + "</li>"; }).join("");
      lastFocus = document.activeElement;
      sheet.hidden = false;
      sheet.classList.add("open");
      if (backdrop) backdrop.hidden = false;
      if (closeBtn) closeBtn.focus();
      paint();
    }
    function hideSheet() {
      sheet.classList.remove("open");
      var phone = window.matchMedia("(max-width: 760px)").matches;
      if (backdrop) backdrop.hidden = true;
      if (phone) {
        if (reduce) sheet.hidden = true;
        else setTimeout(function () { if (!sheet.classList.contains("open")) sheet.hidden = true; }, 350);
      } else {
        sheet.hidden = true;
        $("#sheetTitle").textContent = "Choose an atoll";
      }
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (err) {} }
    }

    svg.querySelectorAll(".atoll-node").forEach(function (g) {
      var go = function () { openSheet(g.getAttribute("data-id")); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    if (closeBtn) closeBtn.addEventListener("click", hideSheet);
    if (backdrop) backdrop.addEventListener("click", hideSheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("open")) hideSheet(); });

    var chips = $("#atollDays");
    if (chips) chipRow(chips, function (d) { return d.short; });

    onDay(function () {
      paint();
      if (selected && sheet.classList.contains("open")) openSheet(selected);
    });
    paint();

    /* Find my island */
    var input = $("#islandFind"), list = $("#islandSugs"), active = -1, matches = [];
    function hideSugs() { list.hidden = true; input.setAttribute("aria-expanded","false"); active = -1; }
    function showSugs(items) {
      matches = items;
      list.innerHTML = items.slice(0, 8).map(function (it, i) {
        var a = atollById(it[1]);
        return '<li role="presentation"><button type="button" role="option" id="sug' + i + '" aria-selected="false"><span>' + it[0] + '</span><span class="sug-atoll">' + (a ? a.name : "") + "</span></button></li>";
      }).join("") || '<li><button type="button" disabled>No matching island in this list</button></li>';
      list.hidden = false;
      input.setAttribute("aria-expanded","true");
      $$("button", list).forEach(function (b, i) {
        b.addEventListener("click", function () { if (matches[i]) pickIsland(matches[i]); });
      });
    }
    function pickIsland(it) {
      input.value = it[0];
      hideSugs();
      openSheet(it[1]);
      var node = svg.querySelector('.atoll-node[data-id="' + it[1] + '"]');
      if (node && node.scrollIntoView) node.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
    input.addEventListener("input", function () {
      var q = normQ(input.value.trim());
      if (!q) { hideSugs(); return; }
      /* Tolerant of case, accents, hyphens/spaces/dots and any alternate names stored in it[2]. */
      function flat(s) { return normQ(s).replace(/[\s\-–.'’]/g, ""); }
      var fq = flat(q);
      function matches(it) {
        if (flat(it[0]).indexOf(fq) !== -1) return true;
        return !!it[2] && flat(it[2]).indexOf(fq) !== -1;
      }
      /* Names that start with the query come first, so a short query (e.g. "fee") shows the best fits. */
      var hits = ISLANDS.filter(matches).map(function (it, i) { return [it, i]; });
      hits.sort(function (a, b) {
        var pa = flat(a[0][0]).indexOf(fq) === 0 || (a[0][2] && flat(a[0][2]).indexOf(fq) === 0) ? 0 : 1;
        var pb = flat(b[0][0]).indexOf(fq) === 0 || (b[0][2] && flat(b[0][2]).indexOf(fq) === 0) ? 0 : 1;
        return pa - pb || a[1] - b[1];
      });
      hits = hits.map(function (x) { return x[0]; });
      showSugs(hits);
    });
    input.addEventListener("keydown", function (e) {
      var btns = $$("button", list).filter(function (b) { return !b.disabled; });
      if (e.key === "ArrowDown" && !list.hidden && btns.length) { e.preventDefault(); active = Math.min(btns.length - 1, active + 1); btns.forEach(function (b, i) { b.setAttribute("aria-selected", i === active ? "true" : "false"); }); }
      else if (e.key === "ArrowUp" && !list.hidden && btns.length) { e.preventDefault(); active = Math.max(0, active - 1); btns.forEach(function (b, i) { b.setAttribute("aria-selected", i === active ? "true" : "false"); }); }
      else if (e.key === "Enter" && !list.hidden) { e.preventDefault(); if (active >= 0 && matches[active]) pickIsland(matches[active]); else if (matches[0]) pickIsland(matches[0]); }
      else if (e.key === "Escape") { hideSugs(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".find")) hideSugs(); });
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
      msg.textContent = n === 0 ? "Tick off what you have already done." :
        n < 4 ? "A good start. Keep going through the list." :
        n < tot ? "Nearly there." :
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
    if (reset) reset.addEventListener("click", function () { state = state.map(function () { return false; }); $$(".check", list).forEach(function (b) { b.setAttribute("aria-pressed","false"); }); update(); });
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

  /* ---------- heatmap tints + wind-streak field ---------- */
  function parseKmh(s) {
    if (!s) return null;
    var m = String(s).match(/(\d+)(?:\s*[–-]\s*(\d+))?/);
    if (!m) return null;
    return m[2] ? (parseInt(m[1], 10) + parseInt(m[2], 10)) / 2 : parseInt(m[1], 10);
  }
  function heatColor(v) {
    var stops = [[0, [10, 58, 92]], [20, [20, 136, 168]], [40, [26, 166, 168]], [60, [46, 207, 154]], [80, [212, 222, 74]], [100, [232, 193, 90]]];
    if (v <= stops[0][0]) return "rgb(" + stops[0][1].join(",") + ")";
    for (var i = 1; i < stops.length; i++) {
      if (v <= stops[i][0]) {
        var a = stops[i - 1], b = stops[i], t = (v - a[0]) / (b[0] - a[0]);
        return "rgb(" + a[1].map(function (c, j) { return Math.round(c + (b[1][j] - c) * t); }).join(",") + ")";
      }
    }
    return "rgb(" + stops[stops.length - 1][1].join(",") + ")";
  }
  function tint(el, v) {
    if (!el) return;
    el.style.color = (v == null || isNaN(v)) ? "" : heatColor(v);
  }
  function initHeatTints() {
    onDay(function (i) {
      var d = D[i], w = parseKmh(d.wind), g = parseKmh(d.gusts);
      tint($("[data-f=big]"), w);
      tint($("[data-f=gusts]"), g);
      tint($("[data-f=wind]"), w);
      $$(".day-card .dc-wind").forEach(function (el, j) { tint(el, parseKmh(D[j].wind)); });
    });
  }
  /* ---------- weather fx: one shared canvas loop ---------- */
  var isPhone = window.matchMedia("(max-width: 760px)").matches;
  var fxItems = [], fxRaf = 0, fxLast = 0;
  function fxLoop(now) {
    fxRaf = 0;
    if (document.visibilityState !== "visible") return;
    var dt = now - fxLast;
    if (isPhone && dt < 30) { fxRaf = requestAnimationFrame(fxLoop); return; }
    fxLast = now;
    var k = Math.min(2.2, dt / 16.7) || 1;
    for (var i = 0; i < fxItems.length; i++) if (fxItems[i].vis) fxItems[i].draw(k);
    fxRaf = requestAnimationFrame(fxLoop);
  }
  function fxStart() {
    if (!fxRaf && fxItems.length && document.visibilityState === "visible") { fxLast = performance.now(); fxRaf = requestAnimationFrame(fxLoop); }
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") fxStart();
    else if (fxRaf) { cancelAnimationFrame(fxRaf); fxRaf = 0; }
  });
  function fxAdd(host, canvas, make) {
    var ctx = canvas.getContext("2d"); if (!ctx) return;
    var it = { vis: true, w: 1, h: 1, ctx: ctx, host: host, onsize: null, draw: function () {} };
    var dpr = Math.min(window.devicePixelRatio || 1, isPhone ? 1.5 : 2);
    function size() {
      var r = host.getBoundingClientRect();
      it.w = Math.max(1, r.width); it.h = Math.max(1, r.height);
      canvas.width = Math.floor(it.w * dpr); canvas.height = Math.floor(it.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (it.onsize) it.onsize();
    }
    make(it); size(); fxItems.push(it);
    if ("ResizeObserver" in window) new ResizeObserver(size).observe(host); else window.addEventListener("resize", size);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { it.vis = es[es.length - 1].isIntersecting; }).observe(host);
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cloudSprite() {
    var c = document.createElement("canvas"); c.width = 360; c.height = 150;
    var x = c.getContext("2d");
    [[70, 92, 48], [130, 66, 60], [200, 74, 56], [262, 94, 46], [165, 100, 58]].forEach(function (p) {
      var g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2]);
      g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.55, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], p[2], 0, 7); x.fill();
    });
    return c;
  }
  function glowSprite() {
    var c = document.createElement("canvas"); c.width = 200; c.height = 200;
    var x = c.getContext("2d"), g = x.createRadialGradient(100, 100, 0, 100, 100, 100);
    g.addColorStop(0, "rgba(232,193,90,.55)"); g.addColorStop(0.35, "rgba(46,207,154,.18)"); g.addColorStop(1, "rgba(26,166,168,0)");
    x.fillStyle = g; x.fillRect(0, 0, 200, 200);
    return c;
  }
  var THEMES = {
    home:  { n: 38, cx: 0.74, cy: 0.18, clouds: 7, ca: 0.24, cy0: 10, cyH: 330 },
    map:   { n: 70, cx: 0.8,  cy: 0.5,  orbit: 34 },
    atoll: { n: 52, cx: 0.7,  cy: 0.4 },
    ready: { n: 30, cx: 0.7,  cy: 0.4,  clouds: 5, ca: 0.13, cy0: 0, cyH: 170 },
    help:  { n: 26, cx: 0.7,  cy: 0.4 }
  };
  function windMaker(theme) {
    var cfg = THEMES[theme] || { n: 48, cx: 0.74, cy: 0.36 };
    var cloudImg = cfg.clouds ? cloudSprite() : null, eyeImg = cfg.orbit ? glowSprite() : null, t = 0;
    return function (it) {
      var ctx = it.ctx, parts = [], clouds = [], orbs = [];
      function field(x, y) {
        var cx = it.w * cfg.cx, cy = it.h * cfg.cy, dx = x - cx, dy = y - cy;
        var dist = Math.sqrt(dx * dx + dy * dy) + 10, swirl = 160 / dist;
        return { vx: -0.7 + (-dy / dist) * swirl * 26, vy: 0.2 + (dx / dist) * swirl * 26 };
      }
      function spawn(edge) {
        var p = { x: Math.random() * it.w, y: Math.random() * it.h, age: 0, life: 50 + Math.random() * 90, hist: [] };
        if (edge) { p.x = it.w + 4; p.y = Math.random() * it.h; }
        return p;
      }
      it.onsize = function () {
        var n = Math.round(cfg.n * (isPhone ? 0.5 : 1)), i;
        parts = []; for (i = 0; i < n; i++) parts.push(spawn(false));
        clouds = [];
        var cn = Math.round((cfg.clouds || 0) * (isPhone ? 0.67 : 1));
        for (i = 0; i < cn; i++) clouds.push({ x: rnd(-150, it.w), y: cfg.cy0 + rnd(0, Math.min(cfg.cyH, it.h * 0.6)), s: rnd(0.8, 1.9), v: rnd(0.1, 0.3), d: rnd(0.3, 1), a: cfg.ca * rnd(0.55, 1) });
        orbs = [];
        var on = Math.round((cfg.orbit || 0) * (isPhone ? 0.6 : 1)), maxR = Math.max(60, Math.min(it.w * 0.62, it.h * 1.5));
        for (i = 0; i < on; i++) { var r = rnd(22, maxR); orbs.push({ a: rnd(0, 6.283), r: r, sp: 3.2 / (r + 50), hist: [], hot: Math.random() < 0.22 }); }
      };
      it.draw = function (k) {
        t += k;
        ctx.clearRect(0, 0, it.w, it.h);
        var i, j, sy = window.scrollY || 0;
        if (cloudImg) {
          for (i = 0; i < clouds.length; i++) {
            var c = clouds[i], sw = 360 * c.s * 0.9, sh = 150 * c.s * 0.9;
            c.x += c.v * k; if (c.x > it.w + 20) c.x = -sw;
            ctx.globalAlpha = c.a; ctx.drawImage(cloudImg, c.x, c.y - sy * c.d * 0.1, sw, sh);
          }
          ctx.globalAlpha = 1;
        }
        var cxm = it.w * cfg.cx, cym = it.h * cfg.cy;
        if (eyeImg) {
          var es = 150 * (1 + Math.sin(t * 0.03) * 0.07);
          ctx.globalAlpha = 0.75; ctx.drawImage(eyeImg, cxm - es, cym - es, es * 2, es * 2); ctx.globalAlpha = 1;
        }
        ctx.lineCap = "round"; ctx.lineWidth = 1.2;
        for (i = 0; i < parts.length; i++) {
          var p = parts[i], v = field(p.x, p.y);
          p.x += v.vx * k; p.y += v.vy * k; p.age += k;
          p.hist.push([p.x, p.y]); if (p.hist.length > 12) p.hist.shift();
          if (p.age > p.life || p.x < -30 || p.y < -30 || p.x > it.w + 30 || p.y > it.h + 30) { parts[i] = spawn(true); continue; }
          if (p.hist.length < 2) continue;
          ctx.beginPath(); ctx.moveTo(p.hist[0][0], p.hist[0][1]);
          for (j = 1; j < p.hist.length; j++) ctx.lineTo(p.hist[j][0], p.hist[j][1]);
          ctx.strokeStyle = "rgba(255,255,255," + (0.26 * (1 - p.age / p.life)).toFixed(3) + ")";
          ctx.stroke();
        }
        for (i = 0; i < orbs.length; i++) {
          var o = orbs[i];
          o.a += o.sp * k;
          var ox = cxm + Math.cos(o.a) * o.r, oy = cym + Math.sin(o.a) * o.r * 0.58;
          o.hist.push([ox, oy]); if (o.hist.length > 14) o.hist.shift();
          ctx.beginPath(); ctx.moveTo(o.hist[0][0], o.hist[0][1]);
          for (j = 1; j < o.hist.length; j++) ctx.lineTo(o.hist[j][0], o.hist[j][1]);
          ctx.strokeStyle = o.hot ? "rgba(232,193,90,.42)" : "rgba(255,255,255,.26)"; ctx.lineWidth = o.hot ? 1.6 : 1.1; ctx.stroke();
        }
      };
    };
  }
  function rainMaker(it) {
    var ctx = it.ctx, drops = [], N = isPhone ? 24 : 54;
    it.onsize = function () { drops = []; for (var i = 0; i < N; i++) drops.push({ x: rnd(0, it.w), y: rnd(0, it.h), l: rnd(7, 15), v: rnd(4, 8) }); };
    it.draw = function (k) {
      ctx.clearRect(0, 0, it.w, it.h);
      ctx.lineWidth = 1; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(205,228,245,.42)";
      ctx.beginPath();
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        d.y += d.v * k; d.x -= d.v * 0.25 * k;
        if (d.y > it.h + 12) { d.y = -12; d.x = rnd(0, it.w + 40); }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.25, d.y + d.l);
      }
      ctx.stroke();
    };
  }
  function initHeroFx() {
    if (reduce) return;
    var theme = document.body.getAttribute("data-theme");
    $$(".hero, .page-head").forEach(function (host) {
      var c = $(".wind-field", host); if (c) fxAdd(host, c, windMaker(theme));
    });
    var rc = $(".rain-field"); if (rc) fxAdd(rc.parentNode, rc, rainMaker);
    fxStart();
  }

  /* ---------- interactions: ripple, vibrate, tilt, sliding tab pill ---------- */
  function initInteract() {
    var SEL_R = ".chip,.tab,.day-card,.tile.lift,.tel,.check,.sheet-close,.tabbar a,.nav-links a,.strip .s,.sugs button";
    var SEL_V = ".chip,.tab,.day-card,.tel,.sheet-close,.tabbar a,.nav-links a,.atoll-node,.sugs button";
    var SEL_T = ".tile.lift,.strip .s,.tel,.day-card";
    if (!reduce) {
      document.addEventListener("pointerdown", function (e) {
        var el = e.target.closest && e.target.closest(SEL_R);
        if (!el || el.disabled) return;
        var r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
        var sp = document.createElement("span"); sp.className = "rip";
        sp.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (e.clientX - r.left - s / 2) + "px;top:" + (e.clientY - r.top - s / 2) + "px";
        el.appendChild(sp);
        sp.addEventListener("animationend", function () { if (sp.parentNode) sp.parentNode.removeChild(sp); });
      }, { passive: true });
    }
    document.addEventListener("click", function (e) {
      if (!navigator.vibrate || !e.target.closest) return;
      if (e.target.closest(SEL_V)) { try { navigator.vibrate(10); } catch (err) {} }
    }, { passive: true });
    if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var pend = null, raf = 0;
      document.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var el = e.target.closest && e.target.closest(SEL_T);
        if (!el) return;
        pend = { el: el, x: e.clientX, y: e.clientY };
        if (!raf) raf = requestAnimationFrame(function () {
          raf = 0; if (!pend) return;
          var r = pend.el.getBoundingClientRect(), px = (pend.x - r.left) / r.width - 0.5, py = (pend.y - r.top) / r.height - 0.5;
          pend.el.style.setProperty("--ry", (px * 7).toFixed(2) + "deg");
          pend.el.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
          pend = null;
        });
      }, { passive: true });
      document.addEventListener("pointerout", function (e) {
        var el = e.target.closest && e.target.closest(SEL_T);
        if (el && !el.contains(e.relatedTarget)) { el.style.setProperty("--rx","0deg"); el.style.setProperty("--ry","0deg"); }
      }, { passive: true });
    }
    // sliding active pill in the bottom tab bar (animates from the previous page's tab)
    var bar = $(".tabbar"), pill = bar && $(".tab-pill", bar);
    if (bar && pill) {
      var links = $$("a", bar), idx = 0;
      links.forEach(function (a, i) { if (a.getAttribute("aria-current") === "page") idx = i; });
      var prevRaw = null; try { prevRaw = sessionStorage.getItem("st-tab"); } catch (err) {}
      var prev = parseInt(prevRaw === null ? String(idx) : prevRaw, 10);
      if (!(prev >= 0 && prev < links.length)) prev = idx;
      bar.classList.add("has-pill");
      pill.style.transform = "translateX(" + prev * 100 + "%)";
      void pill.offsetWidth;
      pill.classList.add("go");
      requestAnimationFrame(function () { pill.style.transform = "translateX(" + idx * 100 + "%)"; });
      try { sessionStorage.setItem("st-tab", String(idx)); } catch (err) {}
    }
    // stagger index for scroll reveal children
    $$(".grid > *, .checks > *, ol.steps > li, .strip > *").forEach(function (c) {
      c.style.setProperty("--i", Array.prototype.indexOf.call(c.parentNode.children, c));
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDayCard(); initMap(); initScrubber(); initCards(); initChart(); initAtoll(); initReady();
    initCounters(); initReveal(); initParallax(); initHeatTints(); initHeroFx(); initInteract();
    listeners.forEach(function (fn) { fn(day, "init"); });
  });
})();
