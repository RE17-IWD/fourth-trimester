// Headless smoke test of the Fourth Trimester UI with jsdom.
const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs"); const path = require("path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8").replace(/<script src="[^"]+"><\/script>/g, "");
const dom = new JSDOM(html, { runScripts: "outside-only", url: "https://example.test/", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
const w = dom.window, d = w.document;
const errors = [];
w.addEventListener("error", (e) => errors.push(e.message));
w.confirm = () => true; w.print = () => {}; w.scrollTo = () => {};
w.URL.createObjectURL = () => "blob:x";
for (const f of ["js/sources.js", "js/rules.js", "js/content.js", "js/app.js", "js/landing.js"]) w.eval(fs.readFileSync(path.join(root, f), "utf8"));
const $ = (s) => d.querySelector(s), $$ = (s) => [...d.querySelectorAll(s)];
const ok = (c, m) => { if (!c) { console.log("FAIL:", m); process.exitCode = 1; } else console.log("ok:", m); };
const submit = (form) => form.dispatchEvent(new w.Event("submit", { cancelable: true, bubbles: true }));
const tab = (t) => $(`button[data-tab=${t}]`).click();

ok($("#birth"), "setup screen shows first");
ok(!$("#landing").hidden && d.body.classList.contains("landing-mode"), "landing page shows first");
// sample data
[...d.querySelectorAll("button")].find((b) => b.textContent === "See a sample mom on day 9").click();
ok($("#landing").hidden, "landing page hides in the app");
ok(/Day 9 · week 2 of 12/.test($("#progress").textContent), "progress shows day 9: " + $("#progress").textContent.trim());
ok($$(".checks input").length === 18, "18 warning signs listed");
// the logo goes back to the home page, and the way back to the app works
$("#home-link").click();
ok(!$("#landing").hidden && d.body.classList.contains("landing-mode") && $("#tabs").hidden, "logo returns to the home page");
[...d.querySelectorAll("button")].find((b) => b.textContent === "Back to the sample").click();
ok($("#landing").hidden && $$(".checks input").length === 18, "back to the sample from home");
$("#home-link").click();
w.dispatchEvent(new w.PopStateEvent("popstate", { state: { ft: "app" } }));
ok($("#landing").hidden && !$("#tabs").hidden, "browser back button returns to the app");
w.dispatchEvent(new w.PopStateEvent("popstate", { state: { ft: "home" } }));
ok(!$("#landing").hidden, "browser back button returns to home");
w.dispatchEvent(new w.PopStateEvent("popstate", { state: { ft: "app" } }));
// demo moment: headache + 162/104
$("#s-headache").checked = true; $("#sys").value = "162"; $("#dia").value = "104"; $("#m2").checked = true;
submit($$("form")[0]);
const r = $(".result");
ok(r && r.classList.contains("level-emergency"), "headache + 162/104 -> Call 911");
ok(/I gave birth on .* \(9 days ago\)\. Right now I have: a blood pressure of 162\/104; headache/.test($(".quote").textContent), "script: " + $(".quote").textContent);
ok($("a.big-call[href='tel:911']"), "911 call button");
// bad BP
$$("form")[0].querySelector("#sys").value = "80"; $("#dia").value = "120"; submit($$("form")[0]);
ok(/doesn't look right/.test($(".err").textContent), "impossible BP rejected");
// harm -> crisis
$("#sys").value = ""; $("#dia").value = ""; $("#s-harm").checked = true; submit($$("form")[0]);
ok($(".crisis") && /TLC-MAMA/.test($(".crisis").textContent), "self-harm shows hotlines");
// tabs
tab("recovery"); ok($$(".timeline li").length === 10 && /day 9/.test(d.body.textContent), "recovery timeline");
tab("visits"); ok($$(".visit").length >= 6, "visits listed");
const t = $("#a-title"); t.value = "6-week visit"; $("#a-date").value = "2027-02-01"; submit(t.form);
ok(/6-week visit/.test(d.body.textContent), "custom appointment added");
[...d.querySelectorAll("button")].find((b) => b.textContent === "Add to my calendar").click();
tab("feeding"); ok($$(".ms").length === 6, "feeding cards");
tab("mood"); ok($("svg.chart"), "mood chart drawn");
$("#q0c2").checked = true; $("#q1c1").checked = true; submit($("#q0c2").form);
ok($(".result.level-provider"), "PHQ-2 score 3 -> tell provider");
tab("summary"); ok($("table") && /146\/94/.test($("table").textContent), "summary BP table");
ok(/Thoughts about harming/.test(d.body.textContent), "summary lists reported signs");
// XSS check: question text rendered as text
const q = $("#q-new"); q.value = "<img src=x onerror=alert(1)>"; submit(q.form);
ok(!d.querySelector("img") && /<img src=x/.test(d.body.textContent), "user text is escaped");
// persistence
const saved = JSON.parse(w.localStorage.getItem("fourth-trimester.v1"));
ok(saved.checkins.length >= 8 && saved.phq.length === 2, "data saved locally");
[...d.querySelectorAll("button")].find((b) => b.textContent === "Erase all my data").click();
ok($("#birth") && !w.localStorage.getItem("fourth-trimester.v1"), "erase returns to setup");
// real setup
$("#birth").value = "2026-12-20"; submit($("#birth").form);
ok(/Day \d+ · week/.test($("#progress").textContent), "real setup works");
ok(errors.length === 0, "no script errors " + errors.join("|"));
// opening the site link again with data saved still shows the home page first
{
  const keep = w.localStorage.getItem("fourth-trimester.v1");
  const dom2 = new JSDOM(html, { runScripts: "outside-only", url: "https://example.test/", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const w2 = dom2.window, d2 = w2.document;
  w2.scrollTo = () => {}; w2.confirm = () => true;
  w2.localStorage.setItem("fourth-trimester.v1", keep);
  for (const f of ["js/sources.js", "js/rules.js", "js/content.js", "js/app.js", "js/landing.js"]) w2.eval(fs.readFileSync(path.join(root, f), "utf8"));
  ok(!d2.querySelector("#landing").hidden && d2.querySelector("#tabs").hidden, "site link opens home even with data saved");
  [...d2.querySelectorAll("button")].find((b) => b.textContent === "Back to my dashboard").click();
  ok(d2.querySelector("#landing").hidden && /Day \d+ · week/.test(d2.querySelector("#progress").textContent), "dashboard button opens the saved data");
}
