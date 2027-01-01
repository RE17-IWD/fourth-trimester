// Fourth Trimester landing page motion: scroll reveals, counters, the 3D phone,
// the step-by-step phone in "How it works", card tilt and the 84-day orbit.
// Everything is decoration: the page reads the same with motion turned off.
(function () {
  "use strict";
  var doc = document, win = window;
  var landing = doc.getElementById("landing");
  if (!landing) return;
  var reduce = !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = typeof win.IntersectionObserver === "function";
  var raf = win.requestAnimationFrame ? win.requestAnimationFrame.bind(win) : function (f) { return setTimeout(f, 16); };
  var finePointer = !!(win.matchMedia && win.matchMedia("(hover: hover) and (pointer: fine)").matches);
  doc.documentElement.classList.add("js");
  function each(sel, fn) { Array.prototype.forEach.call(landing.querySelectorAll(sel), fn); }

  // ---------- reveal on scroll, counters, timeline ----------
  function countUp(node) {
    var end = parseInt(node.getAttribute("data-count"), 10);
    if (reduce || !end) { node.textContent = String(end); return; }
    var start = null, dur = 1400;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      node.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf(step);
    }
    node.textContent = "0";
    raf(step);
  }
  function show(node) {
    node.classList.add("in");
    Array.prototype.forEach.call(node.querySelectorAll("[data-count]"), countUp);
  }
  var revealNodes = landing.querySelectorAll(".reveal");
  if (hasIO && !reduce) {
    var io = new win.IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    Array.prototype.forEach.call(revealNodes, function (n, i) {
      n.style.setProperty("--d", (i % 4) * 70 + "ms");
      io.observe(n);
    });
  } else {
    Array.prototype.forEach.call(revealNodes, show);
  }

  // ---------- hero phone: tilt toward the pointer ----------
  var stage = doc.getElementById("hero-stage");
  var phone = doc.getElementById("hero-phone");
  if (stage && phone && finePointer && !reduce) {
    var hero = stage.closest(".lp-hero") || stage;
    var tx = 0, ty = 0, cx = 0, cy = 0, moving = false;
    function loop() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      phone.style.setProperty("--ry", (-16 + cx * 14).toFixed(2) + "deg");
      phone.style.setProperty("--rx", (6 - cy * 10).toFixed(2) + "deg");
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf(loop); else moving = false;
    }
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!moving) { moving = true; raf(loop); }
    });
    hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; if (!moving) { moving = true; raf(loop); } });
  }

  // ---------- card tilt ----------
  if (finePointer && !reduce) {
    each(".tilt", function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--tx", ((x - 0.5) * 10).toFixed(2) + "deg");
        card.style.setProperty("--ty", ((0.5 - y) * 10).toFixed(2) + "deg");
        card.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--tx", "0deg"); card.style.setProperty("--ty", "0deg");
      });
    });
  }

  // ---------- "How it works": the phone follows the steps ----------
  var steps = landing.querySelectorAll(".lp-step");
  var screens = landing.querySelectorAll("#how-phone .m-screen");
  var current = 0;
  function setStep(i) {
    if (i === current && steps[i] && steps[i].classList.contains("is-on")) return;
    current = i;
    Array.prototype.forEach.call(steps, function (s, k) { s.classList.toggle("is-on", k === i); });
    Array.prototype.forEach.call(screens, function (s, k) { s.classList.toggle("is-on", k === i); });
  }
  Array.prototype.forEach.call(steps, function (s, k) {
    s.addEventListener("click", function () { setStep(k); userPicked = true; });
  });
  var userPicked = false;
  var wide = win.matchMedia ? win.matchMedia("(min-width: 960px)") : { matches: false };
  if (hasIO && steps.length) {
    var stepIO = new win.IntersectionObserver(function (entries) {
      if (!wide.matches) return;
      entries.forEach(function (e) {
        if (e.isIntersecting) setStep(parseInt(e.target.getAttribute("data-step"), 10));
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    Array.prototype.forEach.call(steps, function (s) { stepIO.observe(s); });
  }
  // On phones the steps sit under the phone, so it plays through them by itself.
  var howSection = doc.getElementById("how"), howVisible = false;
  if (hasIO && howSection) {
    new win.IntersectionObserver(function (entries) { howVisible = entries[0].isIntersecting; }, { threshold: 0.2 }).observe(howSection);
  }
  if (!reduce && hasIO && steps.length) {
    setInterval(function () {
      if (wide.matches || userPicked || !howVisible || doc.hidden) return;
      setStep((current + 1) % steps.length);
    }, 3600);
  }

  // When the app hands back to this page (after "Erase all my data"), start at the top
  // and let the orbit know it can draw again.
  var onShow = null;
  if (typeof win.MutationObserver === "function") {
    var wasHidden = landing.hidden;
    new win.MutationObserver(function () {
      if (wasHidden && !landing.hidden) { win.scrollTo(0, 0); if (onShow) onShow(); }
      wasHidden = landing.hidden;
    }).observe(landing, { attributes: true, attributeFilter: ["hidden"] });
  }

  // ---------- the 84-day orbit (one dot per day of the fourth trimester) ----------
  var canvas = doc.getElementById("orbit");
  var ctx = null;
  try { ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null; } catch (e) { ctx = null; }
  if (!ctx) return;
  var W = 0, H = 0, dpr = 1, t0 = Date.now(), running = !landing.hidden, onScreen = true;
  var DAYS = 84, TODAY = 9;
  var dust = [];
  for (var i = 0; i < 140; i++) dust.push({ a: Math.random() * Math.PI * 2, r: 0.55 + Math.random() * 0.75, y: (Math.random() - 0.5) * 0.5, s: 0.4 + Math.random() * 1.2 });
  function size() {
    dpr = Math.min(2, win.devicePixelRatio || 1);
    var r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw() {
    var t = reduce ? 0 : (Date.now() - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    var mobile = W < 960;
    var cxp = mobile ? W * 0.5 : W * 0.72, cyp = mobile ? H * 0.72 : H * 0.52;
    var R = mobile ? Math.min(W * 0.62, 330) : Math.min(W * 0.27, 400);
    var tilt = 1.12 + Math.sin(t * 0.25) * 0.05;   // rotation about the x axis
    var spin = t * 0.12;                            // rotation about the y axis
    var sinT = Math.sin(tilt), cosT = Math.cos(tilt);
    function project(a, rr, y) {
      var x = Math.cos(a + spin) * rr, z = Math.sin(a + spin) * rr;
      var y2 = y * cosT - z * sinT, z2 = y * sinT + z * cosT;
      var f = 900 / (900 + z2);
      return { x: cxp + x * f, y: cyp + y2 * f, z: z2, f: f };
    }
    // dust
    for (var k = 0; k < dust.length; k++) {
      var d = dust[k], p = project(d.a + t * 0.02 * d.s, R * d.r, R * d.y);
      ctx.globalAlpha = 0.12 + 0.18 * (1 - (p.z + R) / (2 * R));
      ctx.fillStyle = "#f4c7b0";
      ctx.beginPath(); ctx.arc(p.x, p.y, 0.9 * p.f, 0, 6.283); ctx.fill();
    }
    // ring path
    ctx.globalAlpha = 0.22; ctx.strokeStyle = "#b58cc4"; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var s = 0; s <= 120; s++) {
      var q = project(s / 120 * 6.283, R, 0);
      if (s === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    // days, drawn back to front
    var pts = [];
    for (var day = 0; day < DAYS; day++) {
      var a = day / DAYS * 6.283 - 1.5708;
      var pp = project(a, R, 0); pp.day = day; pts.push(pp);
    }
    pts.sort(function (m, n) { return n.z - m.z; });
    for (var j = 0; j < pts.length; j++) {
      var pt = pts[j], depth = 1 - (pt.z + R) / (2 * R);
      var weekStart = pt.day % 7 === 0;
      var col = pt.day < 7 ? "#f4a582" : "#d48fe0";
      var rad = (weekStart ? 3.4 : 2.2) * pt.f;
      ctx.globalAlpha = 0.35 + 0.65 * depth;
      if (pt.day === TODAY) {
        var pulse = reduce ? 0.5 : (Math.sin(t * 2.4) + 1) / 2;
        ctx.globalAlpha = 0.25 * (1 - pulse) + 0.1;
        ctx.fillStyle = "#ffd3c0";
        ctx.beginPath(); ctx.arc(pt.x, pt.y, (10 + pulse * 14) * pt.f, 0, 6.283); ctx.fill();
        ctx.globalAlpha = 1; col = "#ffffff"; rad = 5 * pt.f;
      }
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, rad, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function frame() {
    running = !landing.hidden;
    if (!running) return;
    if (onScreen && !doc.hidden) draw();
    if (!reduce) raf(frame);
  }
  size(); draw();
  win.addEventListener("resize", function () { size(); draw(); });
  if (hasIO) new win.IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
  if (!reduce) raf(frame);
  // The loop stops while the app is showing; start it again when the page comes back.
  onShow = function () { if (!running) { running = true; size(); raf(frame); } };
})();
