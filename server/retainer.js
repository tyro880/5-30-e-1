const {
  RETAINER_TYPES, RETAINER_ATTR_POOL, RETAINER_HIRE_COST,
  RETAINER_SALARY, RETAINER_LOYALTY, EVENT_TYPES,
} = require('./constants');
const { randInt } = require('./family');

let nextRetainerId = 1;

const RETAINER_NAMES_MALE = ['铁柱', '大壮', '阿福', '守正', '明德', '文昌', '子墨', '清风', '松岩', '鹤鸣', '云山', '长青', '卫东', '忠义', '怀远', '博文'];
const RETAINER_NAMES_FEMALE = ['翠娘', '秋菊', '巧云', '慧心', '素琴', '墨兰'];

function generateRetainerName() {
  const pool = [...RETAINER_NAMES_MALE, ...RETAINER_NAMES_FEMALE];
  return pool[randInt(0, pool.length - 1)];
}

function generateRetainerCandidate(type) {
  const config = RETAINER_ATTR_POOL[type];
  const mainValue = randInt(config.range[0], config.range[1]);
  const cost = randInt(config.cost[0], config.cost[1]);

  const attrs = {
    martial: randInt(20, 50),
    intelligence: randInt(20, 50),
    charisma: randInt(20, 50),
  };
  attrs[config.mainAttr] = mainValue;

  const typeNames = {
    [RETAINER_TYPES.GUARD]: '护院',
    [RETAINER_TYPES.ACCOUNTANT]: '账房',
    [RETAINER_TYPES.TUTOR]: '先生',
  };

  return {
    id: nextRetainerId++,
    name: generateRetainerName(),
    type,
    typeName: typeNames[type],
    attributes: attrs,
    hireCost: cost,
    salary: RETAINER_SALARY[type],
    loyalty: RETAINER_LOYALTY.INITIAL,
    yearsWithoutRaise: 0,
    hiredYear: null,
  };
}

function generateRecruitPool() {
  const types = Object.values(RETAINER_TYPES);
  const pool = [];
  for (const type of types) {
    pool.push(generateRetainerCandidate(type));
  }
  if (Math.random() > 0.5) {
    pool.push(generateRetainerCandidate(types[randInt(0, types.length - 1)]));
  }
  return pool;
}

function hireRetainer(familyData, retainerId, recruitPool) {
  const candidate = recruitPool.find(r => r.id === retainerId);
  if (!candidate) return { error: '候选人不存在' };
  if (familyData.gold < candidate.hireCost) return { error: '金两不足' };

  familyData.gold -= candidate.hireCost;
  candidate.hiredYear = familyData.year;

  if (!familyData.retainers) familyData.retainers = [];
  familyData.retainers.push(candidate);

  return {
    success: true,
    retainer: candidate,
    event: {
      type: EVENT_TYPES.RETAINER_HIRE,
      message: `聘 招募${candidate.typeName}${candidate.name}入府`,
    },
  };
}

function processRetainerLoyalty(familyData) {
  if (!familyData.retainers) return [];
  const events = [];
  const remaining = [];

  for (const retainer of familyData.retainers) {
    retainer.yearsWithoutRaise++;
    retainer.loyalty -= RETAINER_LOYALTY.DECAY_PER_YEAR;
    if (retainer.loyalty < 0) retainer.loyalty = 0;

    if (retainer.loyalty < RETAINER_LOYALTY.LEAVE_THRESHOLD && retainer.yearsWithoutRaise >= 3) {
      events.push({
        type: EVENT_TYPES.RETAINER_LEAVE,
        message: `辞·${retainer.typeName}${retainer.name}拂袖而去`,
        retainerId: retainer.id,
      });
    } else {
      remaining.push(retainer);
    }
  }

  familyData.retainers = remaining;
  return events;
}

function raiseRetainerSalary(familyData, retainerId) {
  if (!familyData.retainers) return { error: '无门客' };
  const retainer = familyData.retainers.find(r => r.id === retainerId);
  if (!retainer) return { error: '门客不存在' };

  const raiseCost = retainer.salary;
  if (familyData.gold < raiseCost) return { error: '金两不足' };

  familyData.gold -= raiseCost;
  retainer.loyalty = Math.min(100, retainer.loyalty + RETAINER_LOYALTY.SALARY_BOOST);
  retainer.yearsWithoutRaise = 0;

  return { success: true, retainer };
}

function dismissRetainer(familyData, retainerId) {
  if (!familyData.retainers) return { error: '无门客' };
  const idx = familyData.retainers.findIndex(r => r.id === retainerId);
  if (idx < 0) return { error: '门客不存在' };
  const removed = familyData.retainers.splice(idx, 1)[0];
  return { success: true, removed };
}

function applyRetainerEffects(familyData) {
  if (!familyData.retainers || !familyData.retainers.length) {
    return { guardBonus: 0, accountantBonus: 0, tutorBonus: 0 };
  }

  let guardBonus = 0;
  let accountantBonus = 0;
  let tutorBonus = 0;

  for (const r of familyData.retainers) {
    if (r.type === RETAINER_TYPES.GUARD) {
      guardBonus += Math.floor(r.attributes.martial * 0.5);
    } else if (r.type === RETAINER_TYPES.ACCOUNTANT) {
      accountantBonus += Math.floor(r.attributes.intelligence * 0.3);
    } else if (r.type === RETAINER_TYPES.TUTOR) {
      tutorBonus += Math.floor(r.attributes.charisma * 0.4);
    }
  }

  return { guardBonus, accountantBonus, tutorBonus };
}

function calculateRetainerSalaries(familyData) {
  if (!familyData.retainers) return 0;
  return familyData.retainers.reduce((sum, r) => sum + r.salary, 0);
}

module.exports = {
  generateRecruitPool, hireRetainer, processRetainerLoyalty,
  raiseRetainerSalary, dismissRetainer, applyRetainerEffects,
  calculateRetainerSalaries,
};
