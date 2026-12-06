window.TPL_LETTER = [
  {
    id: "l-open-stranger",
    type: "letter",
    section: "opening",
    title: "首段 · 写给不熟悉的人",
    when: "官方、机构、教授、陌生人",
    sentences: [
      {
        en: "I am {{self}}, {{identity}}. I am writing this letter to {{purpose}}.",
        zh: "我是{{身份}}。我写这封信是为了{{写信目的}}。"
      },
      {
        en: "I am writing this letter to {{action1}} and {{action2}}.",
        zh: "我写这封信是为了{{动作一}}，并{{动作二}}。",
        tips: "复合信专用：一封信要完成两个动作时，用 and 把两个动作并在一句里。"
      }
    ]
  },
  {
    id: "l-open-acquaintance",
    type: "letter",
    section: "opening",
    title: "首段 · 写给熟人",
    when: "朋友、同学、外教",
    sentences: [
      {
        en: "I am quite delighted that {{news}}. I am writing this letter to {{purpose}}.",
        zh: "我非常高兴{{消息}}。我写这封信是为了{{写信目的}}。"
      },
      {
        en: "I am terribly sorry that {{news}}. I am writing this letter to {{purpose}}.",
        zh: "非常抱歉{{消息}}。我写这封信是为了{{写信目的}}。",
        tips: "道歉场景用这句，两句二选一。"
      }
    ]
  },
  {
    id: "l-open-notice",
    type: "letter",
    section: "opening",
    title: "首段 · 通知",
    when: "告示或邮件形式的通知（招募、活动）",
    sentences: [
      {
        en: "To enrich students' campus life, our university will hold {{event}}.",
        zh: "为了丰富同学们的校园生活，我校将举办{{活动}}。"
      },
      {
        en: "The purpose of this notice is to {{purpose}}.",
        zh: "本通知的目的是{{通知目的}}。",
        tips: "信件形式的通知把 notice 换成 letter。"
      }
    ]
  },
  {
    id: "l-end-info",
    type: "letter",
    section: "ending",
    title: "尾段 · 提供信息/建议",
    when: "回信、建议、介绍类（近年最常考）",
    sentences: [
      {
        en: "I hope the above suggestions will be helpful to you.",
        zh: "希望以上建议对你有所帮助。"
      },
      {
        en: "Should you have any further questions, please do not hesitate to contact me.",
        zh: "若有任何其他问题，请随时联系我。",
        tips: "虚拟语气倒装，Should you... 比 If you... 更高级。"
      }
    ]
  },
  {
    id: "l-end-invite",
    type: "letter",
    section: "ending",
    title: "尾段 · 邀请/致歉",
    when: "邀请信、道歉信",
    sentences: [
      {
        en: "I hope you will accept my invitation and I look forward to your reply.",
        zh: "希望你能接受我的邀请，我十分期待你的回复。"
      },
      {
        en: "Once again, I apologize for any inconvenience caused, and I look forward to your reply.",
        zh: "再次为造成的不便致歉，期待你的回复。",
        tips: "道歉场景换用这句。"
      }
    ]
  }
];