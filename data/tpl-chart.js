window.TPL_CHART = [
  {
    id: "c-open-dynamic",
    type: "chart",
    section: "opening",
    title: "① 动态图",
    when: "单张图，展示某事物随年份上升或下降",
    sentences: [
      {
        en: "The chart illustrates the significant changes in {{theme}} from {{y1}} to {{y2}}.",
        zh: "这幅图展示了从{{年份一}}到{{年份二}}之间{{主题词}}的显著变化。"
      },
      {
        en: "Specifically, the number of {{item1}} climbed from {{d1}} to {{d2}}.",
        zh: "具体而言，{{主题词一}}的数量从{{数据一}}攀升至{{数据二}}。",
        tips: "上升用 climb / rise / surge，下降用 plunge / drop / decline，别通篇 increase。"
      },
      {
        en: "The number of {{item2}} followed a similar upward trend, rising from {{d1}} to {{d2}}.",
        zh: "{{主题词二}}的数量呈现出相似的上升趋势，从{{数据一}}上升至{{数据二}}。"
      },
      {
        en: "By contrast, the figure for {{item3}} remained relatively stable, with only a marginal increase from {{d1}} to {{d2}}.",
        zh: "相比之下，{{主题词三}}的数据基本保持稳定，仅从{{数据一}}小幅增长至{{数据二}}。",
        tips: "没有稳定项就删掉这句，别硬凑。"
      }
    ]
  },
  {
    id: "c-open-static",
    type: "chart",
    section: "opening",
    title: "② 静态图",
    when: "单一时间点的构成、占比、排名",
    sentences: [
      {
        en: "The chart illustrates the striking contrast in {{theme}} among different categories.",
        zh: "这幅图展示了不同类别之间{{主题词}}的鲜明对比。"
      },
      {
        en: "Specifically, {{item1}} accounts for {{d1}}, representing the largest share among all categories.",
        zh: "具体而言，{{类别一}}占比{{数据一}}，是所有类别中最高的。"
      },
      {
        en: "This is followed by {{item2}} at {{d2}}.",
        zh: "紧随其后的是{{类别二}}，占比{{数据二}}。"
      },
      {
        en: "Other categories such as {{items}} account for {{d3}} respectively.",
        zh: "其他类别如{{类别三}}，分别占比{{数据三}}。"
      }
    ]
  },
  {
    id: "c-open-dyn-static",
    type: "chart",
    section: "opening",
    title: "③ 动态图＋静态图",
    when: "一张看变化，一张看构成",
    sentences: [
      {
        en: "The first chart illustrates the significant changes in {{theme}} from {{y1}} to {{y2}}: the number of {{item1}} climbed from {{d1}} to {{d2}}, and the corresponding figure for {{item2}} rose from {{d3}} to {{d4}}.",
        zh: "第一幅图展示了从{{年份一}}到{{年份二}}之间{{主题词}}的显著变化：{{主题词一}}的数量从{{数据一}}攀升至{{数据二}}，{{主题词二}}的相应数据则从{{数据三}}上升至{{数据四}}。"
      },
      {
        en: "The second chart illustrates the striking contrast in {{theme2}}: {{item3}} accounts for {{d5}}, while {{item4}} constitutes {{d6}}.",
        zh: "第二幅图展示了{{主题词二}}的鲜明对比：{{类别三}}占比{{数据五}}，而{{类别四}}占比{{数据六}}。"
      }
    ]
  },
  {
    id: "c-open-dyn-dyn",
    type: "chart",
    section: "opening",
    title: "④ 动态图＋动态图",
    when: "两张图都讲变化",
    sentences: [
      {
        en: "The two charts respectively illustrate the significant changes in {{theme1}} and {{theme2}} from {{y1}} to {{y2}}.",
        zh: "这两幅图分别展示了从{{年份一}}到{{年份二}}之间{{主题词一}}和{{主题词二}}的显著变化。"
      },
      {
        en: "In the first chart, the number of {{item1}} climbed from {{d1}} to {{d2}}.",
        zh: "在第一幅图中，{{主题词一}}的数量从{{数据一}}攀升至{{数据二}}。"
      },
      {
        en: "In the second chart, the number of {{item2}} followed a downward trend, falling from {{d3}} to {{d4}}.",
        zh: "在第二幅图中，{{主题词二}}的数量呈现下降趋势，从{{数据三}}下降至{{数据四}}。"
      }
    ]
  },
  {
    id: "c-open-static-static",
    type: "chart",
    section: "opening",
    title: "⑤ 静态图＋静态图",
    when: "两张图都是构成对比",
    sentences: [
      {
        en: "The two charts respectively present statistical information on {{theme1}} and {{theme2}}.",
        zh: "这两幅图分别展示了{{主题词一}}以及{{主题词二}}的统计情况。"
      },
      {
        en: "In the first chart, {{item1}} accounts for {{d1}}, while {{item2}} constitutes {{d2}}.",
        zh: "在第一幅图中，{{类别一}}占比{{数据一}}，{{类别二}}则占比{{数据二}}。"
      },
      {
        en: "In the second chart, {{item3}} accounts for {{d3}}, compared with {{d4}} for {{item4}}.",
        zh: "在第二幅图中，{{类别三}}占比{{数据三}}，而{{类别四}}为{{数据四}}。"
      }
    ]
  },
  {
    id: "c-open-pic-dyn",
    type: "chart",
    section: "opening",
    title: "⑥ 图画＋动态图",
    when: "左图画，右图表，图表看变化（2024 英一这类）",
    sentences: [
      {
        en: "The picture vividly illustrates a scene that carries profound implications, in which {{scene}}.",
        zh: "图画生动地展示了一个具有深刻含义的场景，其中{{描述图画}}。"
      },
      {
        en: "The chart on the right demonstrates the significant changes in {{theme}} from {{y1}} to {{y2}}, with its number climbing from {{d1}} to {{d2}}.",
        zh: "右边的图表则展现了从{{年份一}}到{{年份二}}之间{{主题词}}的显著变化，其数量从{{数据一}}攀升至{{数据二}}。"
      }
    ]
  },
  {
    id: "c-open-pic-static",
    type: "chart",
    section: "opening",
    title: "⑦ 图画＋静态图",
    when: "左图画，右图表，图表看构成",
    sentences: [
      {
        en: "The picture vividly illustrates a scene that carries profound implications, in which {{scene}}.",
        zh: "图画生动地展示了一个具有深刻含义的场景，其中{{描述图画}}。"
      },
      {
        en: "The chart on the right demonstrates the striking contrast in {{theme}}: {{item1}} accounts for the highest proportion at {{d1}}, while {{item2}} ranks second at {{d2}}.",
        zh: "右边的图则展现了{{主题词}}的鲜明对比：{{类别一}}占比最高，为{{数据一}}，{{类别二}}则位居第二，占比{{数据二}}。"
      }
    ]
  },
  {
    id: "c-body",
    type: "chart",
    section: "body",
    title: "图表第二段 · 成因",
    when: "所有图表题通用（含图画+图表）",
    sentences: [
      {
        en: "Numerous factors have contributed to this phenomenon, of which the following are the most prominent.",
        zh: "有很多原因导致了这一现象，但最主要的因素如下。"
      },
      {
        en: "Firstly, {{reason1}}.",
        zh: "首先，{{原因一}}。",
        tips: "从十大万能原因里挑，见搭配库「成因」分类。"
      },
      {
        en: "Furthermore, {{reason2}}.",
        zh: "其次，{{原因二}}。"
      },
      {
        en: "In my view, the phenomenon depicted in the chart carries significant positive implications for society, as it can promote {{subject}}'s physical and mental well-being and enhance {{subject}}'s overall competence.",
        zh: "我认为，图中所反映的现象具有十分积极的社会意义，它能够促进{{主体}}身心健康的发展，并提升{{主体}}的综合能力。"
      }
    ]
  },
  {
    id: "c-end-positive",
    type: "chart",
    section: "ending",
    title: "结尾① · 积极现象",
    when: "绝大部分图表题（默认用这个）",
    sentences: [
      {
        en: "In conclusion, {{theme}} has emerged as a prevailing trend. To ensure this trend continues to develop, both the government and businesses should make concerted efforts to amplify its positive social impacts.",
        zh: "总而言之，{{主题词}}已经成为一种普遍趋势。为确保这一趋势持续发展，政府和企业都应共同努力，扩大其积极的社会影响。",
        tips: "主体换成 individuals 也成立，按题目选。"
      }
    ]
  },
  {
    id: "c-end-neutral",
    type: "chart",
    section: "ending",
    title: "结尾② · 中性现象",
    when: "有好有坏、需要改进时（2026 英一、2012 英二）",
    sentences: [
      {
        en: "In conclusion, the current data indicate that {{theme}}, but the problem of {{problem}} urgently needs to be addressed.",
        zh: "总而言之，当前的数据表明{{主题词}}，但{{问题}}也亟待解决。"
      },
      {
        en: "Therefore, both the government and individuals should take effective measures to improve the situation.",
        zh: "因此，政府和个人都应采取有效措施，推动这一现状的改善。"
      }
    ]
  }
];