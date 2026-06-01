const express = require('express');
const cors = require('cors');
const { createInitialFamily, getMemberById, getAliveMembers } = require('./family');
const { tickYear } = require('./tick');
const { CAREER_PATHS, PROPERTY_TYPES, PROPERTY_COST, AGE_ADULT } = require('./constants');
const { acceptProposal, rejectProposal } = require('./marriage');
const { generateRecruitPool, hireRetainer, raiseRetainerSalary, dismissRetainer } = require('./retainer');

const app = express();
app.use(cors());
app.use(express.json());

let familyData = null;
let pendingProposals = [];
let currentRecruitPool = [];

app.post('/api/new-game', (req, res) => {
  familyData = createInitialFamily();
  familyData.alliances = [];
  familyData.retainers = [];
  pendingProposals = [];
  currentRecruitPool = generateRecruitPool();
  res.json({ success: true, data: familyData });
});

app.get('/api/state', (req, res) => {
  if (!familyData) {
    return res.status(400).json({ error: '游戏未开始' });
  }
  res.json({ data: familyData });
});

app.post('/api/next-year', (req, res) => {
  if (!familyData) {
    return res.status(400).json({ error: '游戏未开始' });
  }
  const result = tickYear(familyData);
  pendingProposals = result.proposals || [];
  currentRecruitPool = generateRecruitPool();
  res.json({ success: true, result, data: familyData });
});

app.post('/api/assign-career', (req, res) => {
  if (!familyData) {
    return res.status(400).json({ error: '游戏未开始' });
  }
  const { memberId, career } = req.body;
  const member = getMemberById(familyData, memberId);
  if (!member) return res.status(404).json({ error: '成员不存在' });
  if (!member.alive) return res.status(400).json({ error: '成员已故' });
  if (member.age < AGE_ADULT) return res.status(400).json({ error: '成员未成年' });
  if (member.career !== CAREER_PATHS.NONE) return res.status(400).json({ error: '已有职业' });

  const validCareers = [CAREER_PATHS.IMPERIAL_EXAM, CAREER_PATHS.MILITARY, CAREER_PATHS.COMMERCE];
  if (!validCareers.includes(career)) {
    return res.status(400).json({ error: '无效职业' });
  }

  member.career = career;
  member.careerYears = 0;
  if (career === CAREER_PATHS.IMPERIAL_EXAM) member.careerRank = 'none';
  else if (career === CAREER_PATHS.MILITARY) member.careerRank = 'soldier';
  else if (career === CAREER_PATHS.COMMERCE) member.careerRank = 'peddler';

  res.json({ success: true, member });
});

app.post('/api/buy-property', (req, res) => {
  if (!familyData) {
    return res.status(400).json({ error: '游戏未开始' });
  }
  const { type } = req.body;
  const cost = PROPERTY_COST[type];
  if (!cost) return res.status(400).json({ error: '无效产业类型' });
  if (familyData.gold < cost) return res.status(400).json({ error: '金两不足' });

  familyData.gold -= cost;
  const names = { farmland: '良田', shop: '商铺', workshop: '工坊', manor: '庄园' };
  const prop = {
    id: familyData.nextPropertyId++,
    type,
    name: `${names[type]}${familyData.nextPropertyId - 1}`,
    level: 1,
  };
  familyData.properties.push(prop);
  res.json({ success: true, property: prop, gold: familyData.gold });
});

app.get('/api/member/:id', (req, res) => {
  if (!familyData) {
    return res.status(400).json({ error: '游戏未开始' });
  }
  const member = getMemberById(familyData, parseInt(req.params.id));
  if (!member) return res.status(404).json({ error: '成员不存在' });
  res.json({ data: member });
});

// --- Marriage Alliance Endpoints ---

app.get('/api/proposals', (req, res) => {
  res.json({ data: pendingProposals });
});

app.post('/api/proposal/accept', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });
  const { proposalId } = req.body;
  const proposal = pendingProposals.find(p => p.id === proposalId);
  if (!proposal) return res.status(404).json({ error: '提亲不存在' });

  const result = acceptProposal(proposal, familyData);
  if (!result) return res.status(400).json({ error: '该成员已婚或已故' });

  pendingProposals = pendingProposals.filter(p => p.id !== proposalId);
  res.json({ success: true, event: result, data: familyData });
});

app.post('/api/proposal/reject', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });
  const { proposalId } = req.body;
  const proposal = pendingProposals.find(p => p.id === proposalId);
  if (!proposal) return res.status(404).json({ error: '提亲不存在' });

  const result = rejectProposal(proposal, familyData);
  pendingProposals = pendingProposals.filter(p => p.id !== proposalId);
  res.json({ success: true, event: result });
});

app.get('/api/alliances', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });
  res.json({ data: familyData.alliances || [] });
});

// --- Retainer Endpoints ---

app.get('/api/retainers', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });
  res.json({ data: familyData.retainers || [] });
});

app.get('/api/retainer-pool', (req, res) => {
  res.json({ data: currentRecruitPool });
});

app.post('/api/retainer/hire', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });
  const { retainerId } = req.body;
  const result = hireRetainer(familyData, retainerId, currentRecruitPool);
  if (result.error) return res.status(400).json({ error: result.error });
  currentRecruitPool = currentRecruitPool.filter(r => r.id !== retainerId);
  res.json({ success: true, retainer: result.retainer, gold: familyData.gold });
});

app.post('/api/retainer/raise', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });
  const { retainerId } = req.body;
  const result = raiseRetainerSalary(familyData, retainerId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json({ success: true, retainer: result.retainer, gold: familyData.gold });
});

app.post('/api/retainer/dismiss', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });
  const { retainerId } = req.body;
  const result = dismissRetainer(familyData, retainerId);
  if (result.error) return res.status(400).json({ error: result.error });
  res.json({ success: true, removed: result.removed });
});

// --- Tree Data Endpoint (nested JSON for tree rendering) ---

app.get('/api/tree', (req, res) => {
  if (!familyData) return res.status(400).json({ error: '游戏未开始' });

  function buildTreeNode(memberId) {
    const member = getMemberById(familyData, memberId);
    if (!member) return null;

    const node = {
      id: member.id,
      name: member.name,
      gender: member.gender,
      age: member.age,
      alive: member.alive,
      role: member.role,
      career: member.career,
      careerRank: member.careerRank,
      generation: member.generation,
      attributes: member.attributes,
      marriageAlliance: member.marriageAlliance || null,
      spouse: null,
      children: [],
    };

    if (member.spouseId) {
      const spouse = getMemberById(familyData, member.spouseId);
      if (spouse) {
        node.spouse = {
          id: spouse.id,
          name: spouse.name,
          gender: spouse.gender,
          age: spouse.age,
          alive: spouse.alive,
          role: spouse.role,
          attributes: spouse.attributes,
          marriageAlliance: spouse.marriageAlliance || null,
        };
      }
    }

    const childMembers = familyData.members.filter(m =>
      m.fatherId === memberId || (member.gender === 'female' && m.motherId === memberId)
    );
    for (const child of childMembers) {
      const childNode = buildTreeNode(child.id);
      if (childNode) node.children.push(childNode);
    }

    return node;
  }

  const patriarch = familyData.members.find(m => m.role === 'patriarch');
  if (!patriarch) return res.json({ data: null });

  const tree = buildTreeNode(patriarch.id);
  res.json({ data: tree, alliances: familyData.alliances || [] });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`家族模拟器后端运行于 http://localhost:${PORT}`);
});
