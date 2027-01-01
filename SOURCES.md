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
| Heavy vaginal bleeding (a pad an hour, clots bigger than an egg, or passing tissue) | Get care right away | CDC Hear Her ("Vaginal bleeding or discharge after pregnancy"); AWHONN (amounts) |
| Vaginal discharge that smells bad | Get care right away | CDC Hear Her ("You have vaginal discharge that smells bad") |
| Severe swelling, redness, or pain of your leg or arm | Get care right away | CDC Hear Her; AWHONN |
| A cut or stitches (incision) that isn't healing | Get care right away | AWHONN |
| Overwhelming tiredness | Get care right away | CDC Hear Her |
| A red, warm, tender area on your breast | Tell your provider | MedlinePlus |
| Vaginal bleeding or discharge that is getting heavier | Tell your provider | MedlinePlus |
| Belly or stitch pain that is getting worse | Tell your provider | MedlinePlus |

CDC says to "seek medical care immediately" for all of its urgent signs, which apply "during pregnancy and in the year after delivery", and to tell staff "if you are pregnant or were pregnant within the last year." The app never sorts a CDC sign below "Get care right away"; AWHONN's list decides which ones mean calling 911. `tests/rules.test.js` checks this line by line against CDC's list (checked January 1, 2027).

14 of the 19 signs cite CDC. Seizure and an incision that isn't healing come from AWHONN. The breast, heavier bleeding or discharge, and worsening pain signs come from MedlinePlus.

Each sign also has first-person wording for the sentence she reads out when she calls.

CDC's two pregnancy-only signs (baby's movement slowing, bleeding during pregnancy) are left out because the app is for after birth.

## Blood pressure

American Heart Association pregnancy categories:

| Reading | App level |
| --- | --- |
| Below 140/90 | No action |
| 140/90 or higher | Tell your provider |
| 160/110 or higher, no symptoms | Get care right away ("call your health care professional immediately") |
| 160/110 or higher with severe headache, vision change, belly pain, chest pain, significant swelling or shortness of breath | Call 911 |
| Top number below 90 | Get care right away (ACOG lists low blood pressure, feeling faint, dizzy or weak among the signs of heavy bleeding after birth; clinical early-warning criteria use a top number below 90) |

Readings a home cuff couldn't give (top number not above the bottom, or outside 50–300 / 20–200) aren't saved, and she's asked to re-enter them. The warning signs she ticked are always judged anyway, so a typo can't hide a 911 answer.

## Mood

PHQ-2 (Kroenke, Spitzer and Williams, 2003): two questions about the past 2 weeks, scored 0 to 6. A score of 3 or more is the usual cutoff and moves the result to "Tell your provider". Thoughts of harming yourself or your baby are on the daily warning-sign list and always show the hotlines. A daily mood of "Very low" or "Low" is never shown as an all-clear: it offers the PHQ-2 and the National Maternal Mental Health Hotline.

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
- PHQ-2 (University of Washington): https://www.hiv.uw.edu/page/mental-health-screening/phq-2
- PHQ-2 original study (Kroenke et al., 2003): https://pubmed.ncbi.nlm.nih.gov/14583691/
- HRSA National Maternal Mental Health Hotline: https://mchb.hrsa.gov/programs-impact/national-maternal-mental-health-hotline
- CDC maternal mortality review committee data (the 2017–2019 report gives the figures we quote; newer years are shown as charts): https://www.cdc.gov/maternal-mortality/php/data-research/mmrc/index.html
- Texting blood pressures after birth (Hirshberg et al., 2018): https://qualitysafety.bmj.com/content/27/11/871.abstract
- Safari deletes site data after 7 days without a visit (WebKit): https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
