// The rules engine. Pure functions only, so every rule can be unit tested.
// It never diagnoses. It only sorts answers into how soon to get care,
// using the wording and thresholds of the sources in sources.js.
(function (root) {
  // Levels, most urgent first.
  var LEVELS = ["emergency", "urgent", "provider", "ok"];

  var LEVEL_INFO = {
    emergency: {
      title: "Call 911 now",
      action: "Call 911 or go to the nearest emergency room now. Tell them you had a baby recently.",
      source: "awhonn"
    },
    urgent: {
      title: "Get medical care right away",
      action: "Call your doctor or midwife now. If you can't reach them, go to an emergency room. Tell them you had a baby recently.",
      source: "cdc_hearher"
    },
    provider: {
      title: "Tell your doctor or midwife",
      action: "Call your doctor or midwife to tell them about this, and write it down for your next visit.",
      source: "medlineplus"
    },
    ok: {
      title: "Nothing in today's check needs care",
      action: "Keep checking each day. If something feels wrong, or you aren't sure, call your doctor or midwife.",
      source: "cdc_hearher"
    }
  };

  // Warning signs. Labels follow the source's own words.
  // CDC lists the urgent maternal warning signs; AWHONN's POST-BIRTH list says
  // which of them mean calling 911. MedlinePlus adds call-your-provider signs.
  var SIGNS = [
    { id: "chest", label: "Chest pain or fast-beating heart", level: "emergency", sources: ["cdc_hearher", "awhonn"] },
    { id: "breathing", label: "Trouble breathing", level: "emergency", sources: ["cdc_hearher", "awhonn"] },
    { id: "seizure", label: "Seizure", level: "emergency", sources: ["awhonn"] },
    { id: "harm", label: "Thoughts about harming yourself or your baby", level: "emergency", sources: ["cdc_hearher", "awhonn"], crisis: true },

    { id: "headache", label: "Headache that won't go away or gets worse over time", level: "urgent", sources: ["cdc_hearher", "awhonn"], bpSymptom: true },
    { id: "vision", label: "Changes in your vision", level: "urgent", sources: ["cdc_hearher"], bpSymptom: true },
    { id: "dizzy", label: "Dizziness or fainting", level: "urgent", sources: ["cdc_hearher"] },
    { id: "fever", label: "Fever of 100.4\u00b0F (38\u00b0C) or higher", level: "urgent", sources: ["cdc_hearher", "awhonn"] },
    { id: "swelling", label: "Extreme swelling of your hands or face", level: "urgent", sources: ["cdc_hearher"], bpSymptom: true },
    { id: "nausea", label: "Severe nausea and throwing up", level: "urgent", sources: ["cdc_hearher"] },
    { id: "belly", label: "Severe belly pain that doesn't go away", level: "urgent", sources: ["cdc_hearher"], bpSymptom: true },
    { id: "bleeding", label: "Heavy vaginal bleeding: soaking a pad in an hour, or clots the size of an egg or bigger", level: "urgent", sources: ["cdc_hearher", "awhonn"] },
    { id: "leg", label: "Severe swelling, redness, or pain of your leg or arm", level: "urgent", sources: ["cdc_hearher", "awhonn"] },
    { id: "incision", label: "A cut or stitches (incision) that isn't healing", level: "urgent", sources: ["awhonn"] },
    { id: "tired", label: "Overwhelming tiredness", level: "urgent", sources: ["cdc_hearher"] },

    { id: "breast", label: "A red, warm, tender area on your breast", level: "provider", sources: ["medlineplus"] },
    { id: "discharge", label: "Vaginal discharge that smells bad or gets heavier", level: "provider", sources: ["medlineplus"] },
    { id: "pain", label: "Belly or stitch pain that is getting worse", level: "provider", sources: ["medlineplus"] }
  ];

  var SIGN_BY_ID = {};
  SIGNS.forEach(function (s) { SIGN_BY_ID[s.id] = s; });

  // Signs that, with a severe reading, mean 911 per the American Heart Association:
  // severe headache, change in vision, abdominal pain, chest pain,
  // significant swelling, or shortness of breath.
  var BP_911_SYMPTOMS = ["headache", "vision", "belly", "chest", "swelling", "breathing"];

  function rank(level) { return LEVELS.indexOf(level); }
  function worst(a, b) { return rank(a) <= rank(b) ? a : b; }

  // True only for a reading a home cuff could really give.
  function validBP(sys, dia) {
    if (!isFinite(sys) || !isFinite(dia)) return false;
    if (sys < 60 || sys > 260 || dia < 30 || dia > 160) return false;
    if (sys <= dia) return false;
    return true;
  }

  // American Heart Association pregnancy categories.
  function bpCategory(sys, dia) {
    if (!validBP(sys, dia)) return null;
    if (sys >= 160 || dia >= 110) return "severe";
    if (sys >= 140 || dia >= 90) return "high";
    return "normal";
  }

  // PHQ-2: two items, each 0-3, over the past 2 weeks. A score of 3 or more
  // is the usual cutoff for a positive screen.
  var PHQ2_ITEMS = [
    "Little interest or pleasure in doing things",
    "Feeling down, depressed, or hopeless"
  ];
  var PHQ2_CHOICES = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

  function phq2Score(a, b) {
    var x = Number(a), y = Number(b);
    if (!(x >= 0 && x <= 3 && y >= 0 && y <= 3)) return null;
    return x + y;
  }

  // Sort one check-in into a level, with every reason and its sources.
  // checkin: { signs: [ids], bp: {sys, dia} | null }, phq: score or null
  function triage(checkin, phq) {
    var signs = (checkin && checkin.signs) || [];
    var reasons = [];
    var level = "ok";
    var crisis = false;

    signs.forEach(function (id) {
      var s = SIGN_BY_ID[id];
      if (!s) return;
      reasons.push({ level: s.level, text: s.label, sources: s.sources });
      level = worst(level, s.level);
      if (s.crisis) crisis = true;
    });

    var bp = checkin && checkin.bp;
    if (bp) {
      var cat = bpCategory(Number(bp.sys), Number(bp.dia));
      var reading = bp.sys + "/" + bp.dia;
      if (cat === "severe") {
        var withSymptom = signs.some(function (id) { return BP_911_SYMPTOMS.indexOf(id) !== -1; });
        if (withSymptom) {
          reasons.push({ level: "emergency", text: "Blood pressure " + reading + " (160/110 or higher) with a warning symptom", say: "a blood pressure of " + reading, sources: ["aha_bp"] });
          level = worst(level, "emergency");
        } else {
          reasons.push({ level: "urgent", text: "Blood pressure " + reading + " (160/110 or higher)", say: "a blood pressure of " + reading, sources: ["aha_bp"] });
          level = worst(level, "urgent");
        }
      } else if (cat === "high") {
        reasons.push({ level: "provider", text: "Blood pressure " + reading + " (140/90 or higher)", say: "a blood pressure of " + reading, sources: ["aha_bp"] });
        level = worst(level, "provider");
      }
    }

    if (phq !== null && phq !== undefined && phq >= 3) {
      reasons.push({ level: "provider", text: "Your mood check (PHQ-2 score " + phq + " of 6) suggests talking to someone about depression", say: "low mood or loss of interest for much of the last two weeks", sources: ["phq2"] });
      level = worst(level, "provider");
    }

    reasons.sort(function (a, b) { return rank(a.level) - rank(b.level); });
    return { level: level, crisis: crisis, reasons: reasons, info: LEVEL_INFO[level] };
  }

  // ---- Dates (YYYY-MM-DD strings, counted in whole days) ----
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(t);
    if (d.getUTCMonth() !== +m[2] - 1) return null;
    return t;
  }
  function daysBetween(a, b) {
    var x = parseDate(a), y = parseDate(b);
    if (x === null || y === null) return null;
    return Math.round((y - x) / 86400000);
  }
  function addDays(s, n) {
    var t = parseDate(s);
    if (t === null) return null;
    return new Date(t + n * 86400000).toISOString().slice(0, 10);
  }
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function prettyDate(s) {
    var t = parseDate(s);
    if (t === null) return s;
    var d = new Date(t);
    return MONTHS[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear();
  }

  // CDC: "Be sure to tell them if you are pregnant or were pregnant within the last year."
  function buildScript(birthDate, today, result) {
    var days = daysBetween(birthDate, today);
    var when = birthDate ? "I gave birth on " + prettyDate(birthDate) : "I gave birth recently";
    if (days !== null && days >= 0) when += " (" + days + (days === 1 ? " day" : " days") + " ago)";
    var list = result.reasons.map(function (r) { return r.say || (r.text.charAt(0).toLowerCase() + r.text.slice(1)); });
    if (!list.length) return when + ".";
    return when + ". Right now I have: " + list.join("; ") + ".";
  }

  var api = {
    LEVELS: LEVELS, LEVEL_INFO: LEVEL_INFO, SIGNS: SIGNS, SIGN_BY_ID: SIGN_BY_ID,
    BP_911_SYMPTOMS: BP_911_SYMPTOMS, PHQ2_ITEMS: PHQ2_ITEMS, PHQ2_CHOICES: PHQ2_CHOICES,
    validBP: validBP, bpCategory: bpCategory, phq2Score: phq2Score, triage: triage,
    parseDate: parseDate, daysBetween: daysBetween, addDays: addDays, prettyDate: prettyDate,
    buildScript: buildScript
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.FT = root.FT || {}; root.FT.rules = api; }
})(this);
