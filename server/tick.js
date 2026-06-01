const { EVENT_TYPES, AGE_ELDERLY, ROLES, GENDER } = require('./constants');
const { getAliveMembers, getMemberById, getAdultUnmarried, generateSpouseForMember, generateChild, randInt } = require('./family');
const { rollDeath, rollBirth, rollMarriage, processCareerEvent, rollDisaster, rollFortune } = require('./events');
const { settleEconomy } = require('./economy');
const { rollMarriageProposals } = require('./marriage');
const { processRetainerLoyalty, applyRetainerEffects } = require('./retainer');

function tickYear(familyData) {
  const events = [];
  familyData.year++;
  familyData.totalYears++;

  if (!familyData.alliances) familyData.alliances = [];
  if (!familyData.retainers) familyData.retainers = [];

  const alive = getAliveMembers(familyData);

  for (const member of alive) {
    member.age++;

    if (member.age > AGE_ELDERLY) {
      member.attributes.health -= randInt(1, 5);
    }
    if (member.attributes.health < 0) member.attributes.health = 0;
  }

  for (const member of [...alive]) {
    if (!member.alive) continue;
    if (rollDeath(member)) {
      member.alive = false;
      events.push({
        type: EVENT_TYPES.DEATH,
        memberId: member.id,
        message: `${member.name}（${member.age}岁）不幸离世`,
      });
    }
  }

  // Marriage proposals (alliance system) - generated for frontend to decide
  const proposals = rollMarriageProposals(familyData);

  // Auto-marry those who don't get proposals (original simple marriage)
  const unmarried = getAdultUnmarried(familyData);
  const proposedMemberIds = new Set(proposals.map(p => p.memberId));
  for (const member of unmarried) {
    if (proposedMemberIds.has(member.id)) continue;
    if (rollMarriage(member)) {
      const spouse = generateSpouseForMember(member, familyData);
      events.push({
        type: EVENT_TYPES.MARRIAGE,
        memberId: member.id,
        message: `${member.name}与${spouse.name}喜结连理`,
      });
    }
  }

  const couples = [];
  for (const member of getAliveMembers(familyData)) {
    if (member.gender === GENDER.MALE && member.spouseId) {
      const spouse = getMemberById(familyData, member.spouseId);
      if (spouse && spouse.alive) {
        couples.push({ father: member, mother: spouse });
      }
    }
  }
  for (const { father, mother } of couples) {
    if (rollBirth(father, mother)) {
      const child = generateChild(father, mother, familyData);
      events.push({
        type: EVENT_TYPES.BIRTH,
        memberId: child.id,
        message: `${father.name}与${mother.name}喜得${child.gender === GENDER.MALE ? '麟儿' : '千金'}，取名${child.name}`,
      });
    }
  }

  // Retainer loyalty processing
  const retainerEvents = processRetainerLoyalty(familyData);
  events.push(...retainerEvents);

  // Retainer effects (computed before career/disasters so tutor bonus applies to exams)
  const retainerEffects = applyRetainerEffects(familyData);

  for (const member of getAliveMembers(familyData)) {
    const careerEvent = processCareerEvent(member, retainerEffects.tutorBonus);
    if (careerEvent) {
      if (careerEvent.prestige) familyData.prestige += careerEvent.prestige;
      if (careerEvent.gold) familyData.gold += careerEvent.gold;
      events.push(careerEvent);
    }
  }

  const disaster = rollDisaster(familyData);
  if (disaster) {
    let goldLoss = disaster.goldLoss || 0;
    // Guard reduces theft/bandit losses
    if (disaster.type === 'bandit' && retainerEffects.guardBonus > 0) {
      goldLoss = Math.max(0, goldLoss - retainerEffects.guardBonus);
      disaster.message += `（护院奋力抵御，减损${retainerEffects.guardBonus}两）`;
    }
    if (goldLoss) familyData.gold -= goldLoss;
    if (disaster.healthLoss) {
      for (const m of getAliveMembers(familyData)) {
        m.attributes.health -= disaster.healthLoss;
        if (m.attributes.health < 0) m.attributes.health = 0;
      }
    }
    events.push({ type: EVENT_TYPES.DISASTER, message: disaster.message });
  }

  const fortune = rollFortune(familyData);
  if (fortune) {
    if (fortune.goldGain) familyData.gold += fortune.goldGain;
    if (fortune.prestigeGain) familyData.prestige += fortune.prestigeGain;
    events.push({ type: EVENT_TYPES.FORTUNE, message: fortune.message });
  }

  const economy = settleEconomy(familyData);

  return { events, economy, year: familyData.year, proposals, retainerEffects };
}

module.exports = { tickYear };
