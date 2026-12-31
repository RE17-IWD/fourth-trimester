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

test("every CDC urgent sign that applies after birth is in the list", () => {
  // CDC Hear Her lists 15 signs; 2 apply only during pregnancy.
  const cdc = R.SIGNS.filter((s) => s.sources.includes("cdc_hearher"));
  assert.equal(cdc.length, 13);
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
  assert.equal(R.bpCategory(300, 100), null);
  assert.equal(R.bpCategory(NaN, 80), null);
  assert.equal(R.triage({ signs: [], bp: { sys: 80, dia: 120 } }).level, "ok");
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

test("high but not severe pressure means tell your provider", () => {
  assert.equal(R.triage({ signs: [], bp: { sys: 144, dia: 92 } }).level, "provider");
});

test("PHQ-2 scoring and the cutoff of 3", () => {
  assert.equal(R.phq2Score(1, 1), 2);
  assert.equal(R.phq2Score(3, 3), 6);
  assert.equal(R.phq2Score(4, 0), null);
  assert.equal(R.triage({ signs: [] }, 2).level, "ok");
  assert.equal(R.triage({ signs: [] }, 3).level, "provider");
});

test("the most urgent reason comes first", () => {
  const r = R.triage({ signs: ["breast", "fever", "harm"], bp: { sys: 145, dia: 85 } }, 4);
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
  for (let d = 0; d <= 84; d++) assert.ok(C.milestonesFor(d).length >= 0);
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
