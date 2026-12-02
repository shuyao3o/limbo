/* ============================================================
 * 词库 / Word pools
 * 每条都是 { cn, en }，两边下标一一对应。
 * 中英切换时抽到的是同一个词，只是显示语言不同。
 * 加词、删词只改这里，中英文成对写。
 * ============================================================ */

window.ANCHOR_DATA = {
  /* POOL A */
  A: [
    { cn: "子弹", en: "Bullet" },
    { cn: "翎羽", en: "Plume" },
    { cn: "羽毛", en: "Feather" },
    { cn: "宝石", en: "Gem" },
    { cn: "红宝石", en: "Ruby" },
    { cn: "黑曜石", en: "Obsidian" },
    { cn: "猫眼石", en: "Cat's Eye" },
    { cn: "乌鸦", en: "Crow" },
    { cn: "白鸽", en: "White Dove" },
    { cn: "底牌", en: "Hole Card" },
    { cn: "羽翼", en: "Wing" },
    { cn: "灼翼", en: "Scorched Wing" },
    { cn: "血液", en: "Blood" },
    { cn: "初雪", en: "First Snow" },
    { cn: "迷雾", en: "Mist" },
    { cn: "金菲士", en: "Gin Fizz" },
    { cn: "威士忌", en: "Whisky" },
    { cn: "烟花", en: "Firework" },
    { cn: "好气鸦", en: "Grumpy Crow" },
    { cn: "阳光龙", en: "Sun Dragon" },
    { cn: "绒绒刺", en: "Fuzzy Thorn" },
    { cn: "聪明毛", en: "Clever Fur" },
    { cn: "混沌", en: "Chaos" },
    { cn: "勇气", en: "Courage" },
    { cn: "红糖", en: "Brown Sugar" },
    { cn: "共鸣", en: "Resonance" },
    { cn: "棉花糖", en: "Marshmallow" },
    { cn: "石榴", en: "Pomegranate" },
    { cn: "迷迭香", en: "Rosemary" },
    { cn: "硝烟", en: "Gunsmoke" },
    { cn: "红晕", en: "Blush" },
    { cn: "乌鸦胸针", en: "Crow Brooch" },
    { cn: "手写信", en: "Handwritten Letter" },
    { cn: "枫糖", en: "Maple Sugar" },
    { cn: "宿敌", en: "Nemesis" }
  ],

  /* POOL B */
  B: [
    { cn: "保护欲", en: "Protective Instinct" },
    { cn: "所有欲望", en: "Every Desire" },
    { cn: "猎兔700", en: "Rabbit Hunt 700" },
    { cn: "临界点", en: "Tipping Point" },
    { cn: "管风琴", en: "Pipe Organ" },
    { cn: "古典乐", en: "Classical Music" },
    { cn: "粉黑大魔王", en: "Pink-Black Overlord" },
    { cn: "睡前故事", en: "Bedtime Story" },
    { cn: "红色眼瞳", en: "Red Eyes" },
    { cn: "胸口美酒", en: "Wine at the Chest" },
    { cn: "一滴汗珠", en: "A Drop of Sweat" },
    { cn: "10.5g灵魂", en: "10.5g of Soul" },
    { cn: "一点命运", en: "A Little Fate" },
    { cn: "痛觉", en: "Pain" },
    { cn: "狂欢", en: "Revelry" },
    { cn: "餍足", en: "Satiety" },
    { cn: "老饕甜品", en: "Gourmet Dessert" },
    { cn: "甜恶陷阱", en: "Sweet-Evil Trap" },
    { cn: "坏笑", en: "Smirk" },
    { cn: "猫抓板", en: "Scratching Post" },
    { cn: "冠军戒指", en: "Champion's Ring" },
    { cn: "粉色海豚", en: "Pink Dolphin" },
    { cn: "小猫耳朵", en: "Kitten Ears" },
    { cn: "黑骑士玫瑰", en: "Black Knight Rose" },
    { cn: "黑色曼陀罗", en: "Black Datura" }
  ],

  /* POOL C */
  C: [
    { cn: "龙的烈吻", en: "A Dragon's Fierce Kiss" },
    { cn: "恶魔的爱", en: "A Demon's Love" },
    { cn: "每一处自由的风", en: "Every Free Wind" },
    { cn: "雪夜的蔷薇", en: "Snow-Night Rose" },
    { cn: "N109的雨", en: "The Rain of N109" },
    { cn: "毛衣的温度", en: "The Warmth of a Sweater" },
    { cn: "衣柜里的耳语", en: "Whispers in the Closet" },
    { cn: "被搅乱的心绪", en: "Stirred-Up Feelings" },
    { cn: "百分百的信任", en: "A Hundred Percent Trust" },
    { cn: "雨夜的霓虹", en: "Rainy-Night Neon" },
    { cn: "自定义的规则", en: "Self-Defined Rules" },
    { cn: "丰收季节的葡萄", en: "Grapes of Harvest Season" },
    { cn: "每一根鸦羽般的睫毛", en: "Every Crow-Feather Lash" },
    { cn: "色色的念头", en: "Dirty Thoughts" },
    { cn: "最浓的夜色", en: "The Deepest Night" },
    { cn: "开满花的山谷", en: "Flower-Filled Valley" },
    { cn: "深渊的回吻", en: "The Abyss's Return Kiss" },
    { cn: "赤道的雪", en: "Equatorial Snow" },
    { cn: "凌晨一点的银河", en: "The 1 A.M. Galaxy" },
    { cn: "最后一条龙的传说", en: "Legend of the Last Dragon" },
    { cn: "揉乱的浴袍", en: "Rumpled Bathrobe" },
    { cn: "镜中的对视", en: "Gaze in the Mirror" },
    { cn: "同一条必经之路", en: "The Same Only Road" },
    { cn: "所有的好结局", en: "All the Good Endings" },
    { cn: "第37页的风景", en: "The Scenery on Page 37" },
    { cn: "肩头的月光", en: "Moonlight on the Shoulder" },
    { cn: "滚烫的灵魂", en: "A Scorching Soul" },
    { cn: "最后一层防线", en: "The Last Line of Defense" },
    { cn: "每一个目光交汇的瞬间", en: "Every Moment Our Eyes Meet" },
    { cn: "胜利后的拥抱", en: "The Hug After Victory" }
  ]
};

/* 特殊 ID：命中就只输出这一句，不抽坐标
 * cn / en 可以是字符串，也可以是字符串数组（数组每项占一行） */
window.ANCHOR_SPECIAL = [
  {
    match: ["秦彻", "qin che", "qinche", "sylus"],
    cn: "无法锁定秦彻坐标。",
    en: "Qin Che's coordinates cannot be locked."
  },
  {
    match: ["梅菲斯特", "小梅", "mephisto", "mei fei si te"],
    cn: ["嘎？", "嘎……"],
    en: ["Quack?", "Quack..."]
  },
  {
    match: ["薛明", "xue ming", "xueming"],
    cn: "打扰了，小老大",
    en: "Sorry to bother you, Little Boss."
  },
  {
    match: ["薛影", "xue ying", "xueying"],
    cn: "小老大，打扰了",
    en: "Little Boss, sorry to bother you."
  }
];
