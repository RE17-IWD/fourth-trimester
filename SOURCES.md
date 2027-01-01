# Every rule and where it comes from

## Warning signs (`js/rules.js`)

| Sign in the app | Level | Source |
| --- | --- | --- |
| Chest pain or fast-beating heart | Call 911 now | CDC Hear Her (urgent sign); AWHONN POST-BIRTH ("Pain in your chest": call 911) |
| Trouble breathing | Call 911 now | CDC Hear Her; AWHONN ("Obstructed breathing or shortness of breath": call 911) |
| Seizure | Call 911 now | AWHONN ("Seizures": call 911) |
| Thoughts about harming yourself or your baby | Call 911 now, plus 988 and 1-833-TLC-MAMA | CDC Hear Her; AWHONN (call 911); HRSA hotline |
| Headache that won't go away or gets worse over time | Get care right away | CDC Hear Her; AWHONN |
| Changes in your vision | Get care right away | CDC Hear Her |
| Dizziness or fainting | Get care right away | CDC Hear Her |
| Fever of 100.4°F or higher | Get care right away | CDC Hear Her; AWHONN |
| Extreme swelling of your hands or face | Get care right away | CDC Hear Her |
| Severe nausea and throwing up | Get care right away | CDC Hear Her |
| Severe belly pain that doesn't go away | Get care right away | CDC Hear Her |
| Pain in your upper belly, often on the right side, or in your shoulder | Get care right away | ACOG, 3 conditions to watch for after childbirth (a sign of preeclampsia after birth) |
| Heavy vaginal bleeding (a pad an hour, clots bigger than an egg, or passing tissue) | Get care right away | CDC Hear Her ("Vaginal bleeding or discharge after pregnancy"); AWHONN (amounts) |
| Vaginal discharge that smells bad | Get care right away | CDC Hear Her ("You have vaginal discharge that smells bad") |
| Severe swelling, redness, or pain of your leg or arm | Get care right away | CDC Hear Her; AWHONN |
| A cut or stitches (incision) that isn't healing | Get care right away | AWHONN |
| Overwhelming tiredness | Get care right away | CDC Hear Her |
| A red, warm, tender area on your breast | Tell your provider | MedlinePlus |
| Vaginal bleeding or discharge that is getting heavier | Tell your provider | MedlinePlus |
| Belly or stitch pain that is getting worse | Tell your provider | MedlinePlus |

CDC says to "seek medical care immediately" for all of its urgent signs, which apply "during pregnancy and in the year after delivery", and to tell staff "if you are pregnant or were pregnant within the last year." The app never sorts a CDC sign below "Get care right away"; AWHONN's list decides which ones mean calling 911. `tests/rules.test.js` checks this line by line against CDC's list (checked January 1, 2027).

14 of the 20 signs cite CDC. Seizure and an incision that isn't healing come from AWHONN. Upper belly or shoulder pain comes from ACOG's list of postpartum preeclampsia signs. The breast, heavier bleeding or discharge, and worsening pain signs come from MedlinePlus.

Each sign also has first-person wording for the sentence she reads out when she calls.

CDC's two pregnancy-only signs (baby's movement slowing, bleeding during pregnancy) are left out because the app is for after birth.

## Blood pressure

American Heart Association pregnancy categories, with ACOG's after-birth advice for 140/90. ACOG says: "Call your doctor right away if you check your blood pressure and get a systolic reading of 140 mm Hg or higher" (or a bottom number of 90 or higher), so after birth a reading of 140/90 or higher means getting care right away, not waiting for a visit:

| Reading | App level |
| --- | --- |
| Below 140/90 | No action |
| 140/90 or higher | Get care right away (ACOG: call your doctor right away) |
| 160/110 or higher, no symptoms | Get care right away ("call your health care professional immediately") |
| 160/110 or higher with severe headache, vision change, belly pain (including upper belly or shoulder pain), chest pain, significant swelling or shortness of breath | Call 911 |
| Top number below 90 | Get care right away (ACOG lists low blood pressure, feeling faint, dizzy or weak among the signs of heavy bleeding after birth; clinical early-warning criteria use a top number below 90) |

Readings a home cuff couldn't give (top number not above the bottom, or outside 50–300 / 20–200) aren't saved, and she's asked to re-enter them. The warning signs she ticked are always judged anyway, so a typo can't hide a 911 answer.

## Mood

Edinburgh Postnatal Depression Scale (EPDS). J. L. Cox, J. M. Holden, R. Sagovsky, British Journal of Psychiatry, June 1987, Vol. 150. It may be reproduced without further permission as long as this credit appears, which the Mood tab shows. It was made for the weeks after birth, which is why we switched to it from the PHQ-2 after mentor feedback.

Ten questions about the past 7 days, each scored 0 to 3, with items 3 and 5 to 10 scored in reverse. A total of 10 or more moves the result to "Tell your provider". Any answer but "Never" on item 10 (thoughts of harming herself) moves it to "Get care right away" and shows 988 and the National Maternal Mental Health Hotline. A check counts toward the daily answer for 7 days, the period it asks about. Thoughts of harming yourself or your baby are also on the daily warning-sign list (Call 911). A daily mood of "Very low" or "Low" is never shown as an all-clear: it offers the EPDS and the hotline.

## Visits

| Visit | When | Source |
| --- | --- | --- |
| Postnatal check | 48 to 72 hours | WHO 2022 |
| Postnatal check | Days 7 to 14 | WHO 2022 |
| Contact with your provider | By week 3 | ACOG Committee Opinion 736 |
| Postnatal check | Week 6 | WHO 2022 |
| Full postpartum visit | By week 12 | ACOG Committee Opinion 736 |

## Links

- CDC Hear Her: https://www.cdc.gov/hearher/maternal-warning-signs/index.html
- AWHONN POST-BIRTH warning signs: https://awhonn.org/black-history-month-acting-on-these-post-birth-warning-signs-can-help-save-black-moms-lives/
- AWHONN POST-BIRTH education program (handouts for discharge): https://awhonn.org/education/post-birth-warning-signs-education-program/
- American Heart Association: https://www.heart.org/-/media/GRFW-Files/Know-Your-Risk/Maternal-Health/Pregnancy_Blood_Pressure_Categories.pdf
- MedlinePlus, after vaginal delivery: https://medlineplus.gov/ency/patientinstructions/000628.htm
- MedlinePlus, going home after a C-section: https://medlineplus.gov/ency/patientinstructions/000624.htm
- ACOG, 3 conditions to watch for after childbirth: https://www.acog.org/womens-health/experts-and-stories/the-latest/3-conditions-to-watch-for-after-childbirth
- ACOG Committee Opinion 736: https://read.qxmd.com/read/29683911/acog-committee-opinion-no-736-optimizing-postpartum-care
- ACOG, birth control after pregnancy: https://www.acog.org/womens-health/faqs/postpartum-birth-control
- WHO postnatal care, 2022: https://www.who.int/news/item/30-03-2022-who-urges-quality-care-for-women-and-newborns-in-critical-first-weeks-after-childbirth
- Edinburgh Postnatal Depression Scale, New Jersey Department of Health copy (items, scoring, cutoff and permission note): https://nj.gov/health/fhs/maternalchild/documents/PPD-Edinburgh-Scale.pdf
- HRSA National Maternal Mental Health Hotline: https://mchb.hrsa.gov/programs-impact/national-maternal-mental-health-hotline
- CDC maternal mortality review committee data (the 2017–2019 report gives the figures we quote; newer years are shown as charts): https://www.cdc.gov/maternal-mortality/php/data-research/mmrc/index.html
- Texting blood pressures after birth (Hirshberg et al., 2018): https://qualitysafety.bmj.com/content/27/11/871.abstract
- Safari deletes site data after 7 days without a visit (WebKit): https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
