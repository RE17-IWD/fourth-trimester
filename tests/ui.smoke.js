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
ok($$(".checks input").length === 20, "20 warning signs listed");
// the logo goes back to the home page, and the way back to the app works
$("#home-link").click();
ok(!$("#landing").hidden && d.body.classList.contains("landing-mode") && $("#tabs").hidden, "logo returns to the home page");
[...d.querySelectorAll("button")].find((b) => b.textContent === "Back to the sample").click();
ok($("#landing").hidden && $$(".checks input").length === 20, "back to the sample from home");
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
ok(/I gave birth on .* \(9 days ago\)\. Today I've had: a blood pressure of 162\/104; a headache that won't go away/.test($(".quote").textContent), "script: " + $(".quote").textContent);
ok($("a.big-call[href='tel:911']"), "911 call button");
// the answer survives a refresh until she hides it
ok(JSON.parse(w.localStorage.getItem("fourth-trimester.v1")).last.level === "emergency", "last answer is kept");
// swapped numbers with nothing else: asked to fix the reading, nothing saved
const before = JSON.parse(w.localStorage.getItem("fourth-trimester.v1")).checkins.length;
$("#sys").value = "80"; $("#dia").value = "120"; submit($$("form")[0]);
ok(/top number should be the bigger/.test($$("form")[0].querySelector(".err").textContent) && JSON.parse(w.localStorage.getItem("fourth-trimester.v1")).checkins.length === before, "swapped BP alone is asked again");
// a typo never hides 911: chest pain with only the top number
$("#s-chest").checked = true; $("#sys").value = "150"; $("#dia").value = ""; submit($$("form")[0]);
ok($(".result.level-emergency") && /wasn't saved: Enter both/.test($(".result").textContent), "chest pain + half a reading still says 911");
// a blank form is not an all-clear
submit($$("form")[0]);
ok(/Nothing was entered yet/.test($$("form")[0].querySelector(".err").textContent), "blank form asks for input");
// very low mood alone
$("#m1").checked = true; submit($$("form")[0]);
ok(/closer look/.test($(".result h2").textContent) && $(".crisis") && [...d.querySelectorAll("button")].some((b) => /mood check/.test(b.textContent)), "very low mood offers the mood check and hotlines");
// low blood pressure alone
$("#sys").value = "70"; $("#dia").value = "40"; submit($$("form")[0]);
ok($(".result.level-urgent") && /bleeding or infection/.test($(".result").textContent), "70/40 means care right away");
// harm -> crisis
$("#sys").value = ""; $("#dia").value = ""; $("#s-harm").checked = true; submit($$("form")[0]);
ok($(".crisis") && /TLC-MAMA/.test($(".crisis").textContent), "self-harm shows hotlines");
// tabs
tab("recovery"); ok($$(".timeline li").length === 11 && /day 9/.test(d.body.textContent), "recovery timeline");
tab("visits"); ok($$(".visit").length >= 6, "visits listed");
const t = $("#a-title"); t.value = "6-week visit"; $("#a-date").value = "2027-02-01"; submit(t.form);
ok(/6-week visit/.test(d.body.textContent), "custom appointment added");
[...d.querySelectorAll("button")].find((b) => b.textContent === "Add to my calendar").click();
tab("feeding"); ok($$(".ms").length === 6, "feeding cards");
tab("mood"); ok($("svg.chart"), "mood chart drawn");
// EPDS: answers scoring 10, with "Never" on item 10
[2, 1, 1, 1, 2, 2, 3, 1, 3, 3].forEach((c, i) => { $("#q" + i + "c" + c).checked = true; });
submit($("#q0c0").form);
ok($(".result.level-provider") && /EPDS score 10 of 30/.test($(".result").textContent), "EPDS score 10 -> tell provider");
tab("mood");
[3, 3, 3, 3, 3, 3, 3, 3, 3, 2].forEach((c, i) => { $("#q" + i + "c" + c).checked = true; });
submit($("#q0c0").form);
ok($(".result.level-urgent") && $(".crisis"), "EPDS item 10 'hardly ever' -> care right away and hotlines");
tab("summary"); ok($("table") && /146\/94/.test($("table").textContent), "summary BP table");
ok(/Thoughts about harming/.test(d.body.textContent), "summary lists reported signs");
// XSS check: question text rendered as text
const q = $("#q-new"); q.value = "<img src=x onerror=alert(1)>"; submit(q.form);
ok(!d.querySelector("img") && /<img src=x/.test(d.body.textContent), "user text is escaped");
// wrong entries can be removed, and details edited without erasing
w.confirm = () => true;
const nBp = $$("table tbody tr").length;
$("table tbody tr:last-child button").click();
ok($$("table tbody tr").length === nBp - 1, "a wrong reading can be removed");
ok(/Daily mood/.test(d.body.textContent) && /very low/.test(d.body.textContent), "summary shows daily mood");
$("#e-btype").value = "cesarean"; $("#e-phone").value = "555-0100"; submit($("#e-phone").form);
tab("recovery"); ok(/After a C-section/.test(d.body.textContent), "C-section notes after editing details");
tab("summary");
// persistence
const saved = JSON.parse(w.localStorage.getItem("fourth-trimester.v1"));
ok(saved.checkins.length >= 8 && saved.epds.length === 3, "data saved locally");
[...d.querySelectorAll("button")].find((b) => b.textContent === "Erase all my data").click();
ok($("#birth") && !w.localStorage.getItem("fourth-trimester.v1"), "erase returns to setup");
// real setup
$("#birth").value = "2026-12-20"; submit($("#birth").form);
ok(/Day \d+ · week/.test($("#progress").textContent), "real setup works");
// "Start my own" leaves the sample for real setup
[...d.querySelectorAll("button")].find((b) => b.textContent === "See a sample mom on day 9").click();
[...d.querySelectorAll("button")].find((b) => b.textContent === "Start my own").click();
ok($("#birth") && !JSON.parse(w.localStorage.getItem("fourth-trimester.v1")).profile, "start my own opens setup");
$("#birth").value = "2026-12-20"; submit($("#birth").form);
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
