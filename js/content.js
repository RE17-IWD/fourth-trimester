// Recovery milestones, the recommended visit schedule, feeding resources
// and calendar export. Every item names its source (see sources.js).
(function (root) {
  var rules = (typeof module !== "undefined" && module.exports) ? require("./rules.js") : root.FT.rules;

  // Day ranges are days since birth (day 0 = birth day).
  var MILESTONES = [
    { from: 0, to: 6, title: "Bleeding is heaviest now",
      text: "Bleeding after birth starts red with small clots. Most of the slowdown happens in the first week.",
      source: "medlineplus" },
    { from: 2, to: 3, title: "First checkup after you go home",
      text: "WHO recommends a postnatal check between 48 and 72 hours after birth, for you and your baby.",
      source: "who_pnc" },
    { from: 7, to: 14, title: "A short rise in red bleeding can be normal",
      text: "Around days 7 to 14, red bleeding can pick up for a while as the spot where the placenta was heals. Soaking a pad in an hour is not normal: get care right away.",
      source: "medlineplus" },
    { from: 7, to: 14, title: "Second checkup",
      text: "WHO recommends a postnatal check between days 7 and 14.",
      source: "who_pnc" },
    { from: 14, to: 21, title: "Talk to your doctor or midwife by week 3",
      text: "ACOG recommends that every new mother have contact with her provider within the first 3 weeks after birth.",
      source: "acog_736" },
    { from: 14, to: 42, title: "You can get pregnant before your period returns",
      text: "If you aren't breastfeeding, ovulation can come back within a few weeks of birth, and you can get pregnant once it does, even before your first period. Ask about birth control before you need it.",
      source: "acog_bc" },
    { from: 28, to: 63, title: "Your period may come back",
      text: "If you aren't breastfeeding, your period usually returns 4 to 9 weeks after delivery. If you are, it can take 3 to 12 months.",
      source: "medlineplus" },
    { from: 35, to: 42, title: "Third checkup and the end of bleeding",
      text: "WHO recommends a check during week 6. Bleeding can last up to 6 weeks, turning pink, then yellow or white.",
      source: "who_pnc" },
    { from: 42, to: 56, title: "Six weeks: tampons, sex and hard exercise",
      text: "MedlinePlus advises waiting about 6 weeks before tampons, sex or high-impact exercise. Ask your provider what is right for you, especially after a cesarean.",
      source: "medlineplus" },
    { from: 63, to: 84, title: "Your full postpartum visit is due by week 12",
      text: "ACOG recommends a full postpartum visit no later than 12 weeks after birth, covering mood, recovery, birth control, sleep and long-term health.",
      source: "acog_736" },
    { from: 85, to: 365, title: "Keep checking until your baby's first birthday",
      text: "CDC's urgent warning signs apply during pregnancy and in the year after delivery, and 30% of pregnancy-related deaths happen between day 43 and one year. Keep doing the daily check, and tell any doctor or nurse you had a baby in the last year.",
      source: "cdc_hearher" }
  ];

  // Extra notes after a cesarean birth, from MedlinePlus's C-section page.
  var CSECTION = [
    { title: "Your cut (incision)",
      text: "At first your incision will be slightly raised and darker than the skin around it. It can stay tender for 3 weeks or more. A cut that isn't healing, or that turns red or drains, is a reason to get care right away.",
      source: "medlineplus_cs" },
    { title: "Pain should ease after a few days",
      text: "Pain from the surgery should get better after 2 or 3 days. Pain that gets worse instead is a reason to call your doctor or midwife.",
      source: "medlineplus_cs" },
    { title: "Bleeding for up to 6 weeks",
      text: "You may have bleeding from your vagina for up to 6 weeks after a C-section, just as after a vaginal birth.",
      source: "medlineplus_cs" }
  ];

  function milestonesFor(day) {
    return MILESTONES.filter(function (m) { return day >= m.from - 3 && day <= m.to; });
  }

  // Recommended visits as windows, from WHO (2022) and ACOG Opinion 736.
  var VISITS = [
    { key: "who-48h", title: "Postnatal check (48 to 72 hours)", from: 2, to: 3, source: "who_pnc" },
    { key: "who-d7", title: "Postnatal check (days 7 to 14)", from: 7, to: 14, source: "who_pnc" },
    { key: "acog-3w", title: "Contact your doctor or midwife (by week 3)", from: 1, to: 21, source: "acog_736" },
    { key: "who-6w", title: "Postnatal check (week 6)", from: 35, to: 41, source: "who_pnc" },
    { key: "acog-12w", title: "Full postpartum visit (by week 12)", from: 42, to: 84, source: "acog_736" }
  ];

  function recommendedVisits(birthDate) {
    if (rules.parseDate(birthDate) === null) return [];
    return VISITS.map(function (v) {
      return { key: v.key, title: v.title, start: rules.addDays(birthDate, v.from),
               end: rules.addDays(birthDate, v.to), source: v.source };
    });
  }

  var FEEDING = [
    { title: "Getting started with breastfeeding", text: "CDC's guide covers latching, hunger cues and how often newborns eat.", source: "cdc_bf_basics" },
    { title: "What to expect while breastfeeding", text: "CDC covers milk supply, sore nipples and when to get help.", source: "cdc_bf_expect" },
    { title: "Free help near you", text: "WIC offers breastfeeding peer counselors and lactation help for families who qualify.", source: "wic_bf" },
    { title: "Find a lactation consultant", text: "The Office on Women's Health lists where to find breastfeeding support.", source: "owh_bf" },
    { title: "If you aren't breastfeeding", text: "Breast swelling may last a few days. A supportive bra for the first 1 to 2 weeks, ice packs and ibuprofen can help.", source: "medlineplus" },
    { title: "When to call", text: "A red, warm, tender area on your breast is a reason to call your doctor or midwife.", source: "medlineplus" }
  ];

  // ---- Calendar export (RFC 5545, all-day events) ----
  function icsEscape(s) {
    return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }
  function compact(d) { return d.replace(/-/g, ""); }

  // events: [{ uid, title, date (YYYY-MM-DD), notes, time ("HHMM", optional), until (YYYY-MM-DD, daily repeat) }]
  // All-day events remind her at 9 AM that day. Timed events remind her at the start.
  function buildICS(events, stamp) {
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fourth Trimester//EN", "CALSCALE:GREGORIAN"];
    events.forEach(function (e) {
      if (rules.parseDate(e.date) === null) return;
      lines.push("BEGIN:VEVENT", "UID:" + icsEscape(e.uid) + "@fourth-trimester", "DTSTAMP:" + stamp);
      if (e.time) {
        var end = ("0" + (Number(e.time.slice(0, 2)) * 100 + Number(e.time.slice(2)) + 10)).slice(-4);
        lines.push("DTSTART:" + compact(e.date) + "T" + e.time + "00", "DTEND:" + compact(e.date) + "T" + end + "00");
      } else {
        lines.push("DTSTART;VALUE=DATE:" + compact(e.date), "DTEND;VALUE=DATE:" + compact(rules.addDays(e.date, 1)));
      }
      if (e.until && rules.parseDate(e.until) !== null) lines.push("RRULE:FREQ=DAILY;UNTIL=" + compact(e.until));
      lines.push(
        "SUMMARY:" + icsEscape(e.title),
        "DESCRIPTION:" + icsEscape(e.notes || ""),
        "BEGIN:VALARM", "TRIGGER:" + (e.time ? "PT0M" : "PT9H"), "ACTION:DISPLAY", "DESCRIPTION:" + icsEscape(e.title), "END:VALARM",
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }

  // The day a visit reminder should go off: the window's first day if it's still
  // ahead, tomorrow if the window is already open, or null once it has passed.
  function reminderDate(visit, today) {
    if (rules.daysBetween(today, visit.end) < 0) return null;
    if (rules.daysBetween(today, visit.start) > 0) return visit.start;
    var tomorrow = rules.addDays(today, 1);
    return rules.daysBetween(tomorrow, visit.end) >= 0 ? tomorrow : visit.end;
  }

  var api = { MILESTONES: MILESTONES, CSECTION: CSECTION, milestonesFor: milestonesFor, VISITS: VISITS,
              recommendedVisits: recommendedVisits, reminderDate: reminderDate, FEEDING: FEEDING, buildICS: buildICS, icsEscape: icsEscape };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.FT = root.FT || {}; root.FT.content = api; }
})(this);
