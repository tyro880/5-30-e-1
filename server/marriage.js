const {
  MARRIAGE_PROPOSAL_CHANCE, DOWRY_RANGE, RIVAL_FAMILY_NAMES,
  AGE_MARRIAGE_MIN, GENDER, ROLES, EVENT_TYPES,
} = require('./constants');
const { randInt, getAdultUnmarried, randomName } = require('./family');

let nextAllianceId = 1;

function generateRivalFamily() {
  const surname = RIVAL_FAMILY_NAMES[randInt(0, RIVAL_FAMILY_NAMES.length - 1)];
  const prestige = randInt(10, 80);
  const headName = randomName(GENDER.MALE, surname);
  return {
    surname,
    prestige,
    headName,
    description: `${surname}氏，家主${headName}，声望${prestige}`,
  };
}

function generateProposal(member, familyData) {
  const rivalFamily = generateRivalFamily();
  const proposedGender = member.gender === GENDER.MALE ? GENDER.FEMALE : GENDER.MALE;
  const proposedName = randomName(proposedGender, rivalFamily.surname);
  const proposedAge = member.age + randInt(-3, 2);
  const proposedAttrs = {
    health: randInt(40, 85),
    intelligence: randInt(30, 80),
    charisma: randInt(30, 85),
    martial: randInt(20, 70),
  };
  const dowry = randInt(DOWRY_RANGE.MIN, DOWRY_RANGE.MAX);

  return {
    id: nextAllianceId++,
    memberId: member.id,
    memberName: member.name,
    rivalFamily,
    proposed: {
      name: proposedName,
      gender: proposedGender,
      age: proposedAge,
      attributes: proposedAttrs,
    },
    dowry,
    status: 'pending',
  };
}

function rollMarriageProposals(familyData) {
  const proposals = [];
  const unmarried = getAdultUnmarried(familyData);

  for (const member of unmarried) {
    const base = MARRIAGE_PROPOSAL_CHANCE.BASE;
    const charBonus = member.attributes.charisma * MARRIAGE_PROPOSAL_CHANCE.CHARISMA_BONUS;
    const prestBonus = Math.min(
      familyData.prestige * MARRIAGE_PROPOSAL_CHANCE.PRESTIGE_BONUS,
      MARRIAGE_PROPOSAL_CHANCE.PRESTIGE_CAP
    );
    const chance = base + charBonus + prestBonus;

    if (Math.random() < chance) {
      proposals.push(generateProposal(member, familyData));
    }
  }

  return proposals;
}

function acceptProposal(proposal, familyData) {
  const member = familyData.members.find(m => m.id === proposal.memberId);
  if (!member || !member.alive || member.spouseId) return null;

  const spouseRole = member.gender === GENDER.MALE ? ROLES.DAUGHTER_IN_LAW : ROLES.SON_IN_LAW;
  const isMarryingOut = member.gender === GENDER.FEMALE;

  const spouseMember = {
    id: familyData.members.length > 0 ? Math.max(...familyData.members.map(m => m.id)) + 1 : 1,
    name: proposal.proposed.name,
    gender: proposal.proposed.gender,
    age: proposal.proposed.age,
    role: spouseRole,
    alive: true,
    fatherId: null,
    motherId: null,
    spouseId: member.id,
    children: [],
    generation: member.generation,
    career: 'none',
    careerRank: 'none',
    careerYears: 0,
    attributes: proposal.proposed.attributes,
    marriageAlliance: {
      fromFamily: proposal.rivalFamily.surname,
      dowry: proposal.dowry,
      allianceId: proposal.id,
    },
  };

  member.spouseId = spouseMember.id;
  member.marriageAlliance = {
    toFamily: proposal.rivalFamily.surname,
    allianceId: proposal.id,
  };
  familyData.members.push(spouseMember);
  familyData.gold += proposal.dowry;

  if (!familyData.alliances) familyData.alliances = [];
  familyData.alliances.push({
    id: proposal.id,
    memberIdA: member.id,
    memberIdB: spouseMember.id,
    rivalFamily: proposal.rivalFamily,
    year: familyData.year,
    dowry: proposal.dowry,
  });

  const message = isMarryingOut
    ? `囍·${member.name}出适${proposal.rivalFamily.surname}氏，嫁妆${proposal.dowry}两`
    : `囍·${proposal.rivalFamily.surname}氏${proposal.proposed.name}归于${member.name}，妆奁${proposal.dowry}两`;

  return {
    type: EVENT_TYPES.MARRIAGE_PROPOSAL,
    memberId: member.id,
    message,
    spouse: spouseMember,
  };
}

function rejectProposal(proposal, familyData) {
  return {
    type: EVENT_TYPES.MARRIAGE_REJECT,
    memberId: proposal.memberId,
    message: `囍·婉拒${proposal.rivalFamily.surname}氏为${proposal.memberName}提亲`,
  };
}

module.exports = { rollMarriageProposals, acceptProposal, rejectProposal, generateRivalFamily };
