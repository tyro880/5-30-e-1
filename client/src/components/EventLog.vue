<template>
  <div class="event-overlay" @click.self="$emit('close')">
    <div class="event-modal">
      <div class="modal-header">
        <h3>第 {{ year }} 年 · 年度大事记</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      <div class="event-list" v-if="events.length">
        <div
          v-for="(evt, idx) in events"
          :key="idx"
          class="event-item"
          :class="eventClass(evt.type)"
        >
          <span class="event-icon">{{ eventIcon(evt.type) }}</span>
          <span class="event-text">{{ evt.message }}</span>
        </div>
      </div>
      <div class="no-events" v-else>
        <p>今年风平浪静，无大事发生</p>
      </div>
      <button class="btn-confirm" @click="$emit('close')">知道了</button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  events: Array,
  year: Number,
})

defineEmits(['close'])

function eventIcon(type) {
  const map = {
    birth: '👶',
    death: '⚰',
    marriage: '💒',
    marriage_proposal: '囍',
    marriage_reject: '囍',
    retainer_leave: '辞',
    retainer_hire: '聘',
    disaster: '⚡',
    fortune: '✨',
    exam_result: '📜',
    military_promotion: '⚔',
    commerce_profit: '💰',
  }
  return map[type] || '◆'
}

function eventClass(type) {
  if (type === 'death' || type === 'disaster' || type === 'retainer_leave') return 'negative'
  if (type === 'fortune' || type === 'birth' || type === 'marriage' || type === 'marriage_proposal' || type === 'retainer_hire') return 'positive'
  if (type === 'marriage_reject') return 'neutral'
  return 'neutral'
}
</script>

<style scoped>
.event-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
}

.event-modal {
  background: var(--parchment);
  border: 3px solid var(--gold);
  border-radius: 12px;
  padding: 0;
  width: 460px;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(to right, #3d2b1f, #2c1810);
  color: var(--parchment);
}

.modal-header h3 {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 22px;
  letter-spacing: 3px;
}

.close-btn {
  background: none;
  border: none;
  color: var(--parchment);
  font-size: 24px;
  cursor: pointer;
}

.event-list {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
}

.event-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  margin: 6px 0;
  border-radius: 6px;
  border-left: 3px solid var(--border);
  background: rgba(255, 255, 255, 0.5);
}

.event-item.positive {
  border-left-color: var(--green);
  background: rgba(46, 94, 30, 0.05);
}

.event-item.negative {
  border-left-color: var(--red);
  background: rgba(139, 0, 0, 0.05);
}

.event-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.event-text {
  font-size: 14px;
  line-height: 1.6;
}

.no-events {
  padding: 40px;
  text-align: center;
  color: var(--ink-light);
  font-size: 16px;
}

.btn-confirm {
  margin: 16px 20px;
  padding: 10px;
  font-family: 'ZCOOL XiaoWei', serif;
  font-size: 16px;
  background: var(--ink);
  color: var(--parchment);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-confirm:hover {
  background: var(--ink-light);
}
</style>
