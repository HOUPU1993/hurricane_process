// Motivation framework (6 mechanisms) and the 41-paper bibliography.
// Generated from the hurricane-motivation site content (content/*.js).
// sign: '+' raises evacuation, '-' lowers it, '±' mixed, '?' unclear, '' not yet coded.
// cites: { refKey: signs found for that paper on this node ('+', '-', '0' = not significant) }
window.FRAMEWORK = {
 "mechs": [
  {
   "code": "M1",
   "short": "Hurricane experience",
   "title": "Hurricane Experience-driven Motivation",
   "sign": "-",
   "cites": {
    "pham2020": "",
    "huang2016": ""
   },
   "children": [
    {
     "label": "House preparation",
     "sign": "-",
     "cites": {
      "peacock2003": "-",
      "hasan2012": "-",
      "rincon2001": "0"
     },
     "children": []
    },
    {
     "label": "False alarms → trust",
     "sign": "-",
     "cites": {
      "rigos2019": "-",
      "huang2016": "0",
      "dowcutter1998": "0"
     },
     "children": []
    },
    {
     "label": "Family evacuation plan",
     "sign": "+",
     "cites": {
      "halim2021": "+",
      "horney2008": "+",
      "lazo2015": "+"
     },
     "children": []
    },
    {
     "label": "Optimistic bias",
     "sign": "-",
     "cites": {
      "dillon2011": "-",
      "eisenman2007": "-",
      "kates1962": "-"
     },
     "children": []
    }
   ]
  },
  {
   "code": "M2",
   "short": "Property attachment",
   "title": "Property-Attachment Related Motivation",
   "sign": "±",
   "cites": {
    "solis2009": "",
    "karaye2019": "",
    "tanim2022": ""
   },
   "children": [
    {
     "label": "Financial ties to property",
     "sign": "-",
     "cites": {
      "wilmot2013": "-",
      "weller2016": "-"
     },
     "children": [
      {
       "label": "Mortgage status",
       "sign": "",
       "cites": {},
       "children": [
        {
         "label": "Mortgage-free",
         "sign": "±",
         "cites": {},
         "children": [
          {
           "label": "Paid off",
           "sign": "-",
           "cites": {},
           "children": []
          },
          {
           "label": "Cash purchase",
           "sign": "+",
           "cites": {},
           "children": []
          }
         ]
        },
        {
         "label": "Active mortgage",
         "sign": "-",
         "cites": {},
         "children": [
          {
           "label": "Positive equity",
           "sign": "-",
           "cites": {
            "liao2026": "-"
           },
           "children": []
          },
          {
           "label": "Negative equity",
           "sign": "-",
           "cites": {
            "liao2026": "-",
            "kousky2020": "-"
           },
           "children": []
          }
         ]
        }
       ]
      },
      {
       "label": "Flood insurance",
       "sign": "-",
       "cites": {
        "karaye2019": "-",
        "botzen2019": "-"
       },
       "children": []
      }
     ]
    },
    {
     "label": "House characteristics",
     "sign": "±",
     "cites": {},
     "children": [
      {
       "label": "Building code / condition",
       "sign": "+",
       "cites": {
        "fippinger2024": "+",
        "nahb2019": "+"
       },
       "children": [
        {
         "label": "Built before 1974",
         "sign": "+",
         "cites": {},
         "children": []
        },
        {
         "label": "Built 1974–1994",
         "sign": "",
         "cites": {},
         "children": []
        },
        {
         "label": "Built 1994–2002",
         "sign": "",
         "cites": {},
         "children": []
        },
        {
         "label": "Built after 2002",
         "sign": "",
         "cites": {},
         "children": []
        }
       ]
      },
      {
       "label": "Building type",
       "sign": "",
       "cites": {},
       "children": [
        {
         "label": "Mobile home",
         "sign": "+",
         "cites": {
          "solis2009": "+",
          "karaye2019": "+",
          "tanim2022": "+"
         },
         "children": []
        },
        {
         "label": "Single-family",
         "sign": "?",
         "cites": {},
         "children": []
        },
        {
         "label": "Multi-family",
         "sign": "?",
         "cites": {},
         "children": []
        },
        {
         "label": "Apartment",
         "sign": "?",
         "cites": {},
         "children": []
        }
       ]
      },
      {
       "label": "Building location",
       "sign": "+",
       "cites": {},
       "children": [
        {
         "label": "Official evacuation zone",
         "sign": "+",
         "cites": {
          "stein2010": "+"
         },
         "children": []
        },
        {
         "label": "FEMA flood zone",
         "sign": "+",
         "cites": {
          "solis2009": "+"
         },
         "children": []
        },
        {
         "label": "Low-lying area",
         "sign": "+",
         "cites": {},
         "children": []
        }
       ]
      },
      {
       "label": "Structural protection",
       "sign": "-",
       "cites": {},
       "children": [
        {
         "label": "Window protection (wind)",
         "sign": "-",
         "cites": {
          "hasan2012": "-"
         },
         "children": []
        },
        {
         "label": "Roof protection (wind)",
         "sign": "-",
         "cites": {},
         "children": []
        },
        {
         "label": "Foundation (flood)",
         "sign": "",
         "cites": {},
         "children": [
          {
           "label": "Median foundation height",
           "sign": "-",
           "cites": {},
           "children": []
          },
          {
           "label": "Foundation type shares",
           "sign": "?",
           "cites": {},
           "children": []
          }
         ]
        }
       ]
      }
     ]
    }
   ]
  },
  {
   "code": "M3",
   "short": "Emotional attachment",
   "title": "Emotion-Attachment-Related Motivation",
   "sign": "-",
   "cites": {
    "dimasso2019": "",
    "thompson2017": "",
    "horney2010a": "",
    "collins2017": ""
   },
   "children": [
    {
     "label": "Attachment to home / community",
     "sign": "-",
     "cites": {},
     "children": [
      {
       "label": "Tenure length",
       "sign": "-",
       "cites": {
        "dimasso2019": "-",
        "thomas2016": "-",
        "thompson2017": "-"
       },
       "children": []
      }
     ]
    },
    {
     "label": "Attachment to community",
     "sign": "±",
     "cites": {},
     "children": [
      {
       "label": "Neighborhood cohesion",
       "sign": "±",
       "cites": {
        "horney2010a": "-",
        "collins2017": "-",
        "sadri2017": "+"
       },
       "children": []
      }
     ]
    }
   ]
  },
  {
   "code": "M4",
   "short": "Risk assessment",
   "title": "Self-Risk Assessment Motivation",
   "sign": "+",
   "cites": {
    "huang2016": "",
    "morss2016": "",
    "pham2020": "",
    "horney2010b": ""
   },
   "children": [
    {
     "label": "Risk exposure by stage",
     "sign": "±",
     "cites": {},
     "children": [
      {
       "label": "Before: perceived risk",
       "sign": "±",
       "cites": {},
       "children": [
        {
         "label": "Distance to predicted storm",
         "sign": "-",
         "cites": {},
         "children": []
        },
        {
         "label": "Historical flooding frequency",
         "sign": "+",
         "cites": {
          "horney2010b": "0"
         },
         "children": []
        }
       ]
      },
      {
       "label": "During: actual exposure",
       "sign": "-",
       "cites": {},
       "children": [
        {
         "label": "Distance to actual storm",
         "sign": "-",
         "cites": {},
         "children": []
        }
       ]
      },
      {
       "label": "After: impacts at home",
       "sign": "+",
       "cites": {
        "shen2024": "+"
       },
       "children": [
        {
         "label": "Actual flooding",
         "sign": "+",
         "cites": {
          "hong2021": "+"
         },
         "children": []
        },
        {
         "label": "House damage",
         "sign": "+",
         "cites": {
          "shen2024": "+"
         },
         "children": [
          {
           "label": "Home damage",
           "sign": "+",
           "cites": {},
           "children": []
          },
          {
           "label": "Foundation damage",
           "sign": "+",
           "cites": {},
           "children": []
          },
          {
           "label": "Flood damage",
           "sign": "+",
           "cites": {},
           "children": []
          },
          {
           "label": "Roof damage",
           "sign": "+",
           "cites": {},
           "children": []
          },
          {
           "label": "Destroyed",
           "sign": "+",
           "cites": {},
           "children": []
          }
         ]
        },
        {
         "label": "Power outage",
         "sign": "+",
         "cites": {
          "shen2024": "+",
          "lamadrid2025": "+"
         },
         "children": []
        }
       ]
      }
     ]
    },
    {
     "label": "Risk communication",
     "sign": "",
     "cites": {},
     "children": [
      {
       "label": "Official warning",
       "sign": "",
       "cites": {},
       "children": [
        {
         "label": "Type (mandatory)",
         "sign": "",
         "cites": {},
         "children": []
        },
        {
         "label": "Timing",
         "sign": "",
         "cites": {
          "liu2025": "?",
          "pham2020": "?"
         },
         "children": []
        },
        {
         "label": "Warning delivery",
         "sign": "",
         "cites": {},
         "children": []
        }
       ]
      },
      {
       "label": "Risk training",
       "sign": "",
       "cites": {},
       "children": []
      }
     ]
    }
   ]
  },
  {
   "code": "M5",
   "short": "Social influence",
   "title": "Socially Influenced Motivation",
   "sign": "+",
   "cites": {
    "huang2016": "",
    "collins2018": "",
    "na2022": ""
   },
   "children": [
    {
     "label": "Peer evacuation influence",
     "sign": "+",
     "cites": {
      "huang2016": "+"
     },
     "children": []
    },
    {
     "label": "Interregional connections",
     "sign": "+",
     "cites": {
      "collins2018": "+",
      "na2022": "+"
     },
     "children": [
      {
       "label": "Commuting ties (LODES)",
       "sign": "+",
       "cites": {},
       "children": []
      },
      {
       "label": "Friendship ties (Meta SCI)",
       "sign": "+",
       "cites": {},
       "children": []
      }
     ]
    }
   ]
  },
  {
   "code": "M6",
   "short": "Other constraints",
   "title": "Other Reason-driven Motivation",
   "sign": "?",
   "cites": {},
   "children": [
    {
     "label": "Traffic congestion",
     "sign": "",
     "cites": {
      "rincon2001": "?"
     },
     "children": []
    }
   ]
  }
 ],
 "refs": [
  {
   "key": "anand2024",
   "label": "Anand et al. (2024)",
   "title": "HEvOD: A database of hurricane evacuation orders in the United States",
   "year": 2024
  },
  {
   "key": "bailey2018",
   "label": "Bailey et al. (2018)",
   "title": "Social connectedness: Measurement, determinants, and effects",
   "year": 2018
  },
  {
   "key": "botzen2019",
   "label": "Botzen et al. (2019)",
   "title": "Protecting against disaster risks: Why insurance and prevention may be complements",
   "year": 2019
  },
  {
   "key": "collins2017",
   "label": "Collins et al. (2017)",
   "title": "Evacuation decision-making during Hurricane Matthew: An assessment of the effects of social connections",
   "year": 2017
  },
  {
   "key": "collins2018",
   "label": "Collins et al. (2018)",
   "title": "The effects of social connections on evacuation decision making during Hurricane Irma",
   "year": 2018
  },
  {
   "key": "dimasso2019",
   "label": "Di Masso et al. (2019)",
   "title": "Between fixities and flows: Navigating place attachments in an increasingly mobile world",
   "year": 2019
  },
  {
   "key": "dillon2011",
   "label": "Dillon et al. (2011)",
   "title": "Why near-miss events can decrease an individual’s protective response to hurricanes",
   "year": 2011
  },
  {
   "key": "dowcutter1998",
   "label": "Dow & Cutter (1998)",
   "title": "Crying wolf: Repeat responses to hurricane evacuation orders",
   "year": 1998
  },
  {
   "key": "eisenman2007",
   "label": "Eisenman et al. (2007)",
   "title": "Disaster planning and risk communication with vulnerable communities: Lessons from Hurricane Katrina",
   "year": 2007
  },
  {
   "key": "fippinger2024",
   "label": "Fippinger (2024)",
   "title": "Hurricane Ian in Florida: A mitigation success story for building codes",
   "year": 2024
  },
  {
   "key": "halim2021",
   "label": "Halim et al. (2021)",
   "title": "Household evacuation planning and preparation for future hurricanes: Role of utility service disruptions",
   "year": 2021
  },
  {
   "key": "hasan2012",
   "label": "Hasan et al. (2012)",
   "title": "Transferability of hurricane evacuation choice model: Joint model estimation combining multiple data sources",
   "year": 2012
  },
  {
   "key": "hong2021",
   "label": "Hong et al. (2021)",
   "title": "Measuring inequality in community resilience to natural disasters using large-scale mobility data",
   "year": 2021
  },
  {
   "key": "horney2008",
   "label": "Horney et al. (2008)",
   "title": "Factors associated with hurricane preparedness: Results of a pre-hurricane assessment",
   "year": 2008
  },
  {
   "key": "horney2010a",
   "label": "Horney et al. (2010a)",
   "title": "Factors associated with evacuation from Hurricane Isabel in North Carolina, 2003",
   "year": 2010
  },
  {
   "key": "horney2010b",
   "label": "Horney et al. (2010b)",
   "title": "Individual actual or perceived property flood risk: Did it predict evacuation from Hurricane Isabel in North Carolina, 2003?",
   "year": 2010
  },
  {
   "key": "huang2016",
   "label": "Huang et al. (2016)",
   "title": "Who leaves and who stays? A review and statistical meta-analysis of hurricane evacuation studies",
   "year": 2016
  },
  {
   "key": "karaye2019",
   "label": "Karaye et al. (2019)",
   "title": "Determinants of hurricane evacuation from a large representative sample of the U.S. Gulf Coast",
   "year": 2019
  },
  {
   "key": "kates1962",
   "label": "Kates (1962)",
   "title": "Hazard and choice perception in flood plain management",
   "year": 1962
  },
  {
   "key": "kousky2020",
   "label": "Kousky et al. (2020)",
   "title": "Flood damage and mortgage credit risk: A case study of Hurricane Harvey",
   "year": 2020
  },
  {
   "key": "lamadrid2025",
   "label": "Lamadrid et al. (2025)",
   "title": "Household evacuation decisions and relationship to infrastructure disruption using evidence from Hurricane Irma",
   "year": 2025
  },
  {
   "key": "lazo2015",
   "label": "Lazo et al. (2015)",
   "title": "Factors affecting hurricane evacuation intentions",
   "year": 2015
  },
  {
   "key": "liao2026",
   "label": "Liao & Mulder (2026)",
   "title": "What’s at stake? Understanding the role of home equity in flood insurance demand",
   "year": 2026
  },
  {
   "key": "liu2025",
   "label": "Liu et al. (2025)",
   "title": "Hurricane evacuation analysis with large-scale mobile device location data during Hurricane Ian",
   "year": 2025
  },
  {
   "key": "morss2016",
   "label": "Morss et al. (2016)",
   "title": "Understanding public hurricane evacuation decisions and responses to forecast and warning messages",
   "year": 2016
  },
  {
   "key": "nahb2019",
   "label": "NAHB (2019)",
   "title": "Damage assessment from Hurricanes Harvey and Irma: Results—Florida",
   "year": 2019
  },
  {
   "key": "na2022",
   "label": "Na & Grace (2022)",
   "title": "Influence of social networks and opportunities for social support on evacuation destination decision-making",
   "year": 2022
  },
  {
   "key": "peacock2003",
   "label": "Peacock (2003)",
   "title": "Hurricane mitigation status and factors influencing mitigation status among Florida’s single-family homeowners",
   "year": 2003
  },
  {
   "key": "pham2020",
   "label": "Pham et al. (2020)",
   "title": "Evacuation departure timing during Hurricane Matthew",
   "year": 2020
  },
  {
   "key": "rigos2019",
   "label": "Rigos et al. (2019)",
   "title": "The cry wolf effect in evacuation: A game-theoretic approach",
   "year": 2019
  },
  {
   "key": "rincon2001",
   "label": "Rincon et al. (2001)",
   "title": "Effect of previous experience of a hurricane on preparedness for future hurricanes",
   "year": 2001
  },
  {
   "key": "roman2018",
   "label": "Román et al. (2018)",
   "title": "NASA’s Black Marble nighttime lights product suite",
   "year": 2018
  },
  {
   "key": "sadri2017",
   "label": "Sadri et al. (2017)",
   "title": "Modeling joint evacuation decisions in social networks: The case of Hurricane Sandy",
   "year": 2017
  },
  {
   "key": "shen2024",
   "label": "Shen et al. (2024)",
   "title": "Estimating pre-impact and post-impact evacuation behaviors – An empirical study of Hurricane Ida in coastal Louisiana and Mississippi",
   "year": 2024
  },
  {
   "key": "solis2009",
   "label": "Solís et al. (2009)",
   "title": "Determinants of household hurricane evacuation choice in Florida",
   "year": 2009
  },
  {
   "key": "stein2010",
   "label": "Stein et al. (2010)",
   "title": "Who evacuates when hurricanes approach? The role of risk, information, and location",
   "year": 2010
  },
  {
   "key": "tanim2022",
   "label": "Tanim et al. (2022)",
   "title": "Predictors of hurricane evacuation decisions: A meta-analysis",
   "year": 2022
  },
  {
   "key": "thomas2016",
   "label": "Thomas et al. (2016)",
   "title": "Modelling the duration of residence and plans for future residential relocation: A multilevel analysis",
   "year": 2016
  },
  {
   "key": "thompson2017",
   "label": "Thompson et al. (2017)",
   "title": "Evacuation from natural disasters: A systematic review of the literature",
   "year": 2017
  },
  {
   "key": "weller2016",
   "label": "Weller et al. (2016)",
   "title": "Should I stay or should I go? Response to the Hurricane Ike evacuation order on the Texas Gulf Coast",
   "year": 2016
  },
  {
   "key": "wilmot2013",
   "label": "Wilmot & Gudishala (2013)",
   "title": "Development of a time-dependent hurricane evacuation model for the New Orleans area",
   "year": 2013
  }
 ]
};
