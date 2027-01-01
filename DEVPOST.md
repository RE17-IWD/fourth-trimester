# Devpost text (paste into the submission)

Submit by Saturday, January 2, 8:59 PM Pacific (11:59 PM Eastern). Aim for 8:30 PM. The video is required: YouTube, 3 minutes or less.

**Project name:** Fourth Trimester

**Tagline:** Tells new moms when a symptom means call 911, get care now, or tell your doctor, using CDC guidance.

**Track:** Maternal, Child & Reproductive Health

## What's different

A new mother ticks what she feels and types her blood pressure if she has a cuff. Fourth Trimester turns both into one answer: "Call 911 now", "Get medical care right away" or "Tell your doctor or midwife". The combination matters. A reading of 162/104 alone means getting care right away, but the same reading with a headache means 911, because that's where the American Heart Association draws the line. Then the app writes the sentence to say on the phone, in her own words: when she gave birth and what she has, because CDC asks new mothers to tell staff they were recently pregnant.

Paper handouts list the signs but can't combine them with a reading. Hospital monitoring programs combine them, but only for patients they enroll. This works for anyone with a phone browser, with no account.

## The problem

In CDC's 2017–2019 maternal mortality review data (1,018 pregnancy-related deaths), 53% of deaths happened between one week and one year after birth, review committees judged 84% preventable, and mental health conditions were the leading cause at 22.7%. We use that report because it gives the timing breakdown. CDC has since posted data through 2021 on its review committee page, but as interactive charts we couldn't quote exactly, so every figure here is labeled 2017–2019.

CDC says its urgent warning signs apply "during pregnancy and in the year after delivery". The daily check in Fourth Trimester runs for that whole year. The recovery guide and checkup schedule cover the first 12 weeks, when ACOG recommends contact with a provider by week 3 and a full visit by week 12.

## Who it helps, and how she would find it

Every new mother in the year after she leaves the hospital: a newborn taking all her attention, and no easy way to tell normal recovery from a warning sign. Our priority groups are mothers on Medicaid and mothers who live far from a hospital, because postpartum care is harder for them to reach, and a free check in the phone browser needs no insurance, account or drive.

Our plan for reaching her, which we haven't started: a QR code printed on the discharge handout. Nurses already hand out AWHONN's POST-BIRTH warning-sign sheet at discharge, and AWHONN licenses it for exactly that. A QR code on that sheet, or on a WIC office flyer, would take her from the paper list to a daily check that combines the signs with her blood pressure. The next step is showing it to one maternity nurse and one WIC office.

## What it does

- **Daily warning-sign check:** 20 signs. 14 come from CDC's urgent warning-sign list, and every one is ranked "get care right away" or higher, with AWHONN's POST-BIRTH list deciding which mean 911. AWHONN adds seizure and an incision that isn't healing, ACOG adds upper belly or shoulder pain (a sign of preeclampsia after birth), and MedlinePlus adds three call-your-provider signs.
- **Blood pressure:** lines set for after birth. ACOG says to call the doctor right away at 140/90 or higher, and the American Heart Association says 160/110 or higher with a headache, vision change, belly pain, chest pain, swelling or trouble breathing means 911. There's also a low-pressure check (ACOG lists low blood pressure as a sign of heavy bleeding after birth).
- **The sentence to say when she calls,** in the first person.
- **Safety by design:** a typo in the reading never hides the answer for the signs she ticked; a blank form or a very low mood is never shown as an all-clear; the last answer stays on screen until she dismisses it.
- **Recovery guide:** what's normal week by week for 12 weeks, with extra notes after a C-section.
- **Checkups and reminders:** the WHO and ACOG schedule from the birth date, her own appointments, and a calendar file with upcoming visits plus a 9 AM daily reminder to check, until the baby's first birthday.
- **Mood:** a daily mood check and the weekly Edinburgh Postnatal Depression Scale (EPDS), the screen made for the weeks after birth. A score of 10 or more means telling her provider; any thoughts of self-harm, or a very low mood, always show 988 and the National Maternal Mental Health Hotline (1-833-TLC-MAMA).
- **Visit summary:** one printable page of readings, signs, daily mood, EPDS scores and her questions. She can remove a wrong entry, edit her details, and download a backup.

## What we changed after mentor feedback

A HackTheCure mentor read our plan and questions. We acted on three points: the mood check is now the Edinburgh Postnatal Depression Scale, which was designed for the perinatal period, in place of the PHQ-2; the blood pressure lines now follow ACOG's after-birth advice, so 140/90 or higher means calling the doctor right away; and upper belly or shoulder pain is now on the list as a sign of preeclampsia after birth. Her other points, heavy bleeding, fever and one-sided leg swelling or pain, were already on the daily list.

## How we built it

Plain HTML, CSS and JavaScript, so it runs in any phone browser with nothing to install. A small rules engine (`js/rules.js`) makes every health decision, and each rule names its source, shown next to the advice. 27 unit tests cover the rules, including one that checks CDC's list sign by sign against the app. A headless test clicks through every screen. There's no server: data stays in the browser, and a strict Content Security Policy stops the page from sending anything.

## Evidence, and what it doesn't show

In a randomized trial, 206 women with high blood pressure in pregnancy were given an automatic cuff and asked to text readings twice a day for two weeks after birth. A reading was recorded in the first 10 days for 92.2% of them, compared with 43.7% of those asked to come to the office (Hirshberg et al., BMJ Quality & Safety, 2018). That supports home checks when they're easy and someone asks. It doesn't test this app: we don't hand out cuffs, send texts, or have a clinician reading the numbers.

## Obstacles we know about

- **Cuffs:** many mothers don't own one. The sign check works without a reading, and the trial above shows what handing out cuffs can do.
- **Daily use:** the calendar reminder helps, but there are no push notifications yet.
- **No clinician review:** nobody sees her answers. The app tells her when to call; it doesn't monitor her.
- **Regulation:** software that tells people when to seek care may fall under FDA rules for medical software. We haven't had that reviewed, and a real launch would need it.
- **Language and country:** English only, with US emergency numbers and US hotlines.
- **Data loss:** data lives in the browser. Safari can clear a site's data after 7 days of browsing without a visit, so the app offers a backup file and suggests adding it to the home screen.
- **Testing:** no mother, nurse or midwife has tried it yet.

## How it compares

- **AWHONN's POST-BIRTH handout and magnet:** the same signs on paper, given at discharge. It can't combine a sign with a blood pressure reading or write what to say.
- **Hospital remote blood pressure programs:** Penn Medicine's Heart Safe Motherhood (texted readings), UF Health's MOMitor app, and Ochsner's program using Epic MyChart with a home cuff. Clinicians watch the readings, which we can't match, but patients have to be enrolled by the hospital.
- **Mahmee:** a care management platform that connects mothers with providers, offered through health systems and insurers.

Fourth Trimester needs no enrollment and no account, runs for a year, and gives the same answer every time, but no clinician is on the other end.

## Challenges

- **We broke our own safety claim.** Our write-up said no CDC warning sign is ranked below "get care right away", but we had merged CDC's "vaginal discharge that smells bad" with a MedlinePlus call-your-provider sign. A review caught it. We split the sign and wrote a test that walks CDC's list line by line, because our old test only counted signs and couldn't have caught it.
- **A typo hid an emergency.** Ticking chest pain and typing only the top blood pressure number gave an error and no 911 answer, because the app checked the reading before the signs. Now the signs are always judged first, and the reading's problem is shown beside the answer.
- **The phone sentence had the wrong pronouns.** It had her say "thoughts about harming yourself". Every sign now has its own first-person wording, and a test checks that none says "you".
- **Sources move.** Two of our links died during the week, so we replaced them with primary pages and opened each one.

## What we learned

Order matters in safety code: judge the signs before validating anything else. A test should check the claim you make ("nothing CDC lists is ranked too low"), not a count. And being honest about scope, like what the trial shows and who we can't reach yet, makes the project easier to trust.

## What's next

Show it to a maternity nurse and a WIC office and put a QR code on a discharge handout; test with new mothers; Spanish; local emergency numbers for other countries; optional text reminders; a provider-set blood pressure target.

## Built with

HTML, CSS, JavaScript, Node.js test runner, jsdom. Research, planning and code were done with help from Claude (see AI-USE.md). The app itself uses no AI.

## Links

- Demo: https://fourth-trimester-nine.vercel.app
- Code: https://github.com/RE17-IWD/fourth-trimester
- Video: (add the YouTube link, 3 minutes or less)
