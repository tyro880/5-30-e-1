const { EVENT_TYPES, AGE_ELDERLY, AGE_MAX, AGE_MARRIAGE_MIN, CAREER_PATHS, EXAM_RANKS, MILITARY_RANKS, COMMERCE_RANKS } = require('./constants');
const { randInt, getMemberById, getAdultUnmarried, generateSpouseForMember, generateChild } = require('./family');

function rollDeath(member) {
  if (member.age >= AGE_MAX) return true;
  if (member.age >= AGE_ELDERLY) {
    const deathChance = (member.age - AGE_ELDERLY) * 2 + (100 - member.attributes.health) * 0.5;
    return Math.random() * 100 < deathChance;
  }
  if (member.attributes.health < 20) {
    return Math.random() < 0.1;
  }
  return Math.random() < 0.005;
}

function rollBirth(father, mother) {
  if (!father || !mother) return false;
  if (!father.alive || !mother.alive) return false;
  if (mother.age < 16 || mother.age > 42) return false;
  const baseChance = 0.35;
  const agePenalty = mother.age > 30 ? (mother.age - 30) * 0.02 : 0;
  const childrenPenalty = mother.children.length * 0.05;
  return Math.random() < (baseChance - agePenalty - childrenPenalty);
}

function rollMarriage(member) {
  if (member.age < AGE_MARRIAGE_MIN || member.spouseId) return false;
  const baseChance = 0.3;
  const charBonus = member.attributes.charisma * 0.002;
  return Math.random() < (baseChance + charBonus);
}

function processCareerEvent(member, tutorBonus = 0) {
  if (member.career === CAREER_PATHS.NONE) return null;
  member.careerYears++;

  if (member.career === CAREER_PATHS.IMPERIAL_EXAM) {
    return processExam(member, tutorBonus);
  } else if (member.career === CAREER_PATHS.MILITARY) {
    return processMilitary(member);
  } else if (member.career === CAREER_PATHS.COMMERCE) {
    return processCommerce(member);
  }
  return null;
}

function processExam(member, tutorBonus = 0) {
  const intel = member.attributes.intelligence;
  const ranks = [EXAM_RANKS.XIUCAI, EXAM_RANKS.JUREN, EXAM_RANKS.JINSHI, EXAM_RANKS.ZHUANGYUAN];
  const currentIdx = ranks.indexOf(member.careerRank);
  const nextIdx = currentIdx + 1;

  if (nextIdx >= ranks.length) return null;
  if (member.careerYears < (nextIdx + 1) * 2) return null;

  const chance = (intel * 0.6 + member.careerYears * 2 + tutorBonus * 0.5) / 100;
  if (Math.random() < chance) {
    member.careerRank = ranks[nextIdx];
    const rankNames = { xiucai: '秀才', juren: '举人', jinshi: '进士', zhuangyuan: '状元' };
    return {
      type: EVENT_TYPES.EXAM_RESULT,
      memberId: member.id,
      message: `${member.name}考中${rankNames[member.careerRank]}！`,
      prestige: (nextIdx + 1) * 30,
    };
  }
  return null;
}

function processMilitary(member) {
  const martial = member.attributes.martial;
  const ranks = [MILITARY_RANKS.SOLDIER, MILITARY_RANKS.CAPTAIN, MILITARY_RANKS.GENERAL, MILITARY_RANKS.MARSHAL];
  const currentIdx = ranks.indexOf(member.careerRank);
  const nextIdx = currentIdx + 1;

  if (nextIdx >= ranks.length) return null;
  if (member.careerYears < (nextIdx + 1) * 3) return null;

  const chance = (martial * 0.5 + member.attributes.health * 0.2 + member.careerYears) / 100;
  if (Math.random() < chance) {
    member.careerRank = ranks[nextIdx];
    const rankNames = { soldier: '士卒', captain: '校尉', general: '将军', marshal: '元帅' };
    return {
      type: EVENT_TYPES.MILITARY_PROMOTION,
      memberId: member.id,
      message: `${member.name}升任${rankNames[member.careerRank]}！`,
      prestige: (nextIdx + 1) * 20,
    };
  }

  if (Math.random() < 0.05) {
    member.attributes.health -= randInt(5, 15);
    if (member.attributes.health <= 0) {
      member.alive = false;
      return {
        type: EVENT_TYPES.DEATH,
        memberId: member.id,
        message: `${member.name}战死沙场！`,
        prestige: 10,
      };
    }
  }
  return null;
}

function processCommerce(member) {
  const charisma = member.attributes.charisma;
  const intel = member.attributes.intelligence;
  const ranks = [COMMERCE_RANKS.PEDDLER, COMMERCE_RANKS.MERCHANT, COMMERCE_RANKS.MAGNATE, COMMERCE_RANKS.TYCOON];
  const currentIdx = ranks.indexOf(member.careerRank);
  const nextIdx = currentIdx + 1;

  if (nextIdx >= ranks.length) return null;
  if (member.careerYears < (nextIdx + 1) * 2) return null;

  const chance = (charisma * 0.4 + intel * 0.3 + member.careerYears) / 100;
  if (Math.random() < chance) {
    member.careerRank = ranks[nextIdx];
    const rankNames = { peddler: '小贩', merchant: '商人', magnate: '巨贾', tycoon: '首富' };
    return {
      type: EVENT_TYPES.COMMERCE_PROFIT,
      memberId: member.id,
      message: `${member.name}晋升为${rankNames[member.careerRank]}！`,
      prestige: (nextIdx + 1) * 15,
      gold: (nextIdx + 1) * 100,
    };
  }
  return null;
}

function rollDisaster(familyData) {
  if (Math.random() > 0.08) return null;
  const disasters = [
    { message: '天降大旱，田产收成减半', goldLoss: 100, type: 'drought' },
    { message: '匪寇来犯，家中遭劫', goldLoss: 200, type: 'bandit' },
    { message: '瘟疫横行，族人健康受损', healthLoss: 10, type: 'plague' },
    { message: '洪水肆虐，商铺受损', goldLoss: 150, type: 'flood' },
  ];
  return disasters[randInt(0, disasters.length - 1)];
}

function rollFortune(familyData) {
  if (Math.random() > 0.05) return null;
  const fortunes = [
    { message: '贵人相助，获赠黄金', goldGain: 200 },
    { message: '挖到祖先遗藏', goldGain: 300 },
    { message: '年景大好，收成翻倍', goldGain: 150 },
    { message: '家族声名远播', prestigeGain: 20 },
  ];
  return fortunes[randInt(0, fortunes.length - 1)];
}

module.exports = {
  rollDeath, rollBirth, rollMarriage, processCareerEvent,
  rollDisaster, rollFortune,
};
