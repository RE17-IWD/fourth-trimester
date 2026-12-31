# Devpost text (paste into the submission)

**Project name:** Fourth Trimester

**Tagline:** A private recovery tracker for the 12 weeks after birth, where every warning sign comes from CDC and every blood-pressure line from the American Heart Association.

**Track:** Maternal, Child & Reproductive Health

## The problem

In the US, 53% of pregnancy-related deaths happen between one week and one year after birth, and CDC's maternal mortality review committees found 84% of pregnancy-related deaths preventable (CDC, 2017–2019 data, 1,018 deaths). Mental health conditions are the leading cause. Yet care thins out right when mothers go home: ACOG recommends contact with a provider by week 3 and a full visit by week 12, and WHO reports that more than 3 in 10 women and babies worldwide get no postnatal care in the first days after birth. Most pregnancy apps stop at birth or at 6 weeks.

## Who it helps

A new mother in the 12 weeks after she leaves the hospital: one postpartum visit on the calendar, a newborn taking all her attention, and no easy way to tell normal recovery from a warning sign.

## What it does

- **Warning signs:** a daily check of CDC's urgent maternal warning signs plus a blood-pressure log. Answers sort into "Call 911 now", "Get medical care right away" or "Tell your doctor or midwife", using AWHONN's POST-BIRTH list and the American Heart Association's 140/90 and 160/110 lines. It then writes the sentence to say when she calls, because CDC asks new mothers to tell staff they were recently pregnant.
- **Recovery milestones:** what's normal week by week, from MedlinePlus, ACOG and WHO.
- **Appointment reminders:** the WHO and ACOG checkup schedule built from the birth date, her own appointments, and a calendar file her phone reminds her from.
- **Breastfeeding resources:** CDC, WIC and Office on Women's Health help, plus tips for parents who formula-feed.
- **Emotional well-being:** a daily mood check and a weekly PHQ-2 screen, charted. Thoughts of self-harm always show 988 and the National Maternal Mental Health Hotline (1-833-TLC-MAMA).
- **Visit summary:** one printable page of blood pressures, reported signs, mood scores and her questions.

## How we built it

Plain HTML, CSS and JavaScript, so it runs in any phone browser with nothing to install. A small rules engine makes every health decision; each rule names its source, and the source shows next to the advice in the app. 18 unit tests check every rule, the blood-pressure lines at their edges, the PHQ-2 cutoff, the visit dates and the calendar file, and a headless test clicks through every screen. There is no server: data stays in the browser on the device, and a strict Content Security Policy stops the page from sending anything.

## Evidence it can work

In a randomized trial of 206 women, 92% of those sending home blood-pressure readings by text had a reading recorded in the first 10 days after birth, compared with 44% of those asked to come to the office (Hirshberg et al., BMJ Quality & Safety, 2018). Home checks get done when they're easy.

## Challenges

Turning guidance written for clinicians into words a tired new parent can act on, without ever sorting a CDC warning sign below "get care right away".

## What we learned

Most of these deaths are preventable, and the warning signs are already public. The gap is getting them in front of mothers at the right time, in plain words, with a clear next step.

## What's next

Testing with new mothers, nurses and midwives; Spanish; versions with local emergency numbers for other countries; optional text reminders.

## Built with

HTML, CSS, JavaScript, Node.js test runner, jsdom. Research, planning and code were done with help from Claude (see AI-USE.md). The app itself uses no AI.

## Links

- Demo: https://fourth-trimester-nine.vercel.app
- Code: https://github.com/RE17-IWD/fourth-trimester
- Video: (add the YouTube link)
