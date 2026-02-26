export const questions = [
  // 课时1：工厂知识
  {
    id: 101,
    lessonId: 1,
    type: 1, // 1单选
    title: '我们工厂械字号产品的注册证编码前缀是？',
    options: ['A. 粤妆网备字', 'B. 桂械注准', 'C. 国妆特字', 'D. 湘械备字'],
    answer: 'B',
    explanation: '我们分别在广西和湖南设有械字号工厂，械字号注册证前缀为“桂械注准”。',
    score: 10
  },
  {
    id: 102,
    lessonId: 1,
    type: 1,
    title: '工厂与哪所大学有产学研合作？',
    options: ['A. 中山大学', 'B. 华南理工大学', 'C. 暨南大学', 'D. 广东药科大学'],
    answer: 'C',
    explanation: 'JIDA MAGIC BOX与暨南大学深度合作，拥有产学研合作基地认证。',
    score: 10
  },
  {
    id: 103,
    lessonId: 1,
    type: 1,
    title: '械字号生产车间需要达到的净化标准是？',
    options: ['A. 万级', 'B. 十万级', 'C. 百级', 'D. 千级'],
    answer: 'B',
    explanation: '械字号产品生产要求十万级净化标准车间。',
    score: 10
  },
  {
    id: 104,
    lessonId: 1,
    type: 1,
    title: '以下哪项不是我们工厂的核心资质？',
    options: ['A. FDA认证', 'B. 百级车间认证', 'C. GMP认证', 'D. 有机认证'],
    answer: 'D',
    explanation: '核心资质包括百级车间认证、FDA国际认证、GMP标准，不包含有机认证。',
    score: 10
  },
  {
    id: 105,
    lessonId: 1,
    type: 3, // 3判断
    title: '我们工厂拥有2万平方米的生产基地，生产历史达18年。',
    options: ['正确', '错误'],
    answer: 'A', // A正确 B错误
    explanation: '工厂拥有2万平方米生产基地，18年生产历史。',
    score: 10
  },

  // 课时2：行业知识
  {
    id: 201,
    lessonId: 2,
    type: 1,
    title: '居家水光相比院线水光，最核心的优势是？',
    options: ['A. 效果更强', 'B. 便捷性和性价比', 'C. 完全无痛', 'D. 无需修复'],
    answer: 'B',
    explanation: '居家水光核心优势在于时间自由（20分钟完成）和工厂直供价（单次100-300元）。',
    score: 10
  },
  {
    id: 202,
    lessonId: 2,
    type: 1,
    title: '我们产品的核心受众年龄段是？',
    options: ['A. 18-25岁', 'B. 25-45岁', 'C. 45-55岁', 'D. 55岁以上'],
    answer: 'B',
    explanation: '核心受众为25-45岁女性，涵盖抗初老、抗衰刚需及修复抗衰群体。',
    score: 10
  },
  {
    id: 203,
    lessonId: 2,
    type: 3,
    title: '人体皮肤代谢周期为28天，水光效果逐步显现的时间为3-4周。',
    options: ['正确', '错误'],
    answer: 'A',
    explanation: '皮肤代谢周期为28天，水光效果随代谢逐步显现。',
    score: 10
  },
  {
    id: 204,
    lessonId: 2,
    type: 3,
    title: '居家水光术后8小时内不能碰水，3天内需要严格修复护理。',
    options: ['正确', '错误'],
    answer: 'A',
    explanation: '术后8小时内不碰生水，前3天为黄金修复期。',
    score: 10
  },

  // 课时3：产品知识
  {
    id: 301,
    lessonId: 3,
    type: 1,
    title: '械字号重组胶原蛋白冻干敷料的核心成分是？',
    options: ['A. 动物源胶原', 'B. 重组Ⅲ型人源化胶原蛋白', 'C. 水解胶原', 'D. 植物胶原'],
    answer: 'B',
    explanation: '核心成分为重组Ⅲ型人源化胶原蛋白，与人体同源度100%。',
    score: 10
  },
  {
    id: 302,
    lessonId: 3,
    type: 1,
    title: '小棕瓶水光液的主要功效是？',
    options: ['A. 祛痘', 'B. 抗衰', 'C. 美白淡斑', 'D. 收缩毛孔'],
    answer: 'C',
    explanation: '小棕瓶含5%传明酸、烟酰胺等成分，主打美白淡斑。',
    score: 10
  },
  {
    id: 303,
    lessonId: 3,
    type: 1,
    title: '以下哪款产品适合修复敏感肌和激素脸？',
    options: ['A. 动能素', 'B. 小棕瓶', 'C. 三文鱼水光液', 'D. 多肽精华'],
    answer: 'C',
    explanation: '三文鱼含PDRN成分，能修复受损屏障，适合敏感肌和激素脸。',
    score: 10
  },

  // 课时4：客户分析（上）
  {
    id: 401,
    lessonId: 4,
    type: 2, // 多选
    title: '客户画像绘制的“四步法”包括？',
    options: ['A. 望', 'B. 闻', 'C. 问', 'D. 切'],
    answer: 'ABCD',
    explanation: '望闻问切四步法：观察、聆听、询问、诊断。',
    score: 10
  },
  {
    id: 402,
    lessonId: 4,
    type: 1,
    title: '25-30岁客户群体的核心痛点通常是？',
    options: ['A. 严重皱纹', 'B. 青春痘', 'C. 抗初老（干纹/暗沉）', 'D. 老年斑'],
    answer: 'C',
    explanation: '25-30岁是抗初老黄金期，关注干纹、假性皱纹和肤色不均。',
    score: 10
  },

  // 课时5：客户分析（下）
  {
    id: 501,
    lessonId: 5,
    type: 1,
    title: '对于“犹豫型客户”，最有效的成交策略是？',
    options: ['A. 拼命降价', 'B. 建立信任+零风险承诺', 'C. 不理他', 'D. 推荐最贵的产品'],
    answer: 'B',
    explanation: '犹豫型客户缺乏安全感，需要通过展示资质、承诺指导来建立信任。',
    score: 10
  },
  {
    id: 502,
    lessonId: 5,
    type: 1,
    title: '对于敏感肌客户，绝对禁忌的产品是？',
    options: ['A. 三文鱼', 'B. 械字号水光', 'C. 高浓度酸类/美白类', 'D. 医用面膜'],
    answer: 'C',
    explanation: '敏感肌屏障薄，禁用高浓度酸类和美白类刺激性产品。',
    score: 10
  },

  // 课时6：基本话术（上）
  {
    id: 601,
    lessonId: 6,
    type: 1,
    title: '当客户问“你在卖什么”时，错误的回答是？',
    options: ['A. 我是做医美级居家水光的', 'B. 我卖水光针的', 'C. 询问客户想改善什么问题', 'D. 强调省钱效果好'],
    answer: 'B',
    explanation: '直接说“卖水光针的”太像推销，容易引起反感。',
    score: 10
  },
  {
    id: 602,
    lessonId: 6,
    type: 2,
    title: '微信沟通的礼貌原则包括？',
    options: ['A. 称呼亲切', 'B. 多用表情包', 'C. 秒回消息', 'D. 具备同理心'],
    answer: 'ABCD',
    explanation: '亲切称呼、表情包缓冲、及时回复、共情都是基本礼仪。',
    score: 10
  },

  // 课时7：基本话术（下）
  {
    id: 701,
    lessonId: 7,
    type: 1,
    title: 'SPIN话术中，"I"代表什么问题？',
    options: ['A. 现状问题', 'B. 难点问题', 'C. 暗示问题（放大痛点）', 'D. 需求满足问题'],
    answer: 'C',
    explanation: 'I (Implication) 是暗示问题，目的是放大痛点，让客户意识到后果。',
    score: 10
  },
  {
    id: 702,
    lessonId: 7,
    type: 1,
    title: '当客户问“多久能看到效果”时，合理的回答是？',
    options: ['A. 一次就能变白', 'B. 三天就能去皱', 'C. 遵循28天代谢周期，坚持疗程改善', 'D. 立马见效，无效退款'],
    answer: 'C',
    explanation: '护肤遵循皮肤生理周期，不承诺违背科学的速效。',
    score: 10
  },

  // 课时8：售前话术（上）
  {
    id: 801,
    lessonId: 8,
    type: 1,
    title: '美白淡斑的黄金搭档成分是？',
    options: ['A. 酒精+水杨酸', 'B. 传明酸+高浓VC', 'C. 胶原蛋白+多肽', 'D. 玻尿酸+甘油'],
    answer: 'B',
    explanation: '小棕瓶中的传明酸（氨甲环酸）和高浓VC（乙基抗坏血酸）是美白淡斑的经典组合。',
    score: 10
  },
  {
    id: 802,
    lessonId: 8,
    type: 1,
    title: '当客户嫌贵时，可以使用哪种话术策略？',
    options: ['A. 拆分法（算单次成本）', 'B. 对比法（比美容院便宜）', 'C. 让步法（送赠品）', 'D. 以上都是'],
    answer: 'D',
    explanation: '拆分单次成本、对比院线价格、赠送体验装都是有效的价格谈判策略。',
    score: 10
  },

  // 课时9：售前话术（下）
  {
    id: 901,
    lessonId: 9,
    type: 1,
    title: '如果客户担心操作感染，我们应该强调？',
    options: ['A. 没事，感染了再说', 'B. 用酒精擦擦就行', 'C. 一次性无菌包装+严格消毒教程', 'D. 吃点消炎药'],
    answer: 'C',
    explanation: '强调产品的一次性无菌包装和标准化的消毒SOP能消除客户顾虑。',
    score: 10
  },
  {
    id: 902,
    lessonId: 9,
    type: 1,
    title: '“紧迫感成交法”的例子是？',
    options: ['A. 您慢慢考虑', 'B. 今天的活动赠品只剩最后2份了', 'C. 什么时候买都行', 'D. 我不着急'],
    answer: 'B',
    explanation: '制造稀缺感（剩最后2份）能促使客户尽快下单。',
    score: 10
  },

  // 课时10：售后话术（上）
  {
    id: 1001,
    lessonId: 10,
    type: 1,
    title: '发货后最重要的叮嘱是？',
    options: ['A. 给个好评', 'B. 记得推荐朋友', 'C. 收到货千万别自己先拆开用，等指导', 'D. 没什么要说的'],
    answer: 'C',
    explanation: '防止客户盲目操作导致问题，必须强调“等指导再操作”。',
    score: 10
  },
  {
    id: 1002,
    lessonId: 10,
    type: 1,
    title: '术后出现脸红、发热、刺痛，正确的处理是？',
    options: ['A. 立即停用并退款', 'B. 去医院', 'C. 告知是正常现象，敷医用冰晶膜镇静', 'D. 用热水洗脸'],
    answer: 'C',
    explanation: '这是通道打开后的正常反应，冷敷医用修复膜即可缓解。',
    score: 10
  }
]

export const checklists = [
  // 课时1
  {
    id: 101,
    lessonId: 1,
    content: '搜索"JIDA MAGIC BOX"抖音账号并关注',
    required: true
  },
  {
    id: 102,
    lessonId: 1,
    content: '记录1个核心亮点并整理50字笔记',
    required: true,
    needInput: true
  },
  // 课时2
  {
    id: 201,
    lessonId: 2,
    content: '抖音搜索"居家水光操作"并观看2个高赞视频',
    required: true
  },
  {
    id: 202,
    lessonId: 2,
    content: '整理100字行业优势学习笔记',
    required: true,
    needInput: true
  },
  // 课时3
  {
    id: 301,
    lessonId: 3,
    content: '熟读5款核心产品的功效与适用人群',
    required: true
  },
  {
    id: 302,
    lessonId: 3,
    content: '挑选一款最感兴趣的产品，模拟一段30秒介绍语音',
    required: true,
    needInput: true
  },
  // 课时4
  {
    id: 401,
    lessonId: 4,
    content: '浏览朋友圈，找出3个潜在客户并进行分类（抗初老/抗衰/修复）',
    required: true,
    needInput: true
  },
  // 课时5
  {
    id: 501,
    lessonId: 5,
    content: '针对“犹豫型”客户写一段破冰话术',
    required: true,
    needInput: true
  },
  // 课时6
  {
    id: 601,
    lessonId: 6,
    content: '向一位好友发送开场白，尝试激活聊天',
    required: true
  },
  // 课时7
  {
    id: 701,
    lessonId: 7,
    content: '练习SPIN提问法，写出4个层层递进的问题',
    required: true,
    needInput: true
  },
  // 课时8
  {
    id: 801,
    lessonId: 8,
    content: '模拟应对“太贵了”的场景，写出两种回应策略',
    required: true,
    needInput: true
  },
  // 课时9
  {
    id: 901,
    lessonId: 9,
    content: '背诵“消除安全疑虑”的两个核心话术',
    required: true
  },
  // 课时10
  {
    id: 1001,
    lessonId: 10,
    content: '收藏一份“术后注意事项”文档发给假定客户',
    required: true
  },
  // 课时11
  {
    id: 1101,
    lessonId: 11,
    content: '熟读售后红、干、痒的标准处理流程',
    required: true
  },
  // 课时12
  {
    id: 1201,
    lessonId: 12,
    content: '记录术后3天、7天、28天的跟进话术要点',
    required: true,
    needInput: true
  },
  // 课时13
  {
    id: 1301,
    lessonId: 13,
    content: '向一位已成交客户发送发货提醒',
    required: true
  },
  // 课时14
  {
    id: 1401,
    lessonId: 14,
    content: '针对一位未回复客户，发送二次跟进话术',
    required: true
  },
  // 课时15
  {
    id: 1501,
    lessonId: 15,
    content: '列出3个潜在B端客户（美容院/代理）',
    required: true,
    needInput: true
  },
  // 课时16
  {
    id: 1601,
    lessonId: 16,
    content: '模拟B端客户压价场景，写出回应策略',
    required: true,
    needInput: true
  },
  // 课时17
  {
    id: 1701,
    lessonId: 17,
    content: '在手机相册建立“资质/产品/案例”分类文件夹',
    required: true
  },
  // 课时18
  {
    id: 1801,
    lessonId: 18,
    content: '完整模拟一次从接待到成交的销售流程（录音或文字）',
    required: true,
    needInput: true
  }
]
