const { GENDER, ATTR_MIN, ATTR_MAX, ROLES, CAREER_PATHS, AGE_ADULT } = require('./constants');

let nextId = 1;

const SURNAMES = ['李', '王', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴'];
const MALE_NAMES = ['远', '明', '志', '文', '武', '安', '定', '国', '邦', '贤', '德', '仁', '义', '礼', '信', '勇', '毅', '渊', '博', '达'];
const FEMALE_NAMES = ['婉', '清', '秀', '兰', '梅', '雪', '月', '云', '霜', '琴', '瑶', '翠', '玉', '芳', '莲', '蓉', '凤', '彩', '珠', '锦'];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomName(gender, surname) {
  const pool = gender === GENDER.MALE ? MALE_NAMES : FEMALE_NAMES;
  const given = pool[randInt(0, pool.length - 1)] + (Math.random() > 0.5 ? pool[randInt(0, pool.length - 1)] : '');
  return surname + given;
}

function inheritAttr(parent1Val, parent2Val) {
  const avg = (parent1Val + parent2Val) / 2;
  const mutation = randInt(-15, 15);
  return clamp(Math.round(avg + mutation), ATTR_MIN, ATTR_MAX);
}

function generateAttributes(father, mother) {
  if (!father || !mother) {
    return {
      health: randInt(50, 90),
      intelligence: randInt(30, 80),
      charisma: randInt(30, 80),
      martial: randInt(20, 70),
    };
  }
  return {
    health: inheritAttr(father.attributes.health, mother.attributes.health),
    intelligence: inheritAttr(father.attributes.intelligence, mother.attributes.intelligence),
    charisma: inheritAttr(father.attributes.charisma, mother.attributes.charisma),
    martial: inheritAttr(father.attributes.martial, mother.attributes.martial),
  };
}

function createMember({ name, gender, age, role, fatherId, motherId, spouseId, generation, attributes }) {
  return {
    id: nextId++,
    name,
    gender,
    age,
    role,
    alive: true,
    fatherId: fatherId || null,
    motherId: motherId || null,
    spouseId: spouseId || null,
    children: [],
    generation: generation || 1,
    career: CAREER_PATHS.NONE,
    careerRank: 'none',
    careerYears: 0,
    attributes: attributes || generateAttributes(null, null),
  };
}

function createInitialFamily() {
  const surname = SURNAMES[randInt(0, SURNAMES.length - 1)];

  const patriarch = createMember({
    name: randomName(GENDER.MALE, surname),
    gender: GENDER.MALE,
    age: 20,
    role: ROLES.PATRIARCH,
    generation: 1,
  });

  const spouse = createMember({
    name: randomName(GENDER.FEMALE, SURNAMES[randInt(0, SURNAMES.length - 1)]),
    gender: GENDER.FEMALE,
    age: 18,
    role: ROLES.SPOUSE,
    generation: 1,
  });

  patriarch.spouseId = spouse.id;
  spouse.spouseId = patriarch.id;

  return {
    surname,
    year: 1,
    totalYears: 0,
    prestige: 0,
    gold: 500,
    members: [patriarch, spouse],
    properties: [{ id: 1, type: 'farmland', name: '祖田', level: 1 }],
    nextPropertyId: 2,
  };
}

function generateSpouseForMember(member, familyData) {
  const spouseGender = member.gender === GENDER.MALE ? GENDER.FEMALE : GENDER.MALE;
  const spouseSurname = SURNAMES[randInt(0, SURNAMES.length - 1)];
  const spouse = createMember({
    name: randomName(spouseGender, spouseSurname),
    gender: spouseGender,
    age: member.age + randInt(-3, 2),
    role: member.gender === GENDER.MALE ? ROLES.DAUGHTER_IN_LAW : ROLES.SON_IN_LAW,
    generation: member.generation,
  });
  spouse.spouseId = member.id;
  member.spouseId = spouse.id;
  familyData.members.push(spouse);
  return spouse;
}

function generateChild(father, mother, familyData) {
  const gender = Math.random() > 0.5 ? GENDER.MALE : GENDER.FEMALE;
  const role = gender === GENDER.MALE ? ROLES.SON : ROLES.DAUGHTER;
  const child = createMember({
    name: randomName(gender, familyData.surname),
    gender,
    age: 0,
    role,
    fatherId: father.id,
    motherId: mother.id,
    generation: father.generation + 1,
    attributes: generateAttributes(father, mother),
  });
  father.children.push(child.id);
  mother.children.push(child.id);
  familyData.members.push(child);
  return child;
}

function getMemberById(familyData, id) {
  return familyData.members.find(m => m.id === id);
}

function getAliveMembers(familyData) {
  return familyData.members.filter(m => m.alive);
}

function getAdultUnmarried(familyData) {
  return familyData.members.filter(m =>
    m.alive && m.age >= AGE_ADULT && !m.spouseId &&
    (m.role === ROLES.SON || m.role === ROLES.DAUGHTER)
  );
}

module.exports = {
  createInitialFamily, createMember, generateChild, generateSpouseForMember,
  getMemberById, getAliveMembers, getAdultUnmarried,
  randomName, clamp, randInt,
};
