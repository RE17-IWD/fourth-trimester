// Every piece of health guidance in the app points to one of these sources.
// Keep this list in sync with SOURCES.md.
(function (root) {
  var SOURCES = {
    cdc_hearher: {
      name: "CDC Hear Her: urgent maternal warning signs",
      url: "https://www.cdc.gov/hearher/maternal-warning-signs/index.html"
    },
    awhonn: {
      name: "AWHONN POST-BIRTH warning signs (via Lamaze International)",
      url: "https://lamaze.org/Giving-Birth-with-Confidence/GBWC-Post/do-you-know-these-deadly-post-birth-warning-signs"
    },
    aha_bp: {
      name: "American Heart Association: pregnancy blood pressure categories",
      url: "https://www.heart.org/-/media/GRFW-Files/Know-Your-Risk/Maternal-Health/Pregnancy_Blood_Pressure_Categories.pdf"
    },
    medlineplus: {
      name: "MedlinePlus: after vaginal delivery",
      url: "https://medlineplus.gov/ency/patientinstructions/000628.htm"
    },
    acog_736: {
      name: "ACOG Committee Opinion 736: Optimizing Postpartum Care",
      url: "https://read.qxmd.com/read/29683911/acog-committee-opinion-no-736-optimizing-postpartum-care"
    },
    acog_bc: {
      name: "ACOG: birth control after pregnancy",
      url: "https://www.acog.org/womens-health/faqs/postpartum-birth-control"
    },
    who_pnc: {
      name: "WHO postnatal care recommendations (2022)",
      url: "https://www.who.int/news/item/30-03-2022-who-urges-quality-care-for-women-and-newborns-in-critical-first-weeks-after-childbirth"
    },
    phq2: {
      name: "PHQ-2 (Kroenke, Spitzer, Williams), via NIDA",
      url: "https://cde.nida.nih.gov/node/22"
    },
    hrsa_hotline: {
      name: "HRSA: National Maternal Mental Health Hotline",
      url: "https://mchb.hrsa.gov/programs-impact/national-maternal-mental-health-hotline"
    },
    cdc_bf_basics: {
      name: "CDC: newborn breastfeeding basics",
      url: "https://www.cdc.gov/infant-toddler-nutrition/breastfeeding/newborn-basics.html"
    },
    cdc_bf_expect: {
      name: "CDC: what to expect while breastfeeding",
      url: "https://www.cdc.gov/infant-toddler-nutrition/breastfeeding/what-to-expect-while-breastfeeding.html"
    },
    wic_bf: {
      name: "USDA WIC Breastfeeding Support",
      url: "https://wicbreastfeeding.fns.usda.gov/"
    },
    owh_bf: {
      name: "Office on Women's Health: finding breastfeeding support",
      url: "https://womenshealth.gov/breastfeeding/learning-breastfeed/finding-breastfeeding-support-and-information"
    },
    psi: {
      name: "Postpartum Support International HelpLine",
      url: "https://www.postpartum.net/get-help/psi-helpline/"
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = { SOURCES: SOURCES };
  else { root.FT = root.FT || {}; root.FT.SOURCES = SOURCES; }
})(this);
