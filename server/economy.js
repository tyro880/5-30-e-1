const { PROPERTY_INCOME, PROPERTY_TYPES, COMMERCE_RANKS, CAREER_PATHS } = require('./constants');
const { getAliveMembers } = require('./family');
const { calculateRetainerSalaries, applyRetainerEffects } = require('./retainer');

function calculateYearlyIncome(familyData) {
  let totalIncome = 0;
  const details = [];

  const retainerEffects = applyRetainerEffects(familyData);

  for (const prop of familyData.properties) {
    const baseIncome = PROPERTY_INCOME[prop.type] || 0;
    let income = baseIncome * prop.level;
    income += Math.floor(income * retainerEffects.accountantBonus / 100);
    totalIncome += income;
    details.push({ property: prop.name, type: prop.type, income });
  }

  const aliveMembers = getAliveMembers(familyData);
  for (const member of aliveMembers) {
    if (member.career === CAREER_PATHS.COMMERCE) {
      const rankBonus = { peddler: 30, merchant: 80, magnate: 200, tycoon: 500 };
      const bonus = rankBonus[member.careerRank] || 0;
      if (bonus > 0) {
        totalIncome += bonus;
        details.push({ property: `${member.name}经商`, type: 'commerce', income: bonus });
      }
    }
    if (member.career === CAREER_PATHS.IMPERIAL_EXAM) {
      const rankBonus = { xiucai: 20, juren: 60, jinshi: 150, zhuangyuan: 400 };
      const bonus = rankBonus[member.careerRank] || 0;
      if (bonus > 0) {
        totalIncome += bonus;
        details.push({ property: `${member.name}俸禄`, type: 'salary', income: bonus });
      }
    }
  }

  if (retainerEffects.accountantBonus > 0) {
    details.push({ property: '账房增益', type: 'retainer', income: 0 });
  }

  return { totalIncome, details };
}

function calculateYearlyExpense(familyData) {
  const aliveCount = getAliveMembers(familyData).length;
  const livingCost = aliveCount * 20;
  const propertyCost = familyData.properties.length * 10;
  const retainerSalary = calculateRetainerSalaries(familyData);
  return {
    totalExpense: livingCost + propertyCost + retainerSalary,
    details: [
      { item: '族人生活', cost: livingCost },
      { item: '产业维护', cost: propertyCost },
      { item: '门客俸禄', cost: retainerSalary },
    ],
  };
}

function settleEconomy(familyData) {
  const income = calculateYearlyIncome(familyData);
  const expense = calculateYearlyExpense(familyData);
  const net = income.totalIncome - expense.totalExpense;
  familyData.gold += net;
  if (familyData.gold < 0) familyData.gold = 0;
  return {
    income,
    expense,
    net,
    totalGold: familyData.gold,
  };
}

module.exports = { calculateYearlyIncome, calculateYearlyExpense, settleEconomy };
