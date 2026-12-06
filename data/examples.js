/* 真题例句：每类模板绑一个真题锚点，把 {{占位符}} 换成那一年具体的内容。
 * fill 里缺哪个槽，这句就不出例句（宁可没有，也不给半截句子）。
 * 图表类数字是示意，答题时要照抄图上真实的数。 */
window.EG = {
  "d-open-single": {
    tag: "2002 英一 · 文化「火锅」",
    fill: {
      scene: "a group of people sit around a steaming hotpot filled with cultural symbols from both China and the West",
      caption: "Cultures National and International"
    }
  },
  "d-open-two-contrast": {
    tag: "2003 英一 · 温室花朵",
    fill: {
      first: "a flower in a greenhouse is carefully sheltered under a glass cover, safe from wind and rain",
      second: "the same flower, once the cover is removed, withers the moment a light drizzle falls",
      caption: "温室花朵经不起风雨"
    }
  },
  "d-open-two-same": {
    tag: "2006 英一 · 偶像崇拜",
    fill: {
      theme: "blind idol worship among young people",
      first: "a teenage fan has the name of her favourite singer painted across her face",
      second: "a young man has spent a fortune on plastic surgery in order to look like his idol"
    }
  },
  "d-body-personal": {
    tag: "2019 英一 · 登山与坚持",
    fill: { theme: "perseverance" }
  },
  "d-body-social-neg": {
    tag: "2015 英一 · 手机时代的聚会",
    fill: {
      theme: "excessive dependence on mobile phones",
      duty: "remind the young of the value of face-to-face communication",
      subject: "the younger generation"
    }
  },
  "d-body-social-pos": {
    tag: "2023 英一 · 乡村龙舟与传统文化",
    fill: {
      theme: "the revival of traditional cultural activities",
      reason1: "the government has included traditional festivals in public cultural services, which has brought such activities back to ordinary people's lives",
      reason2: "young people are increasingly willing to experience traditional culture in person rather than merely watching it on screens",
      subject: "the public"
    }
  },
  "c-open-dynamic": {
    tag: "2025 英一 · 耐用消费品拥有量",
    note: "数字为示意，答题时照抄图表里的真实数据。",
    fill: {
      theme: "the ownership of durable consumer goods among Chinese households",
      y1: "2014",
      y2: "2023",
      item1: "air conditioners owned per hundred households",
      item2: "washing machines",
      item3: "refrigerators"
    },
    fillAt: {
      1: { item1: "air conditioners owned per hundred households", d1: "30.6", d2: "145.9" },
      2: { item2: "washing machines owned per hundred households", d1: "70.4", d2: "98.5" },
      3: { item3: "refrigerators owned per hundred households", d1: "85.5", d2: "103.4" }
    }
  },
  "c-open-static": {
    tag: "图表示例 · 静态图",
    note: "数据为示意，用来说明句式；考试时换成图上真实的数字。",
    fill: {
      theme: "the popularity of various AI writing functions",
      item1: "drafting assignments",
      item2: "checking grammar",
      items: "translation and entertainment",
      d1: "62%",
      d2: "21%",
      d3: "12% and 5%"
    }
  },
  "c-open-dyn-static": {
    tag: "2026 英一 · 养老机器人",
    note: "第一张图的数字为示意；第二张图的占比取自真题。",
    fill: {
      theme: "the number of elderly-care robots put into use in China",
      y1: "2019",
      y2: "2025",
      item1: "service robots in nursing homes",
      item2: "home monitoring devices",
      d1: "1.2",
      d2: "8.6",
      d3: "0.8",
      d4: "5.4",
      theme2: "the public's main concerns",
      item3: "safety",
      item4: "price",
      d5: "46.3%",
      d6: "24.9%"
    }
  },
  "c-open-dyn-dyn": {
    tag: "图表示例 · 双动态图",
    note: "数字为示意，用来说明句式。",
    fill: {
      theme1: "online shopping among rural residents",
      theme2: "in-store shopping in rural areas",
      y1: "2015",
      y2: "2024",
      item1: "online orders",
      item2: "in-store purchases",
      d1: "8",
      d2: "62",
      d3: "55",
      d4: "38"
    }
  },
  "c-open-static-static": {
    tag: "2026 英一 · 养老机器人",
    fill: {
      theme1: "the public's acceptance of elderly-care robots",
      theme2: "the public's major concerns",
      item1: "full acceptance",
      item2: "partial acceptance",
      item3: "safety",
      item4: "price",
      d1: "39.3%",
      d2: "32.8%",
      d3: "46.3%",
      d4: "24.9%"
    }
  },
  "c-open-pic-dyn": {
    tag: "2024 英一 · 公园与全民健身",
    fill: {
      scene: "a young man is jogging along a path in an urban park while an elderly couple practise tai chi nearby",
      theme: "the number of parks in the city",
      y1: "2014",
      y2: "2023",
      d1: "406",
      d2: "607"
    }
  },
  "c-open-pic-static": {
    tag: "2024 英一 · 公园与全民健身",
    note: "占比为示意，用来说明句式。",
    fill: {
      scene: "a young man is jogging along a path in an urban park while an elderly couple practise tai chi nearby",
      theme: "the purposes of visiting city parks",
      item1: "exercise",
      item2: "relaxation",
      d1: "52%",
      d2: "28%"
    }
  },
  "c-body": {
    tag: "2024 英一 · 公园与全民健身",
    fill: {
      reason1: "people now attach far greater importance to health than before",
      reason2: "the government has built more parks and fitness facilities within walking distance of residential areas",
      subject: "the public"
    }
  },
  "c-end-positive": {
    tag: "2024 英一 · 公园与全民健身",
    fill: { theme: "the growing enthusiasm for fitness among urban residents" }
  },
  "c-end-neutral": {
    tag: "2026 英一 · 养老机器人",
    fill: {
      theme: "the acceptance of elderly-care robots is rising steadily",
      problem: "data privacy and safety"
    }
  },
  "l-open-stranger": {
    tag: "2018 英一 · 邀请信",
    fill: {
      self: "Li Ming",
      identity: "a student in charge of the graduation ceremony of our university",
      purpose: "invite you to deliver a speech at our graduation ceremony",
      action1: "confirm the detailed schedule with you",
      action2: "answer whatever questions you may have"
    }
  },
  "l-open-acquaintance": {
    tag: "2012 英一 · 建议信",
    fill: {
      news: "you have been admitted to our university as an exchange student",
      purpose: "offer you some practical advice on campus life"
    },
    fillAt: {
      1: {
        news: "the group meeting has to be postponed to next Friday",
        purpose: "apologize for the change and explain the reason"
      }
    }
  },
  "l-open-notice": {
    tag: "2010 英一 · 通知",
    fill: {
      event: "a volunteer recruitment programme for an international conference",
      purpose: "inform you of the requirements and the application procedure"
    }
  }
};
