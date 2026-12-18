/** @typedef {{min:number|null,max:number|null,currency:'CNY',basis:'per year'}} Tuition */
/** @typedef {{name:string,coveragePct:number|null,amountCny:number|null,conditions:string,coversDorm:boolean,includeInYear1:boolean}} Award */
/** @typedef {{id:string,key:string,name:string,shortName:string,city:string,province:string,field:string,teachingLanguage:'en'|'zh'|'both'|'unknown',tuition:Tuition,dorm:object,awards:Award[],year1:object,extras:object,conditions:string[],sourceUrl:string,verifiedOn:string,monthsPerYear:number,notes:string}} University */
const records = [
  {
    "id": "hangzhou-dianzi",
    "key": "hdu",
    "name": "Hangzhou Dianzi University",
    "shortName": "HDU",
    "city": "Hangzhou",
    "province": "Zhejiang",
    "field": "Technology, computing, engineering",
    "fields": [
      "tech",
      "business"
    ],
    "teachingLanguage": "unknown",
    "tuition": {
      "min": 18000,
      "max": 20000,
      "currency": "CNY",
      "basis": "per year"
    },
    "dorm": {
      "minAnnual": 5400,
      "maxAnnual": 5400,
      "roomTypes": [
        {
          "label": "Double",
          "annual": 5400
        }
      ]
    },
    "awards": [
      {
        "name": "First Class SONIS",
        "coveragePct": 100,
        "amountCny": null,
        "coversDorm": true,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "Second Class SONIS",
        "coveragePct": 100,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": 600,
      "insurance": 800,
      "residencePermit": 400,
      "medicalCheck": 460
    },
    "conditions": [],
    "sourceUrl": "https://intedu.hdu.edu.cn/intedu_en/2026/0317/c13932a290327/page.htm",
    "links": [
      "https://intedu.hdu.edu.cn/intedu_en/2026/0317/c13932a290327/page.htm"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2026,
    "offers": true,
    "rowFields": "tech business",
    "scholarshipTypes": "full university",
    "calculator": [
      {
        "label": "First Class SONIS (100% tuition + dorm)",
        "roomIndex": -1,
        "awardIndex": 0,
        "basis": "min"
      },
      {
        "label": "Second Class (100% tuition)",
        "roomIndex": 0,
        "awardIndex": 0,
        "basis": "min"
      },
      {
        "label": "Self-funded estimate",
        "roomIndex": 0,
        "basis": "max",
        "awardIndex": null
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Technology, computing, engineering",
        "language": "Confirm with university"
      }
    ]
  },
  {
    "id": "hangzhou-city",
    "key": "hzcu",
    "name": "Hangzhou City University",
    "shortName": "HZCU",
    "city": "Hangzhou",
    "province": "Zhejiang",
    "field": "Undergraduate programs",
    "fields": [
      "tech",
      "business",
      "education",
      "media"
    ],
    "teachingLanguage": "unknown",
    "tuition": {
      "min": 18000,
      "max": 18000,
      "currency": "CNY",
      "basis": "per year"
    },
    "dorm": {
      "minAnnual": 3200,
      "maxAnnual": 3200,
      "roomTypes": [
        {
          "label": "Twin",
          "annual": 3200
        }
      ]
    },
    "awards": [
      {
        "name": "First Prize",
        "coveragePct": 100,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "Second Prize",
        "coveragePct": 70,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": null,
      "insurance": 800,
      "residencePermit": null,
      "medicalCheck": null
    },
    "conditions": [],
    "sourceUrl": "https://english.hzcu.edu.cn/Admission/Undergradute_Degree_Programs.htm",
    "links": [
      "https://english.hzcu.edu.cn/Admission/Undergradute_Degree_Programs.htm",
      "https://english.hzcu.edu.cn/Admission/Scholarship.htm"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "The 2026 international undergraduate notice lists Architecture and Convention and Exhibition Economics and Management as English-taught. Confirm availability for the next intake with the university.",
    "guideYear": 2026,
    "offers": true,
    "rowFields": "tech business education media",
    "scholarshipTypes": "full partial university",
    "calculator": [
      {
        "label": "First Prize (100% tuition waiver)",
        "roomIndex": 0,
        "awardIndex": 0,
        "basis": "min"
      },
      {
        "label": "Second Prize (70% tuition waiver)",
        "roomIndex": 0,
        "basis": "reference",
        "referenceTuition": 18000,
        "awardIndex": 1
      },
      {
        "label": "Self-funded estimate",
        "roomIndex": 0,
        "basis": "min",
        "awardIndex": null
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Architecture",
        "language": "English",
        "durationYears": 5
      },
      {
        "name": "Convention and Exhibition Economics and Management",
        "language": "English",
        "durationYears": 4
      }
    ]
  },
  {
    "id": "zhejiang-gongshang",
    "key": "zjsu",
    "name": "Zhejiang Gongshang University",
    "shortName": "ZJSU",
    "city": "Hangzhou",
    "province": "Zhejiang",
    "field": "Business, finance, economics",
    "fields": [
      "business"
    ],
    "teachingLanguage": "unknown",
    "tuition": {
      "min": 18000,
      "max": 25000,
      "currency": "CNY",
      "basis": "per year"
    },
    "dorm": {
      "minAnnual": 3600,
      "maxAnnual": 7800,
      "roomTypes": [
        {
          "label": "Four-person",
          "annual": 3600
        },
        {
          "label": "Double",
          "annual": 7800
        }
      ]
    },
    "awards": [
      {
        "name": "First Class",
        "coveragePct": 100,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "Second Class",
        "coveragePct": 70,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "Third Class",
        "coveragePct": 40,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": 400,
      "insurance": 800,
      "residencePermit": 400,
      "medicalCheck": 500
    },
    "conditions": [],
    "sourceUrl": "https://sie.zjgsu.edu.cn/gjen/2128/list.htm",
    "links": [
      "https://sie.zjgsu.edu.cn/gjen/2128/list.htm",
      "https://sie.zjgsu.edu.cn/430/list.htm"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2026,
    "offers": true,
    "rowFields": "business",
    "scholarshipTypes": "full partial university",
    "calculator": [
      {
        "label": "First Class (100% tuition waiver)",
        "roomIndex": 0,
        "awardIndex": 0,
        "basis": "min"
      },
      {
        "label": "Second Class (70% tuition waiver)",
        "roomIndex": 0,
        "basis": "reference",
        "referenceTuition": 20000,
        "awardIndex": 1
      },
      {
        "label": "Third Class (40% tuition waiver)",
        "roomIndex": 0,
        "basis": "reference",
        "referenceTuition": 20000,
        "awardIndex": 2
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Business, finance, economics",
        "language": "Confirm with university"
      }
    ]
  },
  {
    "id": "zhejiang-sci-tech",
    "key": "zstu",
    "name": "Zhejiang Sci-Tech University",
    "shortName": "ZSTU",
    "city": "Hangzhou",
    "province": "Zhejiang",
    "field": "Science, engineering, arts",
    "fields": [
      "tech",
      "business",
      "media"
    ],
    "teachingLanguage": "unknown",
    "tuition": {
      "min": 15000,
      "max": 22000,
      "currency": "CNY",
      "basis": "per year",
      "byField": {
        "scienceAndEngineering": 18000
      }
    },
    "dorm": {
      "minAnnual": 5400,
      "maxAnnual": 5400,
      "roomTypes": [
        {
          "label": "Twin",
          "annual": 5400
        }
      ]
    },
    "awards": [
      {
        "name": "Historical 100% waiver",
        "coveragePct": 100,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "Historical 50% reduction",
        "coveragePct": 50,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "Historical 20% reduction",
        "coveragePct": 20,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": 300,
      "insurance": null,
      "residencePermit": null,
      "medicalCheck": null
    },
    "conditions": [],
    "sourceUrl": "https://admission.zstu.edu.cn/upfile/file/2026ZSTUAdmissionBrochure.pdf",
    "links": [
      "https://admission.zstu.edu.cn/upfile/file/2026ZSTUAdmissionBrochure.pdf",
      "https://admission.zstu.edu.cn/En/ApplicationInfo/168?classid=32"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2026,
    "offers": true,
    "rowFields": "tech business media",
    "scholarshipTypes": "full partial university",
    "calculator": [
      {
        "label": "100% tuition waiver",
        "roomIndex": 0,
        "awardIndex": 0,
        "basis": "min"
      },
      {
        "label": "50% tuition reduction",
        "roomIndex": 0,
        "basis": "reference",
        "referenceTuition": 18000,
        "awardIndex": 1
      },
      {
        "label": "20% tuition reduction",
        "roomIndex": 0,
        "basis": "reference",
        "referenceTuition": 18000,
        "awardIndex": 2
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Science, engineering, arts",
        "language": "Confirm with university"
      }
    ]
  },
  {
    "id": "hangzhou-normal",
    "key": "hznu",
    "name": "Hangzhou Normal University",
    "shortName": "HZNU",
    "city": "Hangzhou",
    "province": "Zhejiang",
    "field": "Education, computing, business",
    "fields": [
      "education",
      "tech",
      "business"
    ],
    "teachingLanguage": "unknown",
    "tuition": {
      "min": 18000,
      "max": 25000,
      "currency": "CNY",
      "basis": "per year"
    },
    "dorm": {
      "minAnnual": 7000,
      "maxAnnual": 14000,
      "roomTypes": [
        {
          "label": "Single",
          "annual": 7000
        },
        {
          "label": "Single, upper rate",
          "annual": 14000
        }
      ]
    },
    "awards": [
      {
        "name": "Class A university award",
        "coveragePct": null,
        "amountCny": 20000,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "Class C university award",
        "coveragePct": null,
        "amountCny": 10000,
        "coversDorm": false,
        "includeInYear1": false,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": 400,
      "insurance": 800,
      "residencePermit": 800,
      "medicalCheck": null
    },
    "conditions": [],
    "sourceUrl": "https://gjjyxy.hznu.edu.cn/c/2026-03-04/3176261.shtml",
    "links": [
      "https://gjjyxy.hznu.edu.cn/c/2026-03-04/3176261.shtml",
      "https://gjjyxy.hznu.edu.cn/upload/resources/file/2026/03/04/KA6XO3DBKVXDQPNYEQ5XWQVYK26XQ.pdf",
      "https://gjjyxy.hznu.edu.cn/c/2026-03-04/2960590.shtml"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2026,
    "offers": true,
    "rowFields": "education tech business",
    "scholarshipTypes": "government university full partial",
    "calculator": [
      {
        "label": "Class A university award (up to ¥20,000)",
        "roomIndex": 0,
        "awardIndex": 0,
        "basis": "min"
      },
      {
        "label": "Self-funded estimate",
        "roomIndex": 0,
        "basis": "reference",
        "referenceTuition": 20000,
        "awardIndex": null
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Education, computing, business",
        "language": "Confirm with university"
      }
    ]
  },
  {
    "id": "zhejiang-a-and-f",
    "key": "zafu",
    "name": "Zhejiang A&F University",
    "shortName": "ZAFU",
    "city": "Linan, Hangzhou",
    "province": "Zhejiang",
    "field": "Agriculture, forestry, environment",
    "fields": [
      "agri",
      "tech",
      "business"
    ],
    "teachingLanguage": "en",
    "tuition": {
      "min": 20000,
      "max": 20000,
      "currency": "CNY",
      "basis": "per year"
    },
    "dorm": {
      "minAnnual": 8400,
      "maxAnnual": 18000,
      "roomTypes": [
        {
          "label": "On-campus lower rate",
          "annual": 8400
        },
        {
          "label": "On-campus upper rate",
          "annual": 18000
        }
      ]
    },
    "awards": [
      {
        "name": "Conditional 50% tuition reduction",
        "coveragePct": 50,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Conditional traditional-art sponsorship; annual assessment."
      },
      {
        "name": "Provincial scholarship",
        "coveragePct": null,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": false,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": 600,
      "insurance": 1000,
      "residencePermit": 400,
      "medicalCheck": 714
    },
    "conditions": [
      "Conditional traditional-art sponsorship; annual assessment."
    ],
    "sourceUrl": "https://iec.zafu.edu.cn/info/1008/6736.htm",
    "links": [
      "https://iec.zafu.edu.cn/info/1008/6736.htm",
      "https://iec.zafu.edu.cn/info/1008/5288.htm"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2026,
    "offers": true,
    "rowFields": "agri tech business",
    "scholarshipTypes": "partial university",
    "calculator": [
      {
        "label": "Conditional 50% tuition reduction",
        "roomIndex": 0,
        "basis": "reference",
        "referenceTuition": 20000,
        "awardIndex": 0
      },
      {
        "label": "Self-funded estimate",
        "roomIndex": 0,
        "basis": "min",
        "awardIndex": null
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019,
      "utilitiesMin": 100,
      "utilitiesMax": 250,
      "artThresholdUsd": 50
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "International Economics and Trade",
        "language": "English"
      },
      {
        "name": "Computer Science and Technology",
        "language": "English"
      },
      {
        "name": "Civil Engineering",
        "language": "English"
      },
      {
        "name": "Digital Economy",
        "language": "English"
      },
      {
        "name": "Mechanical Design-Manufacturing and Automation",
        "language": "English"
      },
      {
        "name": "Electronic and Information Engineering",
        "language": "English"
      },
      {
        "name": "Urban and Rural Planning",
        "language": "English"
      },
      {
        "name": "Wood Science and Engineering",
        "language": "English"
      },
      {
        "name": "Forestry",
        "language": "English"
      },
      {
        "name": "Veterinary Medicine",
        "language": "English"
      },
      {
        "name": "Furniture Design and Engineering",
        "language": "English"
      },
      {
        "name": "Accounting",
        "language": "English"
      },
      {
        "name": "Horticulture",
        "language": "English"
      },
      {
        "name": "Tea Science",
        "language": "English"
      }
    ]
  },
  {
    "id": "communication-zhejiang",
    "key": "cuz",
    "name": "Communication University of Zhejiang",
    "shortName": "CUZ",
    "city": "Hangzhou",
    "province": "Zhejiang",
    "field": "Media, journalism, creative arts",
    "fields": [
      "media"
    ],
    "teachingLanguage": "both",
    "tuition": {
      "min": 15000,
      "max": 18000,
      "currency": "CNY",
      "basis": "per year"
    },
    "dorm": {
      "minAnnual": 5400,
      "maxAnnual": 9000,
      "roomTypes": [
        {
          "label": "Four-person",
          "annual": 5400
        },
        {
          "label": "Twin",
          "annual": 9000
        }
      ]
    },
    "awards": [
      {
        "name": "Provincial scholarship",
        "coveragePct": null,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      },
      {
        "name": "University scholarship",
        "coveragePct": null,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": 500,
      "insurance": null,
      "residencePermit": null,
      "medicalCheck": null
    },
    "conditions": [],
    "sourceUrl": "https://sie.cuz.edu.cn/info/1136/5491.htm",
    "links": [
      "https://sie.cuz.edu.cn/info/1136/5491.htm"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2026,
    "offers": true,
    "rowFields": "media",
    "scholarshipTypes": "government university",
    "calculator": [
      {
        "label": "English-taught (before scholarship)",
        "roomIndex": 1,
        "basis": "max",
        "awardIndex": null
      },
      {
        "label": "Chinese-taught (before scholarship)",
        "roomIndex": 0,
        "basis": "min",
        "awardIndex": null
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Chinese-taught programs",
        "language": "Chinese"
      },
      {
        "name": "English-taught programs",
        "language": "English"
      }
    ]
  },
  {
    "id": "southeast",
    "key": "seu",
    "name": "Southeast University",
    "shortName": "SEU",
    "city": "Nanjing",
    "province": "Jiangsu",
    "field": "Engineering, architecture, medicine",
    "fields": [
      "tech"
    ],
    "teachingLanguage": "both",
    "tuition": {
      "min": 16000,
      "max": 50000,
      "currency": "CNY",
      "basis": "per year",
      "byLanguage": {
        "chinese": {
          "min": 16000,
          "max": 20000
        },
        "english": {
          "min": 30000,
          "max": 50000
        }
      }
    },
    "dorm": {
      "minAnnual": 9000,
      "maxAnnual": 9000,
      "roomTypes": [
        {
          "label": "Shared",
          "annual": 9000
        }
      ]
    },
    "awards": [
      {
        "name": "Award not published",
        "coveragePct": null,
        "amountCny": null,
        "coversDorm": false,
        "includeInYear1": true,
        "conditions": "Confirm eligibility and current terms."
      }
    ],
    "extras": {
      "applicationFee": 800,
      "insurance": 800,
      "residencePermit": null,
      "medicalCheck": null
    },
    "conditions": [],
    "sourceUrl": "https://cis.seu.edu.cn/_upload/article/files/d6/b8/8818faaa4567a54a574886f4d74d/39cf1a05-ca81-4809-be8f-da1d642d9c7c.pdf",
    "links": [
      "https://cis.seu.edu.cn/_upload/article/files/d6/b8/8818faaa4567a54a574886f4d74d/39cf1a05-ca81-4809-be8f-da1d642d9c7c.pdf"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2027,
    "offers": true,
    "rowFields": "tech",
    "scholarshipTypes": "",
    "calculator": [
      {
        "label": "Self-funded · lower tuition estimate",
        "roomIndex": 0,
        "basis": "min",
        "awardIndex": null
      },
      {
        "label": "Self-funded · upper tuition estimate",
        "roomIndex": 0,
        "basis": "max",
        "awardIndex": null
      }
    ],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Architecture",
        "language": "Chinese"
      },
      {
        "name": "Architecture",
        "language": "English"
      },
      {
        "name": "Urban Planning",
        "language": "English"
      },
      {
        "name": "Urban Planning",
        "language": "Chinese"
      },
      {
        "name": "Landscape Architecture",
        "language": "Chinese"
      },
      {
        "name": "Mechanical Engineering",
        "language": "Chinese"
      },
      {
        "name": "Energy and Power Engineering",
        "language": "Chinese"
      },
      {
        "name": "Nuclear Engineering and Technology",
        "language": "Chinese"
      },
      {
        "name": "Environment Engineering",
        "language": "Chinese"
      },
      {
        "name": "New Energy Science and Engineering",
        "language": "Chinese"
      },
      {
        "name": "Information Engineering",
        "language": "Chinese"
      },
      {
        "name": "Civil Engineering",
        "language": "Chinese"
      },
      {
        "name": "Civil Engineering",
        "language": "English"
      },
      {
        "name": "Water Supply and Sewerage Engineering",
        "language": "Chinese"
      },
      {
        "name": "Project Management",
        "language": "Chinese"
      },
      {
        "name": "Intelligent Building",
        "language": "Chinese"
      },
      {
        "name": "Engineering Mechanics",
        "language": "Chinese"
      },
      {
        "name": "Electronic Science and Technology",
        "language": "Chinese"
      },
      {
        "name": "Mathematics and Applied Mathematics",
        "language": "Chinese"
      },
      {
        "name": "Information and Computational Science",
        "language": "Chinese"
      },
      {
        "name": "Statistics",
        "language": "Chinese"
      },
      {
        "name": "Automation",
        "language": "Chinese"
      },
      {
        "name": "Robot Engineering",
        "language": "Chinese"
      },
      {
        "name": "Computer Science and Technology",
        "language": "Chinese"
      },
      {
        "name": "Physics",
        "language": "Chinese"
      },
      {
        "name": "Applied Physics",
        "language": "Chinese"
      },
      {
        "name": "Biomedical Engineering",
        "language": "Chinese"
      },
      {
        "name": "Biological Information",
        "language": "Chinese"
      },
      {
        "name": "Intelligent Medical Engineering",
        "language": "Chinese"
      },
      {
        "name": "Material Science and Engineering",
        "language": "Chinese"
      },
      {
        "name": "E-Business",
        "language": "Chinese"
      },
      {
        "name": "Logistics Management",
        "language": "Chinese"
      },
      {
        "name": "Business Administration",
        "language": "Chinese"
      },
      {
        "name": "Accounting",
        "language": "Chinese"
      },
      {
        "name": "International Economics and Trade",
        "language": "Chinese"
      },
      {
        "name": "International Economics and Trade",
        "language": "English"
      },
      {
        "name": "Electronic Engineering and Automation",
        "language": "Chinese"
      },
      {
        "name": "English",
        "language": "Chinese"
      },
      {
        "name": "Japanese",
        "language": "Chinese"
      },
      {
        "name": "Chemistry",
        "language": "Chinese"
      },
      {
        "name": "Chemical Engineering and Technology",
        "language": "Chinese"
      },
      {
        "name": "Pharmaceutical Engineering",
        "language": "Chinese"
      },
      {
        "name": "Transportation Engineering",
        "language": "English"
      },
      {
        "name": "Traffic Engineering",
        "language": "Chinese"
      },
      {
        "name": "Transportation",
        "language": "Chinese"
      },
      {
        "name": "Urban Underground Space Engineering",
        "language": "Chinese"
      },
      {
        "name": "Engineering of Roads, Bridges/Ferries",
        "language": "Chinese"
      },
      {
        "name": "Intelligent Transportation",
        "language": "Chinese"
      },
      {
        "name": "Intelligent Perception Engineering",
        "language": "Chinese"
      },
      {
        "name": "Measuring/Control Technology and Instrumentation",
        "language": "Chinese"
      },
      {
        "name": "Law",
        "language": "Chinese"
      },
      {
        "name": "Preventive Medicine",
        "language": "Chinese"
      },
      {
        "name": "Labor and Social Security",
        "language": "Chinese"
      },
      {
        "name": "Clinical Medicine",
        "language": "English"
      },
      {
        "name": "Clinical Medicine",
        "language": "Chinese"
      },
      {
        "name": "Medical Imaging",
        "language": "Chinese"
      },
      {
        "name": "Politics and Administration",
        "language": "Chinese"
      },
      {
        "name": "Sociology",
        "language": "Chinese"
      },
      {
        "name": "Chinese Literature",
        "language": "Chinese"
      },
      {
        "name": "Tourism Management",
        "language": "Chinese"
      },
      {
        "name": "Philosophy",
        "language": "Chinese"
      },
      {
        "name": "Animation",
        "language": "Chinese"
      },
      {
        "name": "Fine Arts",
        "language": "Chinese"
      }
    ],
    "batches": [
      "November 2026–February 2027",
      "March–May 2027",
      "June 2027"
    ]
  },
  {
    "id": "hohai",
    "key": "hhu",
    "name": "Hohai University",
    "shortName": "HHU",
    "city": "Nanjing",
    "province": "Jiangsu",
    "field": "Water and engineering",
    "fields": [
      "tech"
    ],
    "teachingLanguage": "zh",
    "tuition": {
      "min": null,
      "max": null,
      "currency": "CNY",
      "basis": "per year"
    },
    "dorm": {
      "minAnnual": null,
      "maxAnnual": null,
      "roomTypes": []
    },
    "awards": [],
    "extras": {
      "applicationFee": null,
      "insurance": null,
      "residencePermit": null,
      "medicalCheck": null
    },
    "conditions": [],
    "sourceUrl": "https://cie.hhu.edu.cn/2025/1009/c16489a308219/page.htm",
    "links": [
      "https://cie.hhu.edu.cn/2025/1009/c16489a308219/page.htm"
    ],
    "verifiedOn": "2026-12-18",
    "monthsPerYear": 12,
    "notes": "Confirm current intake terms with the university.",
    "guideYear": 2027,
    "offers": false,
    "rowFields": "",
    "scholarshipTypes": "",
    "calculator": [],
    "facts": {
      "zero": 0,
      "yearIndex": 1,
      "paymentMonths": 6,
      "previousYear": 2026,
      "historicalYear": 2019
    },
    "intakeYear": 2027,
    "programs": [
      {
        "name": "Hydrology and Water Resources Engineering",
        "language": "Chinese"
      },
      {
        "name": "Water Engineering",
        "language": "Chinese"
      },
      {
        "name": "Water Conservancy and Hydropower Engineering",
        "language": "Chinese"
      },
      {
        "name": "Safety Engineering",
        "language": "Chinese"
      },
      {
        "name": "Harbor, Waterway and Coastal Engineering",
        "language": "Chinese"
      },
      {
        "name": "Marine Resources Development Technology",
        "language": "Chinese"
      },
      {
        "name": "Naval Architecture and Ocean Engineering",
        "language": "Chinese"
      },
      {
        "name": "Civil Engineering",
        "language": "Chinese"
      },
      {
        "name": "Traffic Engineering",
        "language": "Chinese"
      },
      {
        "name": "Intelligent Construction",
        "language": "Chinese"
      },
      {
        "name": "Environmental Engineering",
        "language": "Chinese"
      },
      {
        "name": "Environmental Science",
        "language": "Chinese"
      },
      {
        "name": "Water Supply and Drainage Science and Engineering",
        "language": "Chinese"
      },
      {
        "name": "Environmental Eco-Engineering",
        "language": "Chinese"
      },
      {
        "name": "Electrical Engineering and Automation",
        "language": "Chinese"
      },
      {
        "name": "Energy and Power Engineering",
        "language": "Chinese"
      },
      {
        "name": "Computer Science and Technology",
        "language": "Chinese"
      },
      {
        "name": "Software Engineering",
        "language": "Chinese"
      },
      {
        "name": "Engineering Mechanics",
        "language": "Chinese"
      },
      {
        "name": "Applied Physics",
        "language": "Chinese"
      },
      {
        "name": "Geological Engineering",
        "language": "Chinese"
      },
      {
        "name": "Geodesy and Geomatics Engineering",
        "language": "Chinese"
      },
      {
        "name": "Agricultural Water Conservancy Engineering",
        "language": "Chinese"
      },
      {
        "name": "Water and Soil Conservation and Desertification Control",
        "language": "Chinese"
      },
      {
        "name": "Mechanical Engineering",
        "language": "Chinese"
      },
      {
        "name": "Robotics Engineering",
        "language": "Chinese"
      },
      {
        "name": "Intelligent Manufacturing Engineering",
        "language": "Chinese"
      },
      {
        "name": "Communication Engineering",
        "language": "Chinese"
      },
      {
        "name": "Internet of Things Engineering",
        "language": "Chinese"
      },
      {
        "name": "Electronic Information Engineering",
        "language": "Chinese"
      },
      {
        "name": "Intelligent Science and Technology",
        "language": "Chinese"
      },
      {
        "name": "Artificial Intelligence",
        "language": "Chinese"
      },
      {
        "name": "Automation",
        "language": "Chinese"
      },
      {
        "name": "New Energy Science and Engineering",
        "language": "Chinese"
      },
      {
        "name": "Materials Science and Engineering",
        "language": "Chinese"
      },
      {
        "name": "Marine Science",
        "language": "Chinese"
      },
      {
        "name": "Marine Technology",
        "language": "Chinese"
      },
      {
        "name": "Physical Geography and Resource & Environment",
        "language": "Chinese"
      },
      {
        "name": "Geographic Information Science",
        "language": "Chinese"
      },
      {
        "name": "Surveying Engineering",
        "language": "Chinese"
      },
      {
        "name": "Mathematics and Applied Mathematics",
        "language": "Chinese"
      },
      {
        "name": "Information and Computational Science",
        "language": "Chinese"
      },
      {
        "name": "Engineering Management",
        "language": "Chinese"
      },
      {
        "name": "Information Management and Information Systems",
        "language": "Chinese"
      },
      {
        "name": "Accounting",
        "language": "Chinese"
      },
      {
        "name": "Marketing",
        "language": "Chinese"
      },
      {
        "name": "Human Resources Management",
        "language": "Chinese"
      },
      {
        "name": "Big Data Management and Application",
        "language": "Chinese"
      },
      {
        "name": "Financial Engineering",
        "language": "Chinese"
      },
      {
        "name": "Labor and Social Security",
        "language": "Chinese"
      },
      {
        "name": "Sociology",
        "language": "Chinese"
      },
      {
        "name": "Law",
        "language": "Chinese"
      },
      {
        "name": "Ideological and Political Education",
        "language": "Chinese"
      },
      {
        "name": "English",
        "language": "Chinese"
      }
    ]
  }
];
function discountedTuition(tuition, award) {
  if (!award) return tuition;
  return Math.max(0, tuition - (award.coveragePct != null ? tuition * award.coveragePct / 100 : (award.amountCny || 0)));
}
function deriveUniversity(record) {
  const { tuition, dorm, awards } = record;
  const before = tuition.min == null || dorm.minAnnual == null ? null : {
    min: tuition.min + dorm.minAnnual, max: tuition.max + dorm.maxAnnual,
    highestTuitionCheapestRoom: tuition.max + dorm.minAnnual, lowestTuitionHighestRoom: tuition.min + dorm.maxAnnual
  };
  const scenarios = awards.filter(a => a.includeInYear1 && (a.coveragePct != null || a.amountCny != null)).flatMap(a =>
    [tuition.min, tuition.max].flatMap(t => dorm.roomTypes.map(r => discountedTuition(t, a) + (a.coversDorm ? 0 : r.annual)))
  );
  const after = scenarios.length ? { min: Math.min(...scenarios), max: Math.max(...scenarios) } : null;
  record.year1 = { before, after };
  record.tierCosts = awards.map(a => {
    if (tuition.min == null || dorm.minAnnual == null || (a.coveragePct == null && a.amountCny == null)) return null;
    return { min:discountedTuition(tuition.min,a)+(a.coversDorm?0:dorm.minAnnual),
      max:discountedTuition(tuition.max,a)+(a.coversDorm?0:dorm.maxAnnual) };
  });
  record.remainingTuitionMax = tuition.max == null || !awards.length ? null : discountedTuition(tuition.max, awards[0]);
  record.monthlyMin = dorm.minAnnual == null ? null : dorm.minAnnual / record.monthsPerYear;
  record.monthlyMax = dorm.maxAnnual == null ? null : dorm.maxAnnual / record.monthsPerYear;
  record.totalExtras = Object.values(record.extras).reduce((sum,n) => sum + (n || 0), 0);
  record.roundedExtras = Math.round(record.totalExtras / 100) * 100;
  record.calculator = record.calculator.map(t => {
    const basis = t.basis === 'reference' ? t.referenceTuition : tuition[t.basis];
    const award = t.awardIndex == null ? null : awards[t.awardIndex];
    return { label:t.label, tuition:discountedTuition(basis, award), dorm:t.roomIndex < 0 ? 0 : dorm.roomTypes[t.roomIndex].annual, listTuition:basis, listDorm:t.roomIndex < 0 ? dorm.minAnnual : dorm.roomTypes[t.roomIndex].annual };
  });
  return record;
}
const siteFacts = {
  "intake": 2027,
  "previousIntake": 2026,
  "nextIntake": 2028,
  "cnyPerUsd": 7.1,
  "intakeLabel": "2026–27",
  "documentValidityMonths": 6,
  "zmwPerCny": 3.8,
  "beijingStipendMin": 1500,
  "beijingStipendMax": 3000,
  "cscMastersStipend": 3000,
  "cscPhdStipend": 3500,
  "typicalApplicationFee": 800,
  "applicationFeeMin": 300,
  "applicationFeeMax": 800,
  "budgets": [
    6000,
    15000,
    30000
  ],
  "livingStyles": [
    1500,
    2000,
    2800
  ],
  "cityCosts": [
    [
      1000,
      1600,
      300,
      500,
      1500,
      2500
    ],
    [
      900,
      1500,
      250,
      450,
      1300,
      2200
    ]
  ],
  "timeline": [
    "Mid-September 2026",
    "Oct 2026 – Feb 2027",
    "From March 2027"
  ],
  "cscWindow": "Nov–Feb",
  "scholarshipNames": [
    "Chinese Government Scholarship",
    "Beijing Municipal Scholarship",
    "Tsinghua University Scholarship"
  ]
};
const rawRecords = records;
const universities = structuredClone(records).map(deriveUniversity);
if (typeof module !== 'undefined' && module.exports) module.exports = { universities, rawRecords, siteFacts, discountedTuition };
if (typeof globalThis !== 'undefined') globalThis.ChimwemweData = { universities, siteFacts, discountedTuition };
