<template>
  <div class="ledger">
    <h3 class="panel-title">年度账本</h3>

    <div class="section" v-if="economy">
      <h4 class="section-title">收入</h4>
      <div class="ledger-row" v-for="item in economy.income.details" :key="item.property">
        <span class="item-name">{{ item.property }}</span>
        <span class="item-value income">+{{ item.income }}</span>
      </div>
      <div class="ledger-total">
        <span>总收入</span>
        <span class="income">+{{ economy.income.totalIncome }}</span>
      </div>

      <h4 class="section-title">支出</h4>
      <div class="ledger-row" v-for="item in economy.expense.details" :key="item.item">
        <span class="item-name">{{ item.item }}</span>
        <span class="item-value expense">-{{ item.cost }}</span>
      </div>
      <div class="ledger-total">
        <span>总支出</span>
        <span class="expense">-{{ economy.expense.totalExpense }}</span>
      </div>

      <div class="ledger-net">
        <span>年度结余</span>
        <span :class="economy.net >= 0 ? 'income' : 'expense'">
          {{ economy.net >= 0 ? '+' : '' }}{{ economy.net }}
        </span>
      </div>
    </div>

    <div class="section">
      <h4 class="section-title">家族产业</h4>
      <div class="property-list">
        <div class="property-item" v-for="prop in properties" :key="prop.id">
          <span class="prop-icon">{{ propIcon(prop.type) }}</span>
          <span class="prop-name">{{ prop.name }}</span>
        </div>
      </div>
    </div>

    <div class="section">
      <h4 class="section-title">购置产业</h4>
      <div class="buy-grid">
        <button
          v-for="opt in buyOptions"
          :key="opt.type"
          class="buy-btn"
          :disabled="gold < opt.cost"
          @click="$emit('buy', opt.type)"
        >
          <span class="buy-icon">{{ opt.icon }}</span>
          <span class="buy-name">{{ opt.name }}</span>
          <span class="buy-cost">{{ opt.cost }}两</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  economy: Object,
  properties: Array,
  gold: Number,
})

defineEmits(['buy'])

const buyOptions = [
  { type: 'farmland', name: '良田', cost: 200, icon: '🌾' },
  { type: 'shop', name: '商铺', cost: 600, icon: '🏪' },
  { type: 'workshop', name: '工坊', cost: 1200, icon: '🔨' },
  { type: 'manor', name: '庄园', cost: 5000, icon: '🏯' },
]

function propIcon(type) {
  const map = { farmland: '🌾', shop: '🏪', workshop: '🔨', manor: '🏯' }
  return map[type] || '◆'
}
</script>

<style scoped>
.ledger {
  height: 100%;
}

.panel-title {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 20px;
  text-align: center;
  padding: 8px;
  border-bottom: 1px solid var(--border);
  letter-spacing: 6px;
}

.section {
  padding: 12px 0;
  border-bottom: 1px dashed var(--border);
}

.section-title {
  font-size: 14px;
  color: var(--ink-light);
  margin-bottom: 8px;
  padding-left: 8px;
  border-left: 3px solid var(--gold);
}

.ledger-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
  font-size: 13px;
}

.ledger-total {
  display: flex;
  justify-content: space-between;
  padding: 6px 8px;
  margin-top: 4px;
  border-top: 1px solid var(--border);
  font-weight: bold;
  font-size: 13px;
}

.ledger-net {
  display: flex;
  justify-content: space-between;
  padding: 8px;
  margin-top: 8px;
  background: rgba(184, 134, 11, 0.1);
  border-radius: 6px;
  font-weight: bold;
  font-size: 14px;
}

.income { color: var(--green); }
.expense { color: var(--red); }

.property-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.property-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid var(--border);
  border-radius: 4px;
  font-size: 12px;
}

.prop-icon {
  font-size: 14px;
}

.buy-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.buy-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--parchment);
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'ZCOOL XiaoWei', serif;
}

.buy-btn:hover:not(:disabled) {
  border-color: var(--gold);
  box-shadow: 0 2px 6px var(--shadow);
}

.buy-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.buy-icon { font-size: 18px; }
.buy-name { font-size: 12px; margin: 2px 0; }
.buy-cost { font-size: 11px; color: var(--gold); }
</style>
