# Fourth Trimester

Tells new moms when a symptom means call 911, get care now, or tell your doctor, using CDC guidance.

In CDC's 2017–2019 review committee data, 53% of pregnancy-related deaths in the US happened between one week and one year after birth, and 84% were judged preventable ([CDC review committee data](https://www.cdc.gov/maternal-mortality/php/data-research/mmrc/index.html)). Fourth Trimester runs a daily warning-sign check for that whole year, with a recovery guide and checkup schedule for the first 12 weeks. Symptoms and blood pressure combine into one answer, and the app writes the sentence to say on the phone.

HackTheCure 2026–27 entry, Maternal, Child & Reproductive Health track.

## What it does

| Feature | What it does | Rules come from |
| --- | --- | --- |
| Warning signs | A daily check of CDC's urgent maternal warning signs and a blood-pressure log. Answers sort into "Call 911 now", "Get medical care right away" or "Tell your doctor or midwife", with a ready-made sentence to say when you call | CDC Hear Her, AWHONN POST-BIRTH, ACOG, American Heart Association, MedlinePlus |
| Recovery milestones | A week-by-week timeline for weeks 0 to 12 | MedlinePlus, ACOG, WHO |
| Appointment reminders | The WHO and ACOG checkup schedule built from the birth date, your own appointments, and a calendar file your phone can remind you from | WHO 2022, ACOG Committee Opinion 736 |
| Breastfeeding resources | CDC, WIC and Office on Women's Health help, plus tips for parents who formula-feed | CDC, USDA WIC, womenshealth.gov, MedlinePlus |
| Emotional well-being | A daily mood check and the weekly Edinburgh Postnatal Depression Scale (EPDS), charted over time. Thoughts of self-harm always show 988 and the National Maternal Mental Health Hotline | EPDS, HRSA |

Plus a printable **visit summary** (blood pressures, reported signs, mood scores and your questions) for the postpartum visit.

Every rule and its source is listed in [SOURCES.md](SOURCES.md).

## What it doesn't do

- It doesn't diagnose. It only says how soon to get care, in the sources' own words and thresholds.
- It uses no AI for health advice. A small rules engine (`js/rules.js`) makes every decision, and each rule has a unit test.
- It sends nothing anywhere. There is no account, no server and no analytics. Data lives in the browser's local storage on the device, and one button erases it.

## Try it

Live demo: https://fourth-trimester-nine.vercel.app

## Run it

Open `index.html` in a browser, or serve the folder:

```
npx --yes serve .
```

"See a sample mom on day 9" on the first screen fills in a made-up mother on day 9 after birth, for trying it out.

## Test it

```
npm install
npm test
```

`tests/rules.test.js` checks every warning-sign rule, the blood-pressure lines at their edges, the EPDS scoring and cutoff, the visit dates and the calendar file. `tests/ui.smoke.js` clicks through every screen in a headless DOM and checks that user text is escaped.

## Files

- `index.html`, `landing.css`, `js/landing.js`: the home page
- `style.css`: the app's screens
- `js/rules.js`: warning signs, blood-pressure categories, EPDS, triage and the call script
- `js/content.js`: milestones, visit schedule, feeding resources, calendar export
- `js/sources.js`: every source the app cites
- `js/app.js`: the screens and local storage
- `tests/`: rule tests and a click-through test of every screen
- `vercel.json`: security headers (strict Content Security Policy; the page can't send data anywhere)

## Limits

Hotlines and sources are US-based, and the app is in English only. No clinician sees her answers. Data lives in the browser, and Safari can clear it after 7 days without a visit, so use the backup button. The app hasn't been tested with mothers or clinicians yet. See [REAL.md](REAL.md) for what is real and what is next.

Built during HackTheCure (Dec 27, 2026 to Jan 2, 2027). See [AI-USE.md](AI-USE.md) for how AI tools were used.
