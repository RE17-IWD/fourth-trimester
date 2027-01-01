// Fourth Trimester UI. All data stays in localStorage on this device.
(function () {
  "use strict";
  var R = FT.rules, C = FT.content, S = FT.SOURCES;
  var KEY = "fourth-trimester.v1";

  // ---------- storage ----------
  function blank() {
    return { profile: null, checkins: [], epds: [], phq: [], appts: [], questions: [], done: {} };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var d = JSON.parse(raw);
      var b = blank();
      Object.keys(b).forEach(function (k) { if (d[k] === undefined) d[k] = b[k]; });
      return d;
    } catch (e) { return blank(); }
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ } }

  // ---------- helpers ----------
  function el(tag, attrs) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "text") n.textContent = v;
      else if (k === "class") n.className = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) n.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
      else n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return n;
  }
  function srcLink(id) {
    var s = S[id];
    if (!s) return null;
    return el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", class: "src" }, "Source: " + s.name);
  }
  function srcLinks(ids) {
    return el("span", { class: "srcs" }, ids.map(function (id, i) {
      var s = S[id];
      return s ? el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", class: "src" }, (i ? " · " : "Source: ") + s.name) : null;
    }));
  }
  function localToday() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function today() { return state.demoToday || localToday(); }
  function dayNum() { return state.profile ? R.daysBetween(state.profile.birthDate, today()) : null; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function card(title) {
    var c = el("section", { class: "card" });
    if (title) c.appendChild(el("h2", { text: title }));
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) c.appendChild(arguments[i]);
    return c;
  }
  function latestEpds() {
    return state.epds.length ? state.epds[state.epds.length - 1] : null;
  }

  // Simple line icons drawn for this app.
  var ICONS = {
    heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
    pulse: "M3 12h4l2-5 4 10 2-5h6",
    calendar: "M5 6h14v14H5z M5 10h14 M9 4v4 M15 4v4",
    sprout: "M12 20V11 M12 11c0-4 3-6 7-6 0 4-3 6-7 6z M12 13c0-3-2-5-6-5 0 3 2 5 6 5z",
    drop: "M12 4s6 6.5 6 10.5a6 6 0 0 1-12 0C6 10.5 12 4 12 4z",
    smile: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M9 14s1 1.5 3 1.5 3-1.5 3-1.5 M9.5 10h.01 M14.5 10h.01",
    shield: "M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z M9 12l2 2 4-4",
    lock: "M7 11h10v9H7z M9 11V8a3 3 0 0 1 6 0v3",
    book: "M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M5 17a3 3 0 0 1 3-3h9",
    clip: "M8 5h8v3H8z M6 6H5v15h14V6h-1 M9 12h6 M9 16h4",
    alert: "M12 4l9 16H3z M12 10v4 M12 17h.01"
  };
  function icon(name) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "ico");
    svg.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", ICONS[name] || "");
    svg.appendChild(p);
    return svg;
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  // ---------- routing ----------
  var tab = "today";
  // The last answer stays on screen, even after a refresh, until she hides it.
  var lastResult = state.last || null;
  function setLast(r) { lastResult = r; if (r) state.last = r; else delete state.last; save(); }
  var app = document.getElementById("app");
  var tabs = document.getElementById("tabs");
  var TAB_ICONS = { today: "pulse", recovery: "sprout", visits: "calendar", feeding: "drop", mood: "smile", summary: "clip" };
  Array.prototype.forEach.call(tabs.querySelectorAll("button"), function (b) {
    var label = b.textContent;
    b.textContent = "";
    b.appendChild(icon(TAB_ICONS[b.getAttribute("data-tab")]));
    b.appendChild(el("span", { text: label }));
  });
  tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-tab]");
    if (!b) return;
    tab = b.getAttribute("data-tab");
    atHome = false;
    render();
    window.scrollTo(0, 0);
  });
  document.getElementById("about-link").addEventListener("click", function (e) {
    e.preventDefault(); tab = "about"; render(); window.scrollTo(0, 0);
  });

  var landing = document.getElementById("landing");
  var hist = window.history && typeof window.history.pushState === "function" ? window.history : null;
  // atHome: show the landing page even when data is saved. The site link always opens
  // home; only a button, the tabs or the browser's back button open the dashboard.
  var atHome = !(hist && hist.state && hist.state.ft === "app");
  function showingLanding() { return !!landing && !landing.hidden; }
  function markApp() { if (hist && showingLanding()) hist.pushState({ ft: "app" }, ""); }
  function openApp() { markApp(); atHome = false; tab = "today"; render(); window.scrollTo(0, 0); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-action=sample]") : null;
    if (!t) return;
    e.preventDefault();
    if (state.profile && !state.demoToday && !confirm("This replaces your own entries with the made-up sample. Continue?")) return;
    loadSample();
  });
  var home = document.getElementById("home-link");
  if (home) home.addEventListener("click", function (e) {
    e.preventDefault();
    if (!showingLanding() && hist) hist.pushState({ ft: "home" }, "", window.location.pathname + window.location.search);
    atHome = true; tab = "today"; render(); window.scrollTo(0, 0);
  });
  // The browser's back and forward buttons move between the home page and the app.
  window.addEventListener("popstate", function (e) {
    var st = e.state && e.state.ft;
    if (st === "app" && state.profile) { atHome = false; tab = "today"; render(); window.scrollTo(0, 0); }
    else if (st === "home" || (!st && state.profile && !showingLanding())) { atHome = true; render(); }
  });

  function render() {
    app.textContent = "";
    var has = !!state.profile;
    if (tab === "about") atHome = false;
    var isLanding = tab !== "about" && (!has || atHome);
    tabs.hidden = !has || isLanding;
    document.body.classList.toggle("landing-mode", isLanding);
    document.body.classList.toggle("app-mode", !isLanding);
    if (landing) landing.hidden = !isLanding;
    Array.prototype.forEach.call(tabs.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-current", b.getAttribute("data-tab") === tab ? "page" : "false");
    });
    renderProgress();
    if (isLanding) document.getElementById("progress").hidden = true;
    if (tab === "about") { app.appendChild(viewAbout()); return; }
    if (!has) { app.appendChild(viewSetup()); return; }
    if (isLanding) { app.appendChild(viewWelcomeBack()); return; }
    var views = { today: viewToday, recovery: viewRecovery, visits: viewVisits, feeding: viewFeeding, mood: viewMood, summary: viewSummary };
    app.appendChild((views[tab] || viewToday)());
  }

  function renderProgress() {
    var p = document.getElementById("progress");
    var d = dayNum();
    if (d === null) { p.hidden = true; return; }
    p.hidden = false;
    p.textContent = "";
    var week = Math.floor(d / 7) + 1;
    var label = d < 0 ? "Birth date is in the future" :
      d > 84 ? "Day " + d + " · past week 12" : "Day " + d + " · week " + week + " of 12";
    var pct = Math.max(0, Math.min(100, (d / 84) * 100));
    p.appendChild(el("span", { text: label }));
    var bar = el("div", { class: "bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "84", "aria-valuenow": String(Math.max(0, Math.min(84, d))) });
    var fill = el("div", { class: "fill" });
    fill.style.width = pct + "%";
    bar.appendChild(fill);
    p.appendChild(bar);
  }

  // ---------- landing and setup ----------
  function viewWelcomeBack() {
    var wrap = el("div", { class: "setup-wrap" });
    var c = card(state.demoToday ? "The sample is still open" : "Welcome back",
      el("p", { text: state.demoToday ? "Pick up the day-9 sample where you left it." : "Your entries are saved on this device." }));
    c.appendChild(el("button", { class: "primary", type: "button", onclick: openApp, text: state.demoToday ? "Back to the sample" : "Back to my dashboard" }));
    wrap.appendChild(c);
    return wrap;
  }
  function viewSetup() {
    var wrap = el("div", { class: "setup-wrap" });
    var f = el("form", { class: "form" });
    var birth = el("input", { type: "date", id: "birth", required: true, max: localToday() });
    var type = el("select", { id: "btype" },
      el("option", { value: "", text: "Prefer not to say" }),
      el("option", { value: "vaginal", text: "Vaginal birth" }),
      el("option", { value: "cesarean", text: "Cesarean (C-section)" }));
    var feed = el("select", { id: "feed" },
      el("option", { value: "", text: "Prefer not to say" }),
      el("option", { value: "breast", text: "Breastfeeding" }),
      el("option", { value: "formula", text: "Formula" }),
      el("option", { value: "both", text: "Both" }));
    var phone = el("input", { type: "tel", id: "phone", placeholder: "Optional", autocomplete: "off" });
    f.appendChild(el("label", { for: "birth" }, "Your baby's birth date"));
    f.appendChild(birth);
    f.appendChild(el("label", { for: "btype" }, "Type of birth"));
    f.appendChild(type);
    f.appendChild(el("label", { for: "feed" }, "How you're feeding your baby"));
    f.appendChild(feed);
    f.appendChild(el("label", { for: "phone" }, "Your doctor's or midwife's phone number"));
    f.appendChild(phone);
    var err = el("p", { class: "err", role: "alert" });
    f.appendChild(err);
    f.appendChild(el("button", { type: "submit", class: "primary", text: "Start" }));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = R.daysBetween(birth.value, localToday());
      if (d === null || d < 0) { err.textContent = "Enter a birth date that isn't in the future."; return; }
      state.profile = { birthDate: birth.value, birthType: type.value, feeding: feed.value, phone: phone.value.trim() };
      delete state.demoToday;
      save(); markApp(); atHome = false; tab = "today"; render(); window.scrollTo(0, 0);
    });
    var setup = card("Set up for my baby", el("p", { class: "small-note", text: "Takes 20 seconds. Only the birth date is needed, and it never leaves this device." }), f);
    setup.id = "setup";
    wrap.appendChild(setup);
    return wrap;
  }

  // ---------- dashboard ----------
  function nextVisit() {
    var t = today();
    var list = C.recommendedVisits(state.profile.birthDate).filter(function (v) { return !state.done[v.key] && R.daysBetween(t, v.end) >= 0; });
    return list.length ? list[0] : null;
  }
  function viewDashboard() {
    var d = Math.max(0, dayNum());
    var wrap = el("div");
    var pct = Math.min(1, d / 84);
    var ring = svgEl("svg", { viewBox: "0 0 72 72", class: "ring", "aria-hidden": "true" });
    ring.appendChild(svgEl("circle", { cx: 36, cy: 36, r: 30, fill: "none", "stroke-width": 7, class: "track" }));
    var c = 2 * Math.PI * 30;
    ring.appendChild(svgEl("circle", { cx: 36, cy: 36, r: 30, fill: "none", "stroke-width": 7, class: "val",
      "stroke-dasharray": (c * pct).toFixed(1) + " " + c.toFixed(1), "stroke-linecap": "round", transform: "rotate(-90 36 36)" }));
    var tx = svgEl("text", { x: 36, y: 41, "text-anchor": "middle" });
    tx.textContent = Math.round(pct * 100) + "%";
    ring.appendChild(tx);
    var nv = nextVisit();
    wrap.appendChild(el("section", { class: "hello" }, ring,
      el("div", null, el("h2", { text: "Day " + d + " after birth" }),
        el("p", { text: (d > 84 ? "Past week 12. Keep up the daily check until your baby's first birthday" : "Week " + (Math.floor(d / 7) + 1) + " of 12") + (nv ? ". Next: " + nv.title.replace(/ \(.*\)$/, "") + "." : ".") }))));

    var bps = state.checkins.filter(function (x) { return x.bp; }).slice(-7);
    var bpTile = el("div", { class: "tile" }, el("div", { class: "head" }, icon("pulse"), "Blood pressure"));
    if (bps.length) {
      var last = bps[bps.length - 1].bp;
      var cat = R.bpCategory(last.sys, last.dia);
      bpTile.appendChild(el("div", { class: "big", text: last.sys + "/" + last.dia }));
      bpTile.appendChild(el("span", { class: "chip " + (cat === "severe" || cat === "low" || cat === "high" ? "c-ur" : "c-ok"),
        text: cat === "severe" ? "160/110 or higher" : cat === "low" ? "Low: top below 90" : cat === "high" ? "140/90 or higher: call today" : "Below 140/90" }));
      if (bps.length > 1) {
        var W = 160, H = 40, lo = 100, hi = 170;
        var sp = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "spark", preserveAspectRatio: "none", role: "img", "aria-label": "Top blood pressure number, last " + bps.length + " readings" });
        var y = function (v) { return (H - 4) - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (H - 8); };
        sp.appendChild(svgEl("line", { x1: 0, x2: W, y1: y(140), y2: y(140), class: "warn" }));
        var pts = bps.map(function (b, i) { return [4 + i * ((W - 8) / (bps.length - 1)), y(b.bp.sys)]; });
        sp.appendChild(svgEl("path", { d: pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" "), class: "line" }));
        pts.forEach(function (p) { sp.appendChild(svgEl("circle", { cx: p[0], cy: p[1], r: 2.5, class: "pt" })); });
        bpTile.appendChild(sp);
      }
    } else {
      bpTile.appendChild(el("div", { class: "big", text: "None yet" }));
      bpTile.appendChild(el("div", { class: "sub", text: "Add a reading in today's check." }));
    }

    var visitTile = el("div", { class: "tile" }, el("div", { class: "head" }, icon("calendar"), "Next checkup"));
    if (nv) {
      var due = R.daysBetween(today(), nv.start) <= 0;
      visitTile.appendChild(el("div", { class: "big", text: due ? "Due now" : R.prettyDate(nv.start).replace(/, \d{4}$/, "") }));
      visitTile.appendChild(el("div", { class: "sub", text: nv.title }));
    } else {
      visitTile.appendChild(el("div", { class: "big", text: "All done" }));
    }

    var ms = C.milestonesFor(d);
    var weekTile = el("div", { class: "tile" }, el("div", { class: "head" }, icon("sprout"), "This week"),
      el("div", { class: "sub", text: ms.length ? ms[0].title : "Keep up your daily check." }));
    weekTile.querySelector(".sub").style.color = "var(--ink)";
    weekTile.querySelector(".sub").style.marginTop = "8px";

    var lp = latestEpds();
    var moodTile = el("div", { class: "tile" }, el("div", { class: "head" }, icon("smile"), "Mood screen (EPDS)"));
    if (lp) {
      var flag = lp.score >= R.EPDS_CUTOFF || lp.selfHarm > 0;
      moodTile.appendChild(el("div", { class: "big", text: lp.score + " of 30" }));
      moodTile.appendChild(el("span", { class: "chip " + (flag ? "c-pr" : "c-ok"), text: flag ? "Talk to your provider" : "Below the cutoff of 10" }));
    } else {
      moodTile.appendChild(el("div", { class: "big", text: "Not yet" }));
      moodTile.appendChild(el("div", { class: "sub", text: "Ten questions on the Mood tab." }));
    }
    wrap.appendChild(el("div", { class: "tiles" }, bpTile, visitTile, weekTile, moodTile));
    return wrap;
  }

  // ---------- today ----------
  function viewToday() {
    var wrap = el("div");
    if (state.demoToday) wrap.appendChild(el("p", { class: "note" }, "You're viewing made-up sample data. ",
      el("button", { class: "link", type: "button", onclick: startOwn, text: "Start my own" })));

    if (lastResult) wrap.appendChild(viewResult(lastResult));
    wrap.appendChild(viewDashboard());

    var f = el("form", { class: "form", novalidate: true });
    f.appendChild(el("p", { class: "lead", text: "Do you have any of these right now?" }));
    var list = el("div", { class: "checks" });
    R.SIGNS.forEach(function (s) {
      var id = "s-" + s.id;
      list.appendChild(el("label", { class: "check", for: id },
        el("input", { type: "checkbox", id: id, value: s.id }),
        el("span", { text: s.label })));
    });
    f.appendChild(list);

    f.appendChild(el("p", { class: "lead", text: "Blood pressure (optional)" }));
    var sys = el("input", { type: "number", inputmode: "numeric", id: "sys", placeholder: "Top number" });
    var dia = el("input", { type: "number", inputmode: "numeric", id: "dia", placeholder: "Bottom number" });
    f.appendChild(el("div", { class: "row" },
      el("label", { class: "sr", for: "sys", text: "Top number (systolic)" }), sys,
      el("span", { class: "slash", text: "/" }),
      el("label", { class: "sr", for: "dia", text: "Bottom number (diastolic)" }), dia));

    f.appendChild(el("p", { class: "lead", text: "How are you feeling today?" }));
    var moodRow = el("div", { class: "mood-row", role: "radiogroup", "aria-label": "Mood today" });
    var moods = ["Very low", "Low", "Okay", "Good", "Very good"];
    moods.forEach(function (m, i) {
      var id = "m" + (i + 1);
      moodRow.appendChild(el("label", { class: "mood", for: id },
        el("input", { type: "radio", name: "mood", id: id, value: String(i + 1) }),
        el("span", { text: m })));
    });
    f.appendChild(moodRow);

    var err = el("p", { class: "err", role: "alert" });
    f.appendChild(err);
    f.appendChild(el("button", { type: "submit", class: "primary", text: "Check" }));

    f.addEventListener("submit", function (e) {
      e.preventDefault();
      err.textContent = "";
      var signs = Array.prototype.map.call(f.querySelectorAll(".checks input:checked"), function (x) { return x.value; });
      var moodSel = f.querySelector("input[name=mood]:checked");
      var mood = moodSel ? Number(moodSel.value) : null;
      // A typo in the reading must never hide the answer for the signs she ticked.
      var bpErr = R.bpProblem(sys.value, dia.value);
      var bp = null;
      if (!bpErr && (sys.value.trim() || dia.value.trim())) bp = { sys: Number(sys.value), dia: Number(dia.value) };
      if (!signs.length && !bp && !mood) {
        err.textContent = bpErr || "Nothing was entered yet. Tick any warning signs you have right now, or add a blood pressure or how you feel, then press Check.";
        return;
      }
      var entry = { id: uid(), date: today(), signs: signs, bp: bp, mood: mood };
      var lp = latestEpds();
      var epds = lp && R.daysBetween(lp.date, today()) <= 7 ? lp : null;
      var result = R.triage(entry, epds);
      if (bpErr) result.bpError = "Your blood pressure wasn't saved: " + bpErr;
      entry.level = result.level;
      state.checkins.push(entry);
      setLast(result);
      render();
      app.focus();
      window.scrollTo(0, 0);
    });

    wrap.appendChild(card("Today's check", f));
    return wrap;
  }

  function viewResult(result) {
    var look = result.level === "ok" && result.lowMood ? "provider" : result.level;
    var box = el("section", { class: "card result level-" + look, role: "alert" });
    box.appendChild(el("h2", { text: result.info.title }));
    box.appendChild(el("p", { class: "action", text: result.info.action }));
    if (result.bpError) box.appendChild(el("p", { class: "err", role: "alert", text: result.bpError }));
    if (result.lowMood) box.appendChild(el("button", { class: "secondary small", type: "button", text: "Take the mood check",
      onclick: function () { tab = "mood"; render(); window.scrollTo(0, 0); } }));
    if (result.level === "emergency") box.appendChild(el("a", { class: "big-call", href: "tel:911", text: "Call 911" }));
    if ((result.level === "urgent" || result.level === "provider") && state.profile && state.profile.phone) {
      box.appendChild(el("a", { class: "big-call alt", href: "tel:" + state.profile.phone.replace(/[^0-9+]/g, ""), text: "Call my doctor or midwife" }));
    }
    if (result.crisis) {
      box.appendChild(el("div", { class: "crisis" },
        el("strong", { text: "You don't have to wait. " }),
        "Call or text ", el("a", { href: "tel:988", text: "988" }),
        ", or call or text the National Maternal Mental Health Hotline at ",
        el("a", { href: "tel:18338526262", text: "1-833-TLC-MAMA" }), " (free, 24/7).",
        el("br"), srcLink("hrsa_hotline")));
    }
    if (result.reasons.length) {
      var ul = el("ul", { class: "reasons" });
      result.reasons.forEach(function (r) {
        ul.appendChild(el("li", null, el("span", { class: "dot dot-" + r.level }), r.text, el("br"), srcLinks(r.sources)));
      });
      box.appendChild(ul);
      var script = R.buildScript(state.profile.birthDate, today(), result);
      var copyBtn = el("button", { class: "secondary small", type: "button", text: "Copy" });
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard) navigator.clipboard.writeText(script).then(function () { copyBtn.textContent = "Copied"; });
      });
      box.appendChild(el("div", { class: "script" },
        el("p", { class: "lead", text: "What to say when you call" }),
        el("p", { class: "quote", text: "“" + script + "”" }),
        copyBtn,
        el("p", { class: "small-note" }, "CDC asks new mothers to tell staff they were pregnant in the last year. ", srcLink("cdc_hearher"))));
    } else if (!(result.crisis && result.info.source === "hrsa_hotline")) {
      box.appendChild(srcLink(result.info.source));
    }
    var close = el("button", { class: "link", type: "button", text: "Hide this result" });
    close.addEventListener("click", function () { setLast(null); render(); });
    box.appendChild(close);
    return box;
  }

  // ---------- recovery ----------
  function viewRecovery() {
    var d = Math.max(0, dayNum());
    var wrap = el("div");
    var now = C.milestonesFor(d);
    var c = card("This week (day " + d + ")");
    if (!now.length) c.appendChild(el("p", { text: "No new milestones this week. Keep up your daily check." }));
    now.forEach(function (m) { c.appendChild(milestone(m, true)); });
    wrap.appendChild(c);
    if (state.profile.birthType === "cesarean") {
      var cs = card("After a C-section");
      C.CSECTION.forEach(function (m) { cs.appendChild(milestone(m, false)); });
      wrap.appendChild(cs);
    }

    var all = card("Weeks 0 to 12");
    var ol = el("ol", { class: "timeline" });
    C.MILESTONES.forEach(function (m) {
      var state_ = d > m.to ? "past" : d >= m.from ? "now" : "next";
      var li = el("li", { class: "tl-" + state_ },
        el("span", { class: "when", text: m.from === m.to ? "Day " + m.from : "Days " + m.from + "\u2013" + m.to }),
        milestone(m, false));
      ol.appendChild(li);
    });
    all.appendChild(ol);
    wrap.appendChild(all);
    return wrap;
  }
  function milestone(m, big) {
    return el("div", { class: big ? "ms ms-big" : "ms" },
      el("strong", { text: m.title }), el("p", { text: m.text }), srcLink(m.source));
  }

  // ---------- visits ----------
  function viewVisits() {
    var wrap = el("div");
    var t = today();
    var rec = C.recommendedVisits(state.profile.birthDate);
    var c = card("Recommended checkups");
    c.appendChild(el("p", { class: "small-note", text: "These come from WHO and ACOG. Your doctor or midwife may set a different schedule. Tick one off once it's done." }));
    rec.forEach(function (v) {
      var status = state.done[v.key] ? "done" : R.daysBetween(t, v.start) > 0 ? "upcoming" : R.daysBetween(t, v.end) >= 0 ? "due now" : "window passed";
      var box = el("input", { type: "checkbox", id: "v-" + v.key, checked: !!state.done[v.key] });
      box.addEventListener("change", function () { state.done[v.key] = box.checked; save(); render(); });
      c.appendChild(el("div", { class: "visit v-" + status.replace(" ", "-") },
        el("label", { for: "v-" + v.key, class: "check" }, box, el("span", null, el("strong", { text: v.title }), el("br"),
          (v.start === v.end ? R.prettyDate(v.start) : R.prettyDate(v.start) + " to " + R.prettyDate(v.end)) + " · " + status)),
        srcLink(v.source)));
    });
    wrap.appendChild(c);

    var mine = card("My appointments");
    if (!state.appts.length) mine.appendChild(el("p", { text: "Add any visits you've booked, for you or your baby." }));
    state.appts.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (a) {
      var del = el("button", { class: "link", type: "button", text: "Remove" });
      del.addEventListener("click", function () { state.appts = state.appts.filter(function (x) { return x.id !== a.id; }); save(); render(); });
      mine.appendChild(el("div", { class: "visit" }, el("strong", { text: a.title }), el("br"), R.prettyDate(a.date) + (a.notes ? " · " + a.notes : ""), " ", del));
    });
    var f = el("form", { class: "form inline" });
    var title = el("input", { type: "text", id: "a-title", placeholder: "For example: 6-week visit with Dr. Lee", required: true, maxlength: "80" });
    var date = el("input", { type: "date", id: "a-date", required: true });
    var notes = el("input", { type: "text", id: "a-notes", placeholder: "Notes (optional)", maxlength: "120" });
    f.appendChild(el("label", { for: "a-title", text: "What" })); f.appendChild(title);
    f.appendChild(el("label", { for: "a-date", text: "When" })); f.appendChild(date);
    f.appendChild(el("label", { for: "a-notes", text: "Notes" })); f.appendChild(notes);
    f.appendChild(el("button", { type: "submit", class: "secondary", text: "Add appointment" }));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (R.parseDate(date.value) === null) return;
      state.appts.push({ id: uid(), title: title.value.trim(), date: date.value, notes: notes.value.trim() });
      save(); render();
    });
    mine.appendChild(f);
    wrap.appendChild(mine);

    var exp = card("Get reminders on your phone",
      el("p", { text: "Download a calendar file with your upcoming checkups, your appointments, and a 9 AM reminder each day to do the check until your baby's first birthday." }),
      el("button", { class: "primary", type: "button", onclick: downloadICS, text: "Add to my calendar" }));
    wrap.appendChild(exp);
    return wrap;
  }

  function downloadICS() {
    var t = today(), events = [];
    C.recommendedVisits(state.profile.birthDate).forEach(function (v) {
      if (state.done[v.key]) return;
      var d = C.reminderDate(v, t);
      if (!d) return;
      events.push({ uid: v.key, title: v.title, date: d, notes: "Recommended window: " + R.prettyDate(v.start) + " to " + R.prettyDate(v.end) + ". " + S[v.source].name + "." });
    });
    state.appts.forEach(function (a) { if (R.daysBetween(t, a.date) >= 0) events.push({ uid: a.id, title: a.title, date: a.date, notes: a.notes }); });
    var until = R.addDays(state.profile.birthDate, 365);
    if (R.daysBetween(t, until) > 0) {
      events.push({ uid: "daily-check", title: "Fourth Trimester: today's warning-sign check", date: R.addDays(t, 1), time: "0900", until: until,
        notes: "Open Fourth Trimester and do today's check. If you have a warning sign, don't wait for this reminder: get care now." });
    }
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    downloadFile("fourth-trimester-reminders.ics", C.buildICS(events, stamp), "text/calendar");
  }
  function downloadFile(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = el("a", { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- feeding ----------
  function viewFeeding() {
    var wrap = el("div");
    var feed = state.profile.feeding;
    var c = card("Feeding your baby");
    if (feed === "formula") c.appendChild(el("p", { class: "note", text: "Formula feeding is a healthy choice. The tips for when you aren't breastfeeding are at the bottom." }));
    C.FEEDING.forEach(function (f) {
      c.appendChild(el("div", { class: "ms" }, el("strong", { text: f.title }), el("p", { text: f.text }), srcLink(f.source)));
    });
    wrap.appendChild(c);
    return wrap;
  }

  // ---------- mood ----------
  function viewMood() {
    var wrap = el("div");
    var lp = latestEpds();
    var due = !lp || R.daysBetween(lp.date, today()) >= 7;
    var f = el("form", { class: "form" });
    f.appendChild(el("p", { class: "lead", text: "As you have recently had a baby, we would like to know how you are feeling. Choose the answer that comes closest to how you have felt in the past 7 days, not just how you feel today." }));
    R.EPDS_ITEMS.forEach(function (item, qi) {
      var fs = el("fieldset", { class: "phq" }, el("legend", { text: (qi + 1) + ". " + item.q }));
      item.a.forEach(function (ch, ci) {
        var id = "q" + qi + "c" + ci;
        fs.appendChild(el("label", { for: id, class: "check" }, el("input", { type: "radio", name: "q" + qi, id: id, value: String(ci), required: true }), el("span", { text: ch })));
      });
      f.appendChild(fs);
    });
    f.appendChild(el("button", { type: "submit", class: "primary", text: "Save" }));
    f.appendChild(el("p", { class: "small-note", text: R.EPDS_CREDIT + " " }, srcLink("epds")));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var answers = R.EPDS_ITEMS.map(function (_, qi) { var c = f.querySelector("input[name=q" + qi + "]:checked"); return c ? c.value : null; });
      var res = R.epdsScore(answers);
      if (res === null) return;
      var rec = { date: today(), score: res.score, selfHarm: res.selfHarm };
      state.epds.push(rec);
      save();
      var flag = res.score >= R.EPDS_CUTOFF || res.selfHarm > 0;
      setLast(flag ? R.triage({ signs: [] }, rec) : null);
      tab = flag ? "today" : "mood";
      render();
    });
    wrap.appendChild(card(due ? "Weekly mood check (due)" : "Weekly mood check", f));
    if (lp) wrap.appendChild(el("p", { class: "small-note", text: "Last check: " + R.prettyDate(lp.date) + ", score " + lp.score + " of 30. A score of 10 or more is a reason to talk to your doctor or midwife." }));

    wrap.appendChild(card("Your mood over time", moodChart()));
    wrap.appendChild(card("Support, any time",
      el("p", null, "National Maternal Mental Health Hotline: call or text ", el("a", { href: "tel:18338526262", text: "1-833-TLC-MAMA" }), ". Free, confidential, 24/7, English and Spanish. ", srcLink("hrsa_hotline")),
      el("p", null, "Crisis line: call or text ", el("a", { href: "tel:988", text: "988" }), "."),
      el("p", null, "Postpartum Support International runs a HelpLine and support groups. ", srcLink("psi"))));
    return wrap;
  }

  function moodChart() {
    var pts = state.checkins.filter(function (c) { return c.mood; }).map(function (c) {
      return { x: R.daysBetween(state.profile.birthDate, c.date), y: c.mood };
    });
    if (pts.length < 2) return el("p", { text: "Log your mood on the Today tab for a few days to see a chart here." });
    var W = 320, H = 160, P = 28, PL = 56;
    var maxX = Math.max(14, Math.max.apply(null, pts.map(function (p) { return p.x; })));
    function X(x) { return PL + (x / maxX) * (W - PL - 8); }
    function Y(y) { return H - P - ((y - 1) / 4) * (H - P - 10); }
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "chart");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Daily mood from 1 (very low) to 5 (very good) by day since birth");
    function add(tag, attrs, text) {
      var n = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      if (text) n.textContent = text;
      svg.appendChild(n); return n;
    }
    [1, 3, 5].forEach(function (y) {
      add("line", { x1: PL, x2: W - 8, y1: Y(y), y2: Y(y), class: "grid" });
      add("text", { x: 4, y: Y(y) + 4, class: "axis" }, ["", "Very low", "", "Okay", "", "Very good"][y]);
    });
    add("text", { x: W - 8, y: H - 6, class: "axis", "text-anchor": "end" }, "Day " + maxX);
    add("text", { x: PL, y: H - 6, class: "axis" }, "Day 0");
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + X(p.x).toFixed(1) + " " + Y(p.y).toFixed(1); }).join(" ");
    add("path", { d: d, class: "line" });
    pts.forEach(function (p) { add("circle", { cx: X(p.x), cy: Y(p.y), r: 3.5, class: "pt" }); });
    return svg;
  }

  // ---------- summary ----------
  var MOOD_WORDS = ["", "very low", "low", "okay", "good", "very good"];
  // Take a wrong entry out: a reading or a day's signs. An empty check-in goes too.
  function removeEntry(id, what) {
    state.checkins.forEach(function (c) {
      if (c.id !== id) return;
      if (what === "bp") c.bp = null; else c.signs = [];
    });
    state.checkins = state.checkins.filter(function (c) { return (c.signs && c.signs.length) || c.bp || c.mood; });
    save(); render();
  }
  function removeLink(id, what) {
    return el("button", { class: "link noprint", type: "button", text: "Remove", onclick: function () {
      if (confirm(what === "bp" ? "Remove this blood pressure reading?" : "Remove the warning signs from this day?")) removeEntry(id, what);
    } });
  }

  function viewSummary() {
    var wrap = el("div");
    var p = state.profile;
    var s = el("section", { class: "card printable" });
    s.appendChild(el("h2", { text: "Visit summary" }));
    s.appendChild(el("p", { class: "small-note", text: "Print this or show it at your postpartum visit." }));
    s.appendChild(el("p", null, el("strong", { text: "Birth date: " }), R.prettyDate(p.birthDate) + " (day " + dayNum() + ")",
      p.birthType ? " \u00b7 " + (p.birthType === "cesarean" ? "cesarean" : "vaginal birth") : "",
      p.feeding ? " \u00b7 feeding: " + p.feeding : ""));

    var bps = state.checkins.filter(function (c) { return c.bp; });
    s.appendChild(el("h3", { text: "Blood pressure readings" }));
    if (!bps.length) s.appendChild(el("p", { text: "None logged." }));
    else {
      var t = el("table", null, el("thead", null, el("tr", null, el("th", { text: "Date" }), el("th", { text: "Reading" }), el("th", { text: "AHA category" }), el("th", { class: "noprint", text: "" }))));
      var tb = el("tbody");
      bps.forEach(function (c) {
        var cat = R.bpCategory(c.bp.sys, c.bp.dia);
        tb.appendChild(el("tr", null, el("td", { text: R.prettyDate(c.date) }), el("td", { text: c.bp.sys + "/" + c.bp.dia }),
          el("td", { text: cat === "severe" ? "160/110 or higher" : cat === "high" ? "140/90 or higher" : cat === "low" ? "low (top below 90)" : "below 140/90" }),
          el("td", { class: "noprint" }, removeLink(c.id, "bp"))));
      });
      t.appendChild(tb); s.appendChild(t);
    }

    var flagged = state.checkins.filter(function (c) { return c.signs && c.signs.length; });
    s.appendChild(el("h3", { text: "Warning signs reported" }));
    if (!flagged.length) s.appendChild(el("p", { text: "None reported." }));
    else {
      var ul = el("ul");
      flagged.forEach(function (c) {
        ul.appendChild(el("li", null, R.prettyDate(c.date) + ": " + c.signs.map(function (id) { return R.SIGN_BY_ID[id] ? R.SIGN_BY_ID[id].label : id; }).join("; ") + " ", removeLink(c.id, "signs")));
      });
      s.appendChild(ul);
    }

    var moods = state.checkins.filter(function (c) { return c.mood; });
    s.appendChild(el("h3", { text: "Daily mood (1 very low to 5 very good)" }));
    s.appendChild(moods.length ? el("p", { text: moods.map(function (c) { return R.prettyDate(c.date) + ": " + c.mood + " (" + MOOD_WORDS[c.mood] + ")"; }).join(" \u00b7 ") }) : el("p", { text: "None logged." }));

    s.appendChild(el("h3", { text: "Mood checks (EPDS, 0 to 30; 10 or more is a reason to talk)" }));
    s.appendChild(state.epds.length ? el("p", { text: state.epds.map(function (x) { return R.prettyDate(x.date) + ": " + x.score + (x.selfHarm > 0 ? " (thoughts of self-harm came up)" : ""); }).join(" \u00b7 ") }) : el("p", { text: "None yet." }));
    if (state.phq.length) {
      s.appendChild(el("h3", { text: "Earlier mood checks (PHQ-2, 0 to 6)" }));
      s.appendChild(el("p", { text: state.phq.map(function (x) { return R.prettyDate(x.date) + ": " + x.score; }).join(" \u00b7 ") }));
    }

    s.appendChild(el("h3", { text: "My questions for the visit" }));
    var qs = el("ul");
    state.questions.forEach(function (q, i) {
      var del = el("button", { class: "link noprint", type: "button", text: "Remove" });
      del.addEventListener("click", function () { state.questions.splice(i, 1); save(); render(); });
      qs.appendChild(el("li", null, q + " ", del));
    });
    s.appendChild(qs);
    var qf = el("form", { class: "form inline noprint" });
    var qi = el("input", { type: "text", id: "q-new", placeholder: "For example: Which birth control works with breastfeeding?", maxlength: "160" });
    qf.appendChild(el("label", { for: "q-new", class: "sr", text: "New question" }));
    qf.appendChild(qi);
    qf.appendChild(el("button", { type: "submit", class: "secondary", text: "Add question" }));
    qf.addEventListener("submit", function (e) { e.preventDefault(); if (qi.value.trim()) { state.questions.push(qi.value.trim()); save(); render(); } });
    s.appendChild(qf);
    s.appendChild(el("button", { class: "primary noprint", type: "button", onclick: function () { window.print(); }, text: "Print or save as PDF" }));
    wrap.appendChild(s);

    wrap.appendChild(viewDetails());

    var fileIn = el("input", { type: "file", id: "restore", accept: ".json,application/json", class: "sr" });
    fileIn.addEventListener("change", function () {
      var file = fileIn.files && fileIn.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var d = JSON.parse(reader.result);
          if (!d || typeof d !== "object" || !Array.isArray(d.checkins)) throw new Error("bad");
          if (!confirm("Replace what's on this device with the backup?")) return;
          var b = blank();
          Object.keys(b).forEach(function (k) { if (d[k] === undefined) d[k] = b[k]; });
          state = d; lastResult = state.last || null; save(); render();
        } catch (e) { alert("That file isn't a Fourth Trimester backup."); }
      };
      reader.readAsText(file);
    });
    var data = card("Your data",
      el("p", { text: "Everything is stored only in this browser on this device. Clearing your browser data, or the button below, erases it. Safari can also clear a site's data if you don't open it for 7 days of browsing, so keep a backup, or add Fourth Trimester to your home screen." }),
      el("button", { class: "secondary", type: "button", text: "Download a backup", onclick: function () {
        downloadFile("fourth-trimester-backup-" + localToday() + ".json", JSON.stringify(state, null, 1), "application/json");
      } }),
      el("label", { for: "restore", class: "secondary", text: "Restore from a backup" }), fileIn,
      el("button", { class: "danger", type: "button", onclick: function () {
        if (confirm("Erase everything you've entered? This can't be undone.")) { localStorage.removeItem(KEY); state = blank(); lastResult = null; tab = "today"; render(); }
      }, text: "Erase all my data" }));
    wrap.appendChild(data);
    return wrap;
  }

  // Change the birth date, birth type, feeding or phone without erasing anything.
  function viewDetails() {
    var p = state.profile;
    var f = el("form", { class: "form noprint" });
    var birth = el("input", { type: "date", id: "e-birth", required: true, max: localToday(), value: p.birthDate });
    var type = el("select", { id: "e-btype" },
      el("option", { value: "", text: "Prefer not to say" }),
      el("option", { value: "vaginal", text: "Vaginal birth" }),
      el("option", { value: "cesarean", text: "Cesarean (C-section)" }));
    type.value = p.birthType || "";
    var feed = el("select", { id: "e-feed" },
      el("option", { value: "", text: "Prefer not to say" }),
      el("option", { value: "breast", text: "Breastfeeding" }),
      el("option", { value: "formula", text: "Formula" }),
      el("option", { value: "both", text: "Both" }));
    feed.value = p.feeding || "";
    var phone = el("input", { type: "tel", id: "e-phone", placeholder: "Optional", autocomplete: "off", value: p.phone || "" });
    var msg = el("p", { class: "err", role: "alert" });
    f.appendChild(el("label", { for: "e-birth" }, "Your baby's birth date")); f.appendChild(birth);
    f.appendChild(el("label", { for: "e-btype" }, "Type of birth")); f.appendChild(type);
    f.appendChild(el("label", { for: "e-feed" }, "How you're feeding your baby")); f.appendChild(feed);
    f.appendChild(el("label", { for: "e-phone" }, "Your doctor's or midwife's phone number")); f.appendChild(phone);
    f.appendChild(msg);
    f.appendChild(el("button", { type: "submit", class: "secondary", text: "Save my details" }));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = R.daysBetween(birth.value, localToday());
      if (d === null || d < 0) { msg.textContent = "Enter a birth date that isn't in the future."; return; }
      state.profile = { birthDate: birth.value, birthType: type.value, feeding: feed.value, phone: phone.value.trim() };
      save(); render();
    });
    return card("My details", f);
  }

  // ---------- about ----------
  function viewAbout() {
    var wrap = el("div");
    var c = card("About Fourth Trimester",
      el("p", { text: "In CDC's 2017\u20132019 review committee data, 53% of US pregnancy-related deaths happened between one week and one year after birth, and 84% were judged preventable. Fourth Trimester's daily check runs for that whole year. Its recovery guide covers the first 12 weeks, when ACOG recommends contact with a provider by week 3 and a full visit by week 12." }),
      el("p", { text: "It does not diagnose. A tested set of rules sorts what you report into how soon to get care, using the wording and thresholds of the sources below. No AI is used for health advice, and nothing you enter leaves your device." }));
    var ul = el("ul", { class: "sources" });
    Object.keys(S).forEach(function (k) { ul.appendChild(el("li", null, el("a", { href: S[k].url, target: "_blank", rel: "noopener noreferrer", text: S[k].name }))); });
    c.appendChild(el("h3", { text: "Sources" }));
    c.appendChild(ul);
    c.appendChild(el("button", { class: "secondary", type: "button", onclick: function () { tab = "today"; render(); }, text: "Back" }));
    wrap.appendChild(c);
    return wrap;
  }

  // Leave the sample and set up with a real birth date.
  function startOwn() {
    if (!confirm("Erase the made-up sample and set up with your own baby's birth date?")) return;
    state = blank(); save(); lastResult = null; atHome = false; tab = "today"; render();
    setTimeout(function () { var s = document.getElementById("setup"); if (s && s.scrollIntoView) s.scrollIntoView(); var b = document.getElementById("birth"); if (b) b.focus(); }, 80);
  }

  // ---------- sample data (clearly made up) ----------
  function loadSample() {
    var t = localToday();
    var birth = R.addDays(t, -9);
    state = blank();
    state.profile = { birthDate: birth, birthType: "vaginal", feeding: "breast", phone: "" };
    var bps = [[3, 128, 82, 4], [4, 131, 84, 3], [5, 134, 86, 3], [6, 138, 88, 2], [7, 141, 90, 3], [8, 146, 94, 2]];
    bps.forEach(function (b) {
      state.checkins.push({ id: uid(), date: R.addDays(birth, b[0]), signs: [], bp: { sys: b[1], dia: b[2] }, mood: b[3],
        level: R.bpCategory(b[1], b[2]) === "high" ? "urgent" : "ok" });
    });
    state.epds.push({ date: R.addDays(birth, 7), score: 6, selfHarm: 0 });
    state.questions.push("Should I keep checking my blood pressure at home, and for how long?");
    state.appts.push({ id: uid(), title: "Baby's 2-week checkup", date: R.addDays(birth, 14), notes: "Pediatrician" });
    state.done["who-48h"] = true;
    state.demoToday = t;
    save(); markApp(); atHome = false; lastResult = null; tab = "today"; render(); window.scrollTo(0, 0);
  }

  render();
})();
