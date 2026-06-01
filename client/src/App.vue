<template>
  <div class="app" v-if="gameStarted">
    <header class="top-bar">
      <div class="title-section">
        <h1>{{ familyData.surname }}氏家族</h1>
        <span class="year-badge">第 {{ familyData.year }} 年</span>
      </div>
      <div class="stats-section">
        <span class="stat gold">金两：{{ familyData.gold }}</span>
        <span class="stat prestige">声望：{{ familyData.prestige }}</span>
        <span class="stat members">族人：{{ aliveCount }}人</span>
      </div>
      <button class="btn-next-year" @click="handleNextYear" :disabled="loading">
        {{ loading ? '推演中...' : '▶ 下一年' }}
      </button>
    </header>

    <main class="main-content">
      <aside class="left-panel">
        <FamilyTree
          :members="familyData.members"
          :selectedId="selectedMemberId"
          :alliances="familyData.alliances || []"
          @select="selectMember"
          @show-alliances="showAlliances = true"
        />
      </aside>

      <section class="center-panel">
        <MemberCard
          v-if="selectedMember"
          :member="selectedMember"
          :familyData="familyData"
          @assign-career="handleAssignCareer"
        />
        <div v-else class="placeholder">
          <p>点击左侧族人查看详情</p>
          <p class="hint">滚轮缩放 · 拖拽平移 · 双击折叠/展开</p>
        </div>
      </section>

      <aside class="right-panel" :class="{ collapsed: rightPanelCollapsed }">
        <Ledger :economy="lastEconomy" :properties="familyData.properties" :gold="familyData.gold" @buy="handleBuyProperty" />
        <RetainerPanel
          :retainers="familyData.retainers || []"
          :recruitPool="recruitPool"
          :gold="familyData.gold"
          @hire="handleHireRetainer"
          @raise="handleRaiseRetainer"
          @dismiss="handleDismissRetainer"
        />
      </aside>

      <button
        class="btn-toggle-right"
        v-if="isSmallScreen"
        @click="rightPanelCollapsed = !rightPanelCollapsed"
      >
        {{ rightPanelCollapsed ? '▲ 账本/门客' : '▼ 收起' }}
      </button>
    </main>

    <EventLog v-if="showEvents" :events="lastEvents" :year="familyData.year" @close="showEvents = false" />

    <MarriageProposal
      v-if="showProposals && pendingProposals.length"
      :proposals="pendingProposals"
      @accept="handleAcceptProposal"
      @reject="handleRejectProposal"
      @close="showProposals = false"
    />

    <AllianceOverview
      v-if="showAlliances"
      :alliances="familyData.alliances || []"
      :members="familyData.members"
      @close="showAlliances = false"
    />
  </div>

  <div class="start-screen" v-else>
    <div class="start-box">
      <h1>家 族 模 拟 器</h1>
      <p class="subtitle">太吾传 · 百年兴衰</p>
      <button class="btn-start" @click="startGame">开启家族</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  newGame, nextYear, assignCareer, buyProperty,
  acceptProposal, rejectProposal, getRetainerPool,
  hireRetainer, raiseRetainer, dismissRetainer,
} from './api.js'
import FamilyTree from './components/FamilyTree.vue'
import MemberCard from './components/MemberCard.vue'
import EventLog from './components/EventLog.vue'
import Ledger from './components/Ledger.vue'
import RetainerPanel from './components/RetainerPanel.vue'
import MarriageProposal from './components/MarriageProposal.vue'
import AllianceOverview from './components/AllianceOverview.vue'

const gameStarted = ref(false)
const familyData = ref(null)
const selectedMemberId = ref(null)
const showEvents = ref(false)
const showProposals = ref(false)
const showAlliances = ref(false)
const lastEvents = ref([])
const lastEconomy = ref(null)
const loading = ref(false)
const pendingProposals = ref([])
const recruitPool = ref([])

const rightPanelCollapsed = ref(false)
const isSmallScreen = ref(false)

function checkScreenSize() {
  isSmallScreen.value = window.innerWidth < 1200
  if (isSmallScreen.value) rightPanelCollapsed.value = true
  else rightPanelCollapsed.value = false
}

onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
})

const aliveCount = computed(() => {
  if (!familyData.value) return 0
  return familyData.value.members.filter(m => m.alive).length
})

const selectedMember = computed(() => {
  if (!familyData.value || !selectedMemberId.value) return null
  return familyData.value.members.find(m => m.id === selectedMemberId.value)
})

async function startGame() {
  const res = await newGame()
  if (res.success) {
    familyData.value = res.data
    gameStarted.value = true
    await refreshRecruitPool()
  }
}

async function refreshRecruitPool() {
  const res = await getRetainerPool()
  if (res.data) {
    recruitPool.value = res.data
  }
}

async function handleNextYear() {
  loading.value = true
  const res = await nextYear()
  if (res.success) {
    familyData.value = res.data
    lastEvents.value = res.result.events
    lastEconomy.value = res.result.economy

    // Handle proposals
    if (res.result.proposals && res.result.proposals.length > 0) {
      pendingProposals.value = res.result.proposals
      showProposals.value = true
    } else {
      pendingProposals.value = []
    }

    if (res.result.events.length > 0) {
      showEvents.value = true
    }

    await refreshRecruitPool()
  }
  loading.value = false
}

async function handleAssignCareer({ memberId, career }) {
  const res = await assignCareer(memberId, career)
  if (res.success) {
    const idx = familyData.value.members.findIndex(m => m.id === memberId)
    if (idx >= 0) {
      familyData.value.members[idx] = res.member
      familyData.value = { ...familyData.value }
    }
  }
}

async function handleBuyProperty(type) {
  const res = await buyProperty(type)
  if (res.success) {
    familyData.value.properties.push(res.property)
    familyData.value.gold = res.gold
  }
}

async function handleAcceptProposal(proposalId) {
  const res = await acceptProposal(proposalId)
  if (res.success) {
    familyData.value = res.data
    pendingProposals.value = pendingProposals.value.filter(p => p.id !== proposalId)
    lastEvents.value.push(res.event)
    if (pendingProposals.value.length === 0) {
      showProposals.value = false
    }
  }
}

async function handleRejectProposal(proposalId) {
  const res = await rejectProposal(proposalId)
  if (res.success) {
    pendingProposals.value = pendingProposals.value.filter(p => p.id !== proposalId)
    lastEvents.value.push(res.event)
    if (pendingProposals.value.length === 0) {
      showProposals.value = false
    }
  }
}

async function handleHireRetainer(retainerId) {
  const res = await hireRetainer(retainerId)
  if (res.success) {
    familyData.value.retainers.push(res.retainer)
    familyData.value.gold = res.gold
    recruitPool.value = recruitPool.value.filter(r => r.id !== retainerId)
    familyData.value = { ...familyData.value }
  }
}

async function handleRaiseRetainer(retainerId) {
  const res = await raiseRetainer(retainerId)
  if (res.success) {
    const idx = familyData.value.retainers.findIndex(r => r.id === retainerId)
    if (idx >= 0) {
      familyData.value.retainers[idx] = res.retainer
    }
    familyData.value.gold = res.gold
    familyData.value = { ...familyData.value }
  }
}

async function handleDismissRetainer(retainerId) {
  const res = await dismissRetainer(retainerId)
  if (res.success) {
    familyData.value.retainers = familyData.value.retainers.filter(r => r.id !== retainerId)
    familyData.value = { ...familyData.value }
  }
}

function selectMember(id) {
  selectedMemberId.value = id
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --parchment: #f4e8c1;
  --parchment-dark: #d4c4a0;
  --ink: #2c1810;
  --ink-light: #5c3d2e;
  --gold: #b8860b;
  --red: #8b0000;
  --green: #2e5e1e;
  --border: #8b7355;
  --shadow: rgba(44, 24, 16, 0.3);
}

body {
  font-family: 'ZCOOL XiaoWei', 'SimSun', serif;
  background: var(--parchment);
  color: var(--ink);
  min-height: 100vh;
  background-image:
    radial-gradient(ellipse at top left, rgba(139, 115, 85, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at bottom right, rgba(139, 115, 85, 0.15) 0%, transparent 50%);
}

.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: linear-gradient(to bottom, #3d2b1f, #2c1810);
  color: var(--parchment);
  border-bottom: 3px solid var(--gold);
  box-shadow: 0 2px 8px var(--shadow);
}

.title-section h1 {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 28px;
  letter-spacing: 4px;
}

.year-badge {
  margin-left: 16px;
  padding: 2px 12px;
  background: var(--gold);
  color: var(--ink);
  border-radius: 4px;
  font-size: 14px;
}

.stats-section {
  display: flex;
  gap: 20px;
}

.stat {
  padding: 4px 12px;
  border: 1px solid var(--gold);
  border-radius: 4px;
  font-size: 14px;
}

.stat.gold { color: #ffd700; }
.stat.prestige { color: #ff9; }
.stat.members { color: #aef; }

.btn-next-year {
  padding: 10px 28px;
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 20px;
  background: linear-gradient(to bottom, #8b0000, #5c0000);
  color: var(--parchment);
  border: 2px solid var(--gold);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  letter-spacing: 2px;
}

.btn-next-year:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 0 12px rgba(184, 134, 11, 0.5);
}

.btn-next-year:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
  gap: 0;
}

.left-panel {
  width: 40%;
  min-width: 500px;
  border-right: 2px solid var(--border);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.3);
  padding: 0;
}

.center-panel {
  width: 30%;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.right-panel {
  width: 25%;
  min-width: 240px;
  border-left: 2px solid var(--border);
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.3);
  padding: 12px;
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.right-panel.collapsed {
  position: absolute;
  bottom: 0;
  right: 0;
  left: 0;
  width: 100%;
  height: 60vh;
  z-index: 800;
  border-left: none;
  border-top: 2px solid var(--border);
  transform: translateY(100%);
  opacity: 0;
  pointer-events: none;
}

.btn-toggle-right {
  display: none;
}

@media (max-width: 1200px) {
  .left-panel {
    width: 55%;
    min-width: 0;
  }

  .center-panel {
    width: 45%;
  }

  .right-panel {
    position: fixed;
    bottom: 0;
    right: 0;
    left: 0;
    width: 100%;
    height: 55vh;
    z-index: 800;
    border-left: none;
    border-top: 3px solid var(--gold);
    border-radius: 12px 12px 0 0;
    box-shadow: 0 -4px 20px var(--shadow);
    transform: translateY(0);
    opacity: 1;
    pointer-events: auto;
    overflow-y: auto;
  }

  .right-panel.collapsed {
    transform: translateY(100%);
    opacity: 0;
    pointer-events: none;
  }

  .btn-toggle-right {
    display: block;
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    z-index: 850;
    padding: 8px 24px;
    font-family: 'ZCOOL XiaoWei', serif;
    font-size: 14px;
    background: linear-gradient(to bottom, #3d2b1f, #2c1810);
    color: var(--parchment);
    border: 2px solid var(--gold);
    border-bottom: none;
    border-radius: 8px 8px 0 0;
    cursor: pointer;
    letter-spacing: 2px;
  }

  .btn-toggle-right:hover {
    background: linear-gradient(to bottom, #5c3d2e, #3d2b1f);
  }
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  color: var(--ink-light);
  opacity: 0.6;
  gap: 8px;
}

.placeholder .hint {
  font-size: 13px;
}

.start-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2c1810, #3d2b1f, #2c1810);
  background-size: 400% 400%;
  animation: bgShift 8s ease infinite;
}

@keyframes bgShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.start-box {
  text-align: center;
  padding: 60px 80px;
  border: 3px solid var(--gold);
  border-radius: 12px;
  background: rgba(244, 232, 193, 0.05);
  backdrop-filter: blur(4px);
}

.start-box h1 {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 52px;
  color: var(--parchment);
  letter-spacing: 12px;
  margin-bottom: 12px;
  text-shadow: 0 0 20px rgba(184, 134, 11, 0.5);
}

.start-box .subtitle {
  font-size: 18px;
  color: var(--gold);
  margin-bottom: 40px;
  letter-spacing: 4px;
}

.btn-start {
  padding: 14px 48px;
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 24px;
  background: linear-gradient(to bottom, var(--gold), #8b6508);
  color: var(--ink);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  letter-spacing: 4px;
  transition: all 0.3s;
}

.btn-start:hover {
  transform: scale(1.08);
  box-shadow: 0 0 24px rgba(184, 134, 11, 0.6);
}
</style>
