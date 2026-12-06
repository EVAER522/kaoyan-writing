window.TPL_DRAWING = [
  {
    id: "d-open-single",
    type: "drawing",
    section: "opening",
    title: "单图开头段",
    when: "只有一幅图，且画面内没有对比关系",
    sentences: [
      {
        en: "The picture vividly illustrates a scene that carries profound implications, in which {{scene}}.",
        zh: "这幅图画生动地展示了一个具有深刻含义的场景，其中{{描述图画}}。",
        tips: "先写人物和位置，再写动作，最后写神态或心理。一句控制在 20 词以内。"
      },
      {
        en: "The caption below the picture reads \u201c{{caption}}\u201d.",
        zh: "图画下方的标题写着\u201c{{图画文字}}\u201d。",
        tips: "图上没有文字就不写这句。"
      }
    ]
  },
  {
    id: "d-open-two-contrast",
    type: "drawing",
    section: "opening",
    title: "双图对比开头段",
    when: "两幅图形成反差（行为相反、结果相反）",
    sentences: [
      {
        en: "The two pictures above present a sharp contrast.",
        zh: "上面两幅图片呈现了十分鲜明的对比。",
        tips: "对比类必须点明 sharp contrast，这是给分点。"
      },
      {
        en: "In the first picture, {{first}}.",
        zh: "在第一幅图中，{{第一幅图内容}}。"
      },
      {
        en: "However, in the second picture, {{second}}.",
        zh: "然而，在第二幅图中，{{第二幅图内容}}。"
      },
      {
        en: "The caption below the pictures reads \u201c{{caption}}\u201d.",
        zh: "图画下方的标题写着\u201c{{图画文字}}\u201d。",
        tips: "无文字则不写。"
      }
    ]
  },
  {
    id: "d-open-two-same",
    type: "drawing",
    section: "opening",
    title: "双图同主题开头段",
    when: "两幅图细节不同，但指向同一个主题",
    sentences: [
      {
        en: "The two pictures, though showing different details, jointly revolve around the core theme of {{theme}}.",
        zh: "这两幅图虽然细节不同，却共同围绕{{主题词}}这一核心主题展开。"
      },
      {
        en: "In the first picture, {{first}}, while in the second picture, {{second}}.",
        zh: "在第一幅图中，{{第一幅图内容}}；而在第二幅图中，{{第二幅图内容}}。"
      },
      {
        en: "The caption below the pictures reads \u201c{{caption}}\u201d.",
        zh: "图画下方的标题写着\u201c{{图画文字}}\u201d。"
      }
    ]
  },
  {
    id: "d-body-personal",
    type: "drawing",
    section: "body",
    title: "二三段 · 个人类",
    when: "个人品质、成长、态度类（近十年英语一主力）",
    sentences: [
      {
        en: "Evidently, this picture is intended to highlight the significance of {{theme}}.",
        zh: "显然，这幅图旨在强调{{主题词}}的重要性。",
        tips: "主题句必须出现主题词，阅卷老师第一眼找的就是它。"
      },
      {
        en: "Firstly, {{theme}} is of vital importance to our long-term personal development, as it enables us to cope with daunting challenges, cultivate sound interpersonal relationships, broaden our horizons and chart a clear course for the future, thus making sustained progress in both academic pursuits and career development.",
        zh: "首先，{{主题词}}对个人的长远发展至关重要，它使我们能够应对艰难的挑战、建立良好的人际关系、拓宽自身的视野、明确未来的方向，从而在学业和事业发展中取得持续性进步。",
        tips: "四个好处按题目挑两个用，不要全塞。"
      },
      {
        en: "Furthermore, in an age marked by increasingly intense social competition, {{theme}} can provide us with a distinctive advantage, thus enabling us to stand out from the crowd.",
        zh: "其次，在社会竞争日益激烈的时代背景下，{{主题词}}能够赋予我们独特的优势，从而使我们在激烈的竞争中脱颖而出。"
      },
      {
        en: "Finally, {{theme}} not only concerns individuals but also carries broader social significance. If more young people come to recognize its importance, the collective awareness can become a powerful force driving social progress.",
        zh: "最后，{{主题词}}不仅关乎个人，还具有更广泛的社会意义。如果有更多青年意识到它的重要性，这种共识便能汇聚成推动社会进步的强大力量。"
      },
      {
        en: "Therefore, from both individual and societal perspectives, {{theme}} is of immense significance. As young people in the new era, we should take the initiative to cultivate this quality and make full use of it to promote our personal growth.",
        zh: "因此，从个人和社会的双重维度来说，{{主题词}}都具有极其重要的意义。作为新时代的青年，我们应当主动培养这一品质，充分发挥它对我们个人成长的帮助。"
      }
    ]
  },
  {
    id: "d-body-social-neg",
    type: "drawing",
    section: "body",
    title: "二三段 · 社会类（消极）",
    when: "不良现象、需要治理的问题",
    sentences: [
      {
        en: "There is no denying that the undesirable phenomenon exposed in the picture is widespread in contemporary society, and its emergence can mainly be attributed to the following two factors.",
        zh: "不可否认，图中所揭露的不良现象在当前社会中普遍存在，而这一现象的产生主要有两大原因。"
      },
      {
        en: "Firstly, owing to insufficient publicity and guidance from the government, some people remain unaware of the harm caused by {{theme}} and thus adopt an indifferent attitude toward it.",
        zh: "第一，由于政府的宣传和引导不足，部分公众对于{{主题词}}造成的危害缺乏认知，抱有漠视的心态。"
      },
      {
        en: "Secondly, lacking a strong sense of social responsibility, some individuals fail to fulfill their duty to {{duty}}, thereby contributing to the emergence of this phenomenon.",
        zh: "第二，由于缺乏社会责任感，部分人未能履行{{职责}}，从而助长了这一现象的产生。",
        tips: "若题目更偏客观成因（而非道德缺失），换用：the development of ... in recent years has inevitably reinforced people's tendency to ..."
      },
      {
        en: "In my view, such behaviors are highly detrimental, which may cause considerable harm to {{subject}}.",
        zh: "我认为，此类行为具有十分严重的危害，可能会对{{主体}}造成极大的损害。"
      },
      {
        en: "Therefore, to address the problem, the government should raise public awareness of the harm caused by {{theme}} through publicity and education.",
        zh: "因此，为解决这一问题，政府应通过宣传教育，使公众意识到{{主题词}}的重要性。"
      },
      {
        en: "Individuals, for their part, should also take concrete action and avoid such undesirable behaviors in their daily lives.",
        zh: "个人也应付诸实际行动，在日常生活中避免此类不良行为。"
      }
    ]
  },
  {
    id: "d-body-social-pos",
    type: "drawing",
    section: "body",
    title: "二三段 · 社会类（积极）",
    when: "好的社会现象、新风尚",
    sentences: [
      {
        en: "Evidently, the picture indicates that people nowadays are placing increasing emphasis on {{theme}}, and this positive shift can be attributed to the following factors.",
        zh: "显然，这幅图表明当前人们对{{主题词}}的重视程度越来越高，而促成这一积极转变的因素如下。"
      },
      {
        en: "Firstly, {{reason1}}.",
        zh: "首先，{{原因一}}。",
        tips: "原因从十大万能原因里挑（见搭配库）。"
      },
      {
        en: "Furthermore, {{reason2}}.",
        zh: "其次，{{原因二}}。"
      },
      {
        en: "In my view, the phenomenon depicted in the picture has significant positive implications for society, as it can promote {{subject}}'s physical and mental well-being and enhance {{subject}}'s overall competence.",
        zh: "我认为，图中所反映的现象具有十分积极的社会意义，它能够促进{{主体}}身心健康的发展，并提升{{主体}}的综合能力。"
      },
      {
        en: "In conclusion, {{theme}} has become a prevailing trend. To ensure this trend continues to develop, both the government and individuals should make concerted efforts to amplify its positive social impacts.",
        zh: "总而言之，{{主题词}}已经成为一种普遍趋势。为确保这一趋势持续发展，政府和个人都应共同努力，扩大其积极的社会影响。"
      }
    ]
  }
];