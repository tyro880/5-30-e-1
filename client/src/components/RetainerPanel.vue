<template>
  <div class="retainer-panel">
    <h3 class="panel-title">门 客</h3>

    <!-- Current retainers -->
    <div class="section" v-if="retainers.length">
      <h4 class="section-title">在府门客</h4>
      <div
        v-for="r in retainers"
        :key="r.id"
        class="retainer-card"
        :class="'type-' + r.type"
      >
        <div class="retainer-top">
          <span class="type-badge" :class="r.type">{{ r.typeName }}</span>
          <span class="retainer-name">{{ r.name }}</span>
          <span class="years-tag">{{ r.yearsWithoutRaise }}年未加俸</span>
        </div>

        <div class="retainer-attrs">
          <span class="attr-main">
            <template v-if="r.type === 'guard'">武艺 <strong>{{ r.attributes.martial }}</strong></template>
            <template v-if="r.type === 'accountant'">智谋 <strong>{{ r.attributes.intelligence }}</strong></template>
            <template v-if="r.type === 'tutor'">魅力 <strong>{{ r.attributes.charisma }}</strong></template>
          </span>
          <span class="salary-info">年俸 {{ r.salary }}两</span>
        </div>

        <!-- Loyalty progress bar -->
        <div class="loyalty-row">
          <span class="loyalty-label">忠诚</span>
          <div class="loyalty-bar-bg">
            <div
              class="loyalty-bar"
              :class="loyaltyBarClass(r.loyalty)"
              :style="{ width: r.loyalty + '%' }"
            ></div>
          </div>
          <span class="loyalty-value" :class="loyaltyClass(r.loyalty)">{{ r.loyalty }}</span>
        </div>

        <div class="retainer-actions">
          <button class="btn-raise" @click="$emit('raise', r.id)" :disabled="gold < r.salary">
            加俸 ({{ r.salary }}两)
          </button>
          <button class="btn-dismiss" @click="$emit('dismiss', r.id)">辞退</button>
        </div>

        <div class="retainer-effect">
          <template v-if="r.type === 'guard'">减产业失窃 {{ Math.floor(r.attributes.martial * 0.5) }}%</template>
          <template v-if="r.type === 'accountant'">增收成 {{ Math.floor(r.attributes.intelligence * 0.3) }}%</template>
          <template v-if="r.type === 'tutor'">提求学率 {{ Math.floor(r.attributes.charisma * 0.4) }}%</template>
        </div>
      </div>
    </div>
    <div class="empty-state" v-else>
      <p>尚无门客投效</p>
    </div>

    <!-- Recruit pool -->
    <div class="section">
      <h4 class="section-title">待募贤才</h4>
      <div class="recruit-list">
        <div
          v-for="r in recruitPool"
          :key="r.id"
          class="recruit-card"
          :class="'type-' + r.type"
        >
          <div class="recruit-top">
            <span class="type-badge" :class="r.type">{{ r.typeName }}</span>
            <span class="recruit-name">{{ r.name }}</span>
          </div>
          <div class="recruit-attrs">
            <template v-if="r.type === 'guard'">武艺 <strong>{{ r.attributes.martial }}</strong></template>
            <template v-if="r.type === 'accountant'">智谋 <strong>{{ r.attributes.intelligence }}</strong></template>
            <template v-if="r.type === 'tutor'">魅力 <strong>{{ r.attributes.charisma }}</strong></template>
          </div>
          <div class="recruit-bottom">
            <span class="hire-cost">聘金 {{ r.hireCost }}两</span>
            <button class="btn-hire" @click="$emit('hire', r.id)" :disabled="gold < r.hireCost">
              招募
            </button>
          </div>
        </div>
      </div>
      <p class="recruit-hint" v-if="!recruitPool.length">今年无贤才可募</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  retainers: { type: Array, default: () => [] },
  recruitPool: { type: Array, default: () => [] },
  gold: { type: Number, default: 0 },
})

defineEmits(['hire', 'raise', 'dismiss'])

function loyaltyClass(loyalty) {
  if (loyalty >= 70) return 'high'
  if (loyalty >= 40) return 'mid'
  return 'low'
}

function loyaltyBarClass(loyalty) {
  if (loyalty >= 70) return 'bar-high'
  if (loyalty >= 40) return 'bar-mid'
  return 'bar-low'
}
</script>

<style scoped>
.retainer-panel {
  margin-top: 14px;
  border-top: 2px solid var(--border);
  padding-top: 10px;
}

.panel-title {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 20px;
  text-align: center;
  padding: 6px;
  letter-spacing: 6px;
  color: #2e5e4e;
}

.section {
  padding: 8px 0;
}

.section-title {
  font-size: 13px;
  color: var(--ink-light);
  margin-bottom: 8px;
  padding-left: 8px;
  border-left: 3px solid #2e7d6e;
  font-weight: bold;
}

/* ─── Retainer Card ─── */
.retainer-card {
  padding: 10px 12px;
  margin-bottom: 10px;
  border-radius: 8px;
  border: 1.5px solid #5d8a7a;
  background: rgba(46, 125, 110, 0.03);
  transition: border-color 0.2s;
}

.retainer-card.type-guard { border-color: #bf360c; background: rgba(191, 54, 12, 0.03); }
.retainer-card.type-accountant { border-color: #1565c0; background: rgba(21, 101, 192, 0.03); }
.retainer-card.type-tutor { border-color: #2e7d32; background: rgba(46, 125, 50, 0.03); }

.retainer-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.type-badge {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 3px;
  color: #fff;
  font-weight: bold;
}

.type-badge.guard { background: #bf360c; }
.type-badge.accountant { background: #1565c0; }
.type-badge.tutor { background: #2e7d32; }

.retainer-name {
  font-weight: bold;
  font-size: 13px;
}

.years-tag {
  margin-left: auto;
  font-size: 10px;
  color: #c62828;
  opacity: 0.8;
}

.retainer-attrs {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--ink-light);
  margin-bottom: 8px;
}

.attr-main strong {
  color: var(--ink);
}

.salary-info {
  margin-left: auto;
  color: var(--gold);
  font-size: 11px;
}

/* ─── Loyalty Bar ─── */
.loyalty-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.loyalty-label {
  font-size: 11px;
  color: var(--ink-light);
  width: 28px;
  flex-shrink: 0;
}

.loyalty-bar-bg {
  flex: 1;
  height: 10px;
  background: rgba(0, 0, 0, 0.08);
  border-radius: 5px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.loyalty-bar {
  height: 100%;
  border-radius: 5px;
  transition: width 0.4s ease, background 0.3s;
}

.loyalty-bar.bar-high { background: linear-gradient(to right, #43a047, #66bb6a); }
.loyalty-bar.bar-mid { background: linear-gradient(to right, #f9a825, #ffca28); }
.loyalty-bar.bar-low { background: linear-gradient(to right, #c62828, #ef5350); }

.loyalty-value {
  font-size: 11px;
  font-weight: bold;
  width: 22px;
  text-align: right;
}

.loyalty-value.high { color: #2e7d32; }
.loyalty-value.mid { color: #e65100; }
.loyalty-value.low { color: #c62828; }

/* ─── Retainer Actions ─── */
.retainer-actions {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
}

.btn-raise {
  flex: 1;
  padding: 5px 8px;
  font-size: 11px;
  font-family: 'ZCOOL XiaoWei', serif;
  background: #2e7d6e;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-raise:hover:not(:disabled) {
  background: #1b5e50;
  box-shadow: 0 2px 6px rgba(46, 125, 110, 0.3);
}

.btn-raise:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-dismiss {
  padding: 5px 10px;
  font-size: 11px;
  font-family: 'ZCOOL XiaoWei', serif;
  background: transparent;
  color: var(--ink-light);
  border: 1px solid var(--border);
  border-radius: 4px;
  cursor: pointer;
}

.btn-dismiss:hover {
  background: rgba(198, 40, 40, 0.08);
  border-color: #c62828;
  color: #c62828;
}

.retainer-effect {
  font-size: 10px;
  color: #4a7c59;
  font-style: italic;
  padding: 3px 6px;
  background: rgba(46, 125, 50, 0.06);
  border-radius: 3px;
}

/* ─── Recruit Cards (水墨 ink-wash style) ─── */
.recruit-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recruit-card {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1.5px dashed #8b9e97;
  background:
    linear-gradient(135deg, rgba(46, 94, 78, 0.02) 0%, rgba(255,255,255,0.4) 50%, rgba(46, 94, 78, 0.02) 100%);
  position: relative;
  overflow: hidden;
  transition: all 0.2s;
}

.recruit-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(ellipse at 10% 90%, rgba(46, 125, 110, 0.06) 0%, transparent 60%),
    radial-gradient(ellipse at 90% 10%, rgba(46, 125, 110, 0.04) 0%, transparent 60%);
  pointer-events: none;
}

.recruit-card.type-guard {
  border-color: #d4836a;
}

.recruit-card.type-accountant {
  border-color: #6a8eb8;
}

.recruit-card.type-tutor {
  border-color: #6aad73;
}

.recruit-card:hover {
  border-style: solid;
  box-shadow: 0 2px 8px rgba(46, 94, 78, 0.15);
  transform: translateY(-1px);
}

.recruit-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.recruit-name {
  font-weight: bold;
  font-size: 13px;
}

.recruit-attrs {
  font-size: 12px;
  color: var(--ink-light);
  margin-bottom: 6px;
}

.recruit-attrs strong {
  color: var(--ink);
}

.recruit-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.hire-cost {
  font-size: 12px;
  color: var(--gold);
  font-weight: bold;
}

.btn-hire {
  padding: 4px 12px;
  font-size: 12px;
  font-family: 'ZCOOL XiaoWei', serif;
  background: #2e7d6e;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-hire:hover:not(:disabled) {
  background: #1b5e50;
  box-shadow: 0 2px 6px rgba(46, 125, 110, 0.3);
}

.btn-hire:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.empty-state {
  text-align: center;
  padding: 16px;
  color: var(--ink-light);
  font-size: 13px;
}

.recruit-hint {
  text-align: center;
  font-size: 12px;
  color: var(--ink-light);
  padding: 10px;
}
</style>
