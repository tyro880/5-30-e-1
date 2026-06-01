// 成员身份
const ROLES = {
  PATRIARCH: 'patriarch',
  SPOUSE: 'spouse',
  SON: 'son',
  DAUGHTER: 'daughter',
  DAUGHTER_IN_LAW: 'daughter_in_law',
  SON_IN_LAW: 'son_in_law',
};

// 职业路线
const CAREER_PATHS = {
  NONE: 'none',
  IMPERIAL_EXAM: 'imperial_exam',
  MILITARY: 'military',
  COMMERCE: 'commerce',
};

// 科举品级
const EXAM_RANKS = {
  NONE: 'none',
  XIUCAI: 'xiucai',
  JUREN: 'juren',
  JINSHI: 'jinshi',
  ZHUANGYUAN: 'zhuangyuan',
};

// 军职品级
const MILITARY_RANKS = {
  SOLDIER: 'soldier',
  CAPTAIN: 'captain',
  GENERAL: 'general',
  MARSHAL: 'marshal',
};

// 商业等级
const COMMERCE_RANKS = {
  PEDDLER: 'peddler',
  MERCHANT: 'merchant',
  MAGNATE: 'magnate',
  TYCOON: 'tycoon',
};

// 产业类型
const PROPERTY_TYPES = {
  FARMLAND: 'farmland',
  SHOP: 'shop',
  WORKSHOP: 'workshop',
  MANOR: 'manor',
};

// 事件类型
const EVENT_TYPES = {
  BIRTH: 'birth',
  DEATH: 'death',
  MARRIAGE: 'marriage',
  CAREER: 'career',
  PROPERTY: 'property',
  DISASTER: 'disaster',
  FORTUNE: 'fortune',
  EXAM_RESULT: 'exam_result',
  MILITARY_PROMOTION: 'military_promotion',
  COMMERCE_PROFIT: 'commerce_profit',
  MARRIAGE_PROPOSAL: 'marriage_proposal',
  MARRIAGE_REJECT: 'marriage_reject',
  RETAINER_LEAVE: 'retainer_leave',
  RETAINER_HIRE: 'retainer_hire',
};

// 门客类型
const RETAINER_TYPES = {
  GUARD: 'guard',       // 护院 - 武艺高减失窃
  ACCOUNTANT: 'accountant', // 账房 - 智谋高增收成
  TUTOR: 'tutor',       // 先生 - 魅力高提子孙求学成功率
};

// 门客招募池属性分布（各类门客主属性范围）
const RETAINER_ATTR_POOL = {
  [RETAINER_TYPES.GUARD]: { mainAttr: 'martial', range: [40, 95], cost: [80, 200] },
  [RETAINER_TYPES.ACCOUNTANT]: { mainAttr: 'intelligence', range: [40, 95], cost: [60, 180] },
  [RETAINER_TYPES.TUTOR]: { mainAttr: 'charisma', range: [40, 95], cost: [70, 160] },
};

// 门客招募基础费用
const RETAINER_HIRE_COST = 100;

// 门客年俸
const RETAINER_SALARY = {
  [RETAINER_TYPES.GUARD]: 30,
  [RETAINER_TYPES.ACCOUNTANT]: 25,
  [RETAINER_TYPES.TUTOR]: 35,
};

// 忠诚度衰减：每年不加俸禄 -15，3年(45)低于50则离去
const RETAINER_LOYALTY = {
  INITIAL: 80,
  DECAY_PER_YEAR: 15,
  LEAVE_THRESHOLD: 50,
  SALARY_BOOST: 20,
};

// 联姻事件触发概率表
const MARRIAGE_PROPOSAL_CHANCE = {
  BASE: 0.25,                // 基础触发概率（每个成年未婚成员每年）
  CHARISMA_BONUS: 0.003,    // 魅力每点加成
  PRESTIGE_BONUS: 0.001,    // 家族声望每点加成（上限0.1）
  PRESTIGE_CAP: 0.1,
};

// 嫁妆范围
const DOWRY_RANGE = { MIN: 50, MAX: 500 };

// 对方家族名池
const RIVAL_FAMILY_NAMES = ['赵', '钱', '孙', '郑', '冯', '褚', '卫', '蒋', '沈', '韩', '秦', '许', '何', '吕', '施', '魏'];

// 性别
const GENDER = {
  MALE: 'male',
  FEMALE: 'female',
};

const ATTR_MIN = 1;
const ATTR_MAX = 100;

const AGE_ADULT = 16;
const AGE_MARRIAGE_MIN = 16;
const AGE_ELDERLY = 50;
const AGE_MAX = 90;

// 产业年收入基数
const PROPERTY_INCOME = {
  [PROPERTY_TYPES.FARMLAND]: 50,
  [PROPERTY_TYPES.SHOP]: 120,
  [PROPERTY_TYPES.WORKSHOP]: 200,
  [PROPERTY_TYPES.MANOR]: 500,
};

// 产业购买价格
const PROPERTY_COST = {
  [PROPERTY_TYPES.FARMLAND]: 200,
  [PROPERTY_TYPES.SHOP]: 600,
  [PROPERTY_TYPES.WORKSHOP]: 1200,
  [PROPERTY_TYPES.MANOR]: 5000,
};

// 各路线声望加成
const PRESTIGE_BONUS = {
  [CAREER_PATHS.IMPERIAL_EXAM]: { base: 10, perRank: 30 },
  [CAREER_PATHS.MILITARY]: { base: 5, perRank: 20 },
  [CAREER_PATHS.COMMERCE]: { base: 3, perRank: 15 },
};

module.exports = {
  ROLES, CAREER_PATHS, EXAM_RANKS, MILITARY_RANKS, COMMERCE_RANKS,
  PROPERTY_TYPES, EVENT_TYPES, GENDER,
  ATTR_MIN, ATTR_MAX, AGE_ADULT, AGE_MARRIAGE_MIN, AGE_ELDERLY, AGE_MAX,
  PROPERTY_INCOME, PROPERTY_COST, PRESTIGE_BONUS,
  RETAINER_TYPES, RETAINER_ATTR_POOL, RETAINER_HIRE_COST, RETAINER_SALARY, RETAINER_LOYALTY,
  MARRIAGE_PROPOSAL_CHANCE, DOWRY_RANGE, RIVAL_FAMILY_NAMES,
};
