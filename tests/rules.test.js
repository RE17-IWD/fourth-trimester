// Run with: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const R = require("../js/rules.js");
const C = require("../js/content.js");
const { SOURCES } = require("../js/sources.js");

test("every warning sign has a level and only known sources", () => {
  for (const s of R.SIGNS) {
    assert.ok(R.LEVELS.includes(s.level), s.id);
    assert.ok(s.sources.length > 0, s.id);
    for (const src of s.sources) assert.ok(SOURCES[src], `${s.id} -> ${src}`);
  }
});

// CDC Hear Her's urgent maternal warning signs that apply after birth, in CDC's
// own words (cdc.gov/hearher/maternal-warning-signs, checked Jan 1, 2027), each
// mapped to the sign in the app. CDC says to seek care immediately for every one.
// Its two pregnancy-only signs (baby's movement slowing, bleeding or fluid
// leaking during pregnancy) are left out on purpose.
const CDC_AFTER_BIRTH = [
  ["Headache that won't go away or gets worse over time", "headache"],
  ["Dizziness or fainting", "dizzy"],
  ["Changes in your vision", "vision"],
  ["Fever of 100.4\u00b0F or higher", "fever"],
  ["Extreme swelling of your hands or face", "swelling"],
  ["Thoughts about harming yourself or your baby", "harm"],
  ["Trouble breathing", "breathing"],
  ["Chest pain or fast-beating heart", "chest"],
  ["Severe nausea and throwing up", "nausea"],
  ["Severe belly pain that doesn't go away", "belly"],
  ["Heavy bleeding, soaking through one or more pads in an hour", "bleeding"],
  ["You pass clots bigger than an egg or you pass tissue", "bleeding"],
  ["You have vaginal discharge that smells bad", "smell"],
  ["Severe swelling, redness, or pain of your leg or arm", "leg"],
  ["Overwhelming tiredness", "tired"]
];

test("every CDC warning sign after birth is in the app, sign by sign, at care-right-away or higher", () => {
  for (const [cdcWords, id] of CDC_AFTER_BIRTH) {
    const s = R.SIGN_BY_ID[id];
    assert.ok(s, `missing: ${cdcWords}`);
    assert.ok(s.sources.includes("cdc_hearher"), `${id} should cite CDC`);
    assert.ok(["emergency", "urgent"].includes(R.triage({ signs: [id] }).level), `${cdcWords} is ranked too low`);
  }
  assert.match(R.SIGN_BY_ID.bleeding.label, /tissue/);
});

test("only signs that CDC lists cite CDC", () => {
  const mapped = new Set(CDC_AFTER_BIRTH.map((x) => x[1]));
  for (const s of R.SIGNS) assert.equal(s.sources.includes("cdc_hearher"), mapped.has(s.id), s.id);
  assert.equal(R.SIGNS.length, 20);
});

test("the phone sentence is in her own words for every sign", () => {
  for (const s of R.SIGNS) {
    assert.ok(s.say, s.id);
    assert.doesNotMatch(s.say, /\byour?\b/i, s.id);
  }
  const text = R.buildScript("2026-12-21", "2026-12-30", R.triage({ signs: ["harm", "vision"] }));
  assert.match(text, /thoughts about harming myself or my baby; changes in my vision/);
});

test("AWHONN's call-911 signs are emergencies", () => {
  for (const id of ["chest", "breathing", "seizure", "harm"]) {
    assert.equal(R.triage({ signs: [id] }).level, "emergency", id);
  }
});

test("every other CDC sign means get care right away", () => {
  for (const s of R.SIGNS.filter((x) => x.sources.includes("cdc_hearher") && x.level !== "emergency")) {
    assert.equal(R.triage({ signs: [s.id] }).level, "urgent", s.id);
  }
});

test("thoughts of harm always raise the crisis flag", () => {
  const r = R.triage({ signs: ["harm"] });
  assert.equal(r.crisis, true);
  assert.equal(R.triage({ signs: ["headache"] }).crisis, false);
});

test("no signs and a normal reading need nothing", () => {
  const r = R.triage({ signs: [], bp: { sys: 118, dia: 76 } });
  assert.equal(r.level, "ok");
  assert.equal(r.reasons.length, 0);
});

test("AHA blood pressure categories, including the edges", () => {
  assert.equal(R.bpCategory(139, 89), "normal");
  assert.equal(R.bpCategory(140, 80), "high");
  assert.equal(R.bpCategory(120, 90), "high");
  assert.equal(R.bpCategory(159, 109), "high");
  assert.equal(R.bpCategory(160, 100), "severe");
  assert.equal(R.bpCategory(150, 110), "severe");
});

test("impossible readings are rejected, not triaged", () => {
  assert.equal(R.bpCategory(80, 120), null);
  assert.equal(R.bpCategory(320, 100), null);
  assert.equal(R.bpCategory(NaN, 80), null);
  assert.equal(R.triage({ signs: [], bp: { sys: 80, dia: 120 } }).level, "ok");
});

test("very high readings are never thrown out as typos", () => {
  assert.equal(R.bpCategory(270, 150), "severe");
  assert.equal(R.bpCategory(200, 165), "severe");
  assert.equal(R.triage({ signs: ["chest"], bp: { sys: 270, dia: 150 } }).level, "emergency");
});

test("a reading she can't use gets a clear reason, and a blank one is fine", () => {
  assert.equal(R.bpProblem("", ""), null);
  assert.match(R.bpProblem("150", ""), /both/);
  assert.match(R.bpProblem("90", "150"), /top number/);
  assert.match(R.bpProblem("5", "2"), /doesn't look/);
  assert.equal(R.bpProblem("162", "104"), null);
});

test("low pressure after birth means get care right away", () => {
  assert.equal(R.bpCategory(70, 40), "low");
  const r = R.triage({ signs: [], bp: { sys: 70, dia: 40 } });
  assert.equal(r.level, "urgent");
  assert.match(r.reasons[0].text, /bleeding or infection/);
  assert.equal(R.bpCategory(95, 60), "normal");
});

test("a very low mood is never an all-clear", () => {
  const r = R.triage({ signs: [], mood: 1 });
  assert.equal(r.lowMood, true);
  assert.equal(r.crisis, true);
  assert.notEqual(r.info.title, R.LEVEL_INFO.ok.title);
  assert.match(r.info.action, /TLC-MAMA/);
  assert.equal(R.triage({ signs: [], mood: 4 }).info.title, R.LEVEL_INFO.ok.title);
});

test("severe pressure alone means get care right away", () => {
  assert.equal(R.triage({ signs: [], bp: { sys: 162, dia: 104 } }).level, "urgent");
});

test("severe pressure with an AHA symptom means 911", () => {
  for (const id of R.BP_911_SYMPTOMS) {
    assert.equal(R.triage({ signs: [id], bp: { sys: 162, dia: 104 } }).level, "emergency", id);
  }
  // A symptom AHA doesn't name keeps the reading at "urgent".
  assert.equal(R.triage({ signs: ["tired"], bp: { sys: 162, dia: 104 } }).level, "urgent");
});

test("after birth, 140/90 or higher means care right away (ACOG)", () => {
  assert.equal(R.triage({ signs: [], bp: { sys: 144, dia: 92 } }).level, "urgent");
  assert.equal(R.triage({ signs: [], bp: { sys: 139, dia: 89 } }).level, "ok");
});

test("upper belly or shoulder pain is a preeclampsia sign, and 911 with a severe reading", () => {
  assert.equal(R.triage({ signs: ["upperbelly"] }).level, "urgent");
  assert.equal(R.triage({ signs: ["upperbelly"], bp: { sys: 165, dia: 100 } }).level, "emergency");
});

test("EPDS scoring, reverse items, the cutoff of 10 and item 10", () => {
  // First answer everywhere: items 1, 2, 4 score 0; reverse items score 3 (7 items = 21).
  assert.deepEqual(R.epdsScore([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), { score: 21, selfHarm: 3 });
  // Last answer everywhere: items 1, 2, 4 score 3 (9); reverse items score 0.
  assert.deepEqual(R.epdsScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), { score: 9, selfHarm: 0 });
  // Best possible answers: 0.
  assert.deepEqual(R.epdsScore([0, 0, 3, 0, 3, 3, 3, 3, 3, 3]), { score: 0, selfHarm: 0 });
  assert.equal(R.epdsScore([0, 0, 3, 0, 3, 3, 3, 3, 3]), null);
  assert.equal(R.epdsScore([0, 0, 3, 0, 3, 3, 3, 3, 3, 4]), null);
  assert.equal(R.EPDS_ITEMS.length, 10);
  assert.equal(R.triage({ signs: [] }, { score: 9, selfHarm: 0 }).level, "ok");
  assert.equal(R.triage({ signs: [] }, { score: 10, selfHarm: 0 }).level, "provider");
  const harm = R.triage({ signs: [] }, { score: 4, selfHarm: 1 });
  assert.equal(harm.level, "urgent");
  assert.equal(harm.crisis, true);
});

test("the most urgent reason comes first", () => {
  const r = R.triage({ signs: ["breast", "fever", "harm"], bp: { sys: 135, dia: 85 } }, { score: 12, selfHarm: 0 });
  assert.equal(r.level, "emergency");
  assert.equal(r.reasons[0].level, "emergency");
  assert.equal(r.reasons[r.reasons.length - 1].level, "provider");
});

test("dates count whole days and reject bad input", () => {
  assert.equal(R.daysBetween("2026-12-21", "2026-12-30"), 9);
  assert.equal(R.daysBetween("2026-12-31", "2027-01-01"), 1);
  assert.equal(R.addDays("2027-02-27", 2), "2027-03-01");
  assert.equal(R.parseDate("2027-02-30"), null);
  assert.equal(R.parseDate("hello"), null);
});

test("the script says when she gave birth, as CDC asks", () => {
  const r = R.triage({ signs: ["headache"], bp: { sys: 162, dia: 104 } });
  const s = R.buildScript("2026-12-21", "2026-12-30", r);
  assert.match(s, /^I gave birth on December 21, 2026 \(9 days ago\)\./);
  assert.match(s, /headache/);
  assert.match(s, /162\/104/);
});

test("recommended visits follow WHO and ACOG timing", () => {
  const v = C.recommendedVisits("2026-12-21");
  const byKey = Object.fromEntries(v.map((x) => [x.key, x]));
  assert.equal(byKey["who-48h"].start, "2026-12-23");
  assert.equal(byKey["acog-3w"].end, "2027-01-11");
  assert.equal(byKey["acog-12w"].end, "2027-03-15");
  for (const x of v) assert.ok(SOURCES[x.source]);
  assert.deepEqual(C.recommendedVisits("bad"), []);
});

test("every milestone and feeding card names a known source", () => {
  for (const m of C.MILESTONES) assert.ok(SOURCES[m.source], m.title);
  for (const f of C.FEEDING) assert.ok(SOURCES[f.source], f.title);
  for (const m of C.CSECTION) assert.ok(SOURCES[m.source], m.title);
  for (let d = 0; d <= 365; d++) assert.ok(C.milestonesFor(d).length > 0, "day " + d);
  assert.ok(C.milestonesFor(9).some((m) => /7 to 14/.test(m.text)));
});

test("calendar export is valid and escapes text", () => {
  const ics = C.buildICS([{ uid: "a", title: "Visit, week 3; Dr. Lee", date: "2027-01-08", notes: "line1\nline2" }], "20261231T000000Z");
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270108\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20270109\r\n/);
  assert.match(ics, /SUMMARY:Visit\\, week 3\\; Dr. Lee\r\n/);
  assert.match(ics, /DESCRIPTION:line1\\nline2\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  assert.ok(!C.buildICS([{ uid: "b", title: "x", date: "nope" }], "x").includes("VEVENT"));
});

test("reminders are dated so they still go off", () => {
  const v = { start: "2027-01-01", end: "2027-01-08" };
  assert.equal(C.reminderDate(v, "2026-12-28"), "2027-01-01");
  assert.equal(C.reminderDate(v, "2027-01-03"), "2027-01-04");
  assert.equal(C.reminderDate(v, "2027-01-08"), "2027-01-08");
  assert.equal(C.reminderDate(v, "2027-01-09"), null);
});

test("the daily check reminder repeats until a year after birth", () => {
  const ics = C.buildICS([{ uid: "daily", title: "Daily check", date: "2027-01-02", time: "0900", until: "2027-12-21" }], "X");
  assert.match(ics, /DTSTART:20270102T090000\r\n/);
  assert.match(ics, /RRULE:FREQ=DAILY;UNTIL=20271221\r\n/);
  assert.match(ics, /TRIGGER:PT0M\r\n/);
});
