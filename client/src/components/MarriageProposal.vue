<template>
  <div class="proposal-overlay" @click.self="$emit('close')">
    <div class="proposal-modal">
      <div class="modal-header">
        <h3>囍 提亲书</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <div class="proposals-list" v-if="proposals.length">
        <div
          v-for="proposal in proposals"
          :key="proposal.id"
          class="proposal-card"
        >
          <div class="proposal-top">
            <div class="our-member">
              <span class="label">本族</span>
              <span class="name">{{ proposal.memberName }}</span>
            </div>
            <span class="marriage-icon">⇋</span>
            <div class="their-member">
              <span class="label">{{ proposal.rivalFamily.surname }}氏</span>
              <span class="name">{{ proposal.proposed.name }}</span>
            </div>
          </div>

          <div class="proposal-details">
            <div class="rival-info">
              <p><strong>对方家族：</strong>{{ proposal.rivalFamily.description }}</p>
            </div>
            <div class="proposed-attrs">
              <span class="attr-tag" v-for="(val, key) in proposal.proposed.attributes" :key="key">
                {{ attrLabel(key) }} {{ val }}
              </span>
            </div>
            <div class="dowry-row">
              <span class="dowry-label">嫁妆</span>
              <span class="dowry-value">{{ proposal.dowry }} 两</span>
            </div>
          </div>

          <div class="proposal-actions">
            <button class="btn-accept" @click="$emit('accept', proposal.id)">应允</button>
            <button class="btn-reject" @click="$emit('reject', proposal.id)">婉拒</button>
          </div>
        </div>
      </div>

      <div class="no-proposals" v-else>
        <p>今年无人提亲</p>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  proposals: { type: Array, default: () => [] },
})

defineEmits(['close', 'accept', 'reject'])

function attrLabel(key) {
  const map = { health: '健康', intelligence: '智谋', charisma: '魅力', martial: '武艺' }
  return map[key] || key
}
</script>

<style scoped>
.proposal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  backdrop-filter: blur(2px);
}

.proposal-modal {
  background: var(--parchment);
  border: 4px solid #c62828;
  border-radius: 12px;
  width: 500px;
  max-height: 75vh;
  display: flex;
  flex-direction: column;
  box-shadow:
    0 0 0 2px #ffd700,
    0 8px 32px rgba(0, 0, 0, 0.4),
    inset 0 0 20px rgba(198, 40, 40, 0.05);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  background: linear-gradient(to right, #c62828, #8b0000);
  color: #fce4ec;
}

.modal-header h3 {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 24px;
  letter-spacing: 4px;
}

.close-btn {
  background: none;
  border: none;
  color: #fce4ec;
  font-size: 24px;
  cursor: pointer;
}

.proposals-list {
  padding: 16px;
  overflow-y: auto;
  flex: 1;
}

.proposal-card {
  border: 2px solid #e57373;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 14px;
  background: rgba(255, 255, 255, 0.5);
  box-shadow: 0 2px 8px rgba(198, 40, 40, 0.1);
}

.proposal-top {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #e57373;
}

.our-member, .their-member {
  text-align: center;
}

.our-member .label, .their-member .label {
  display: block;
  font-size: 11px;
  color: var(--ink-light);
}

.our-member .name, .their-member .name {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 20px;
  color: var(--ink);
}

.marriage-icon {
  font-size: 24px;
  color: #c62828;
}

.rival-info {
  font-size: 13px;
  margin-bottom: 8px;
  color: var(--ink-light);
}

.proposed-attrs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.attr-tag {
  padding: 2px 8px;
  background: rgba(44, 24, 16, 0.08);
  border: 1px solid var(--border);
  border-radius: 4px;
  font-size: 12px;
}

.dowry-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  background: rgba(255, 215, 0, 0.12);
  border-radius: 6px;
  border: 1px solid var(--gold);
}

.dowry-label {
  font-size: 13px;
  color: var(--ink-light);
}

.dowry-value {
  font-weight: bold;
  color: var(--gold);
  font-size: 16px;
}

.proposal-actions {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

.btn-accept {
  flex: 1;
  padding: 10px;
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 18px;
  background: linear-gradient(to bottom, #c62828, #8b0000);
  color: #fce4ec;
  border: 2px solid #ffd700;
  border-radius: 6px;
  cursor: pointer;
  letter-spacing: 3px;
  transition: all 0.2s;
}

.btn-accept:hover {
  transform: scale(1.03);
  box-shadow: 0 0 12px rgba(198, 40, 40, 0.4);
}

.btn-reject {
  flex: 1;
  padding: 10px;
  font-family: 'ZCOOL XiaoWei', serif;
  font-size: 15px;
  background: var(--parchment);
  color: var(--ink-light);
  border: 1.5px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-reject:hover {
  background: rgba(0, 0, 0, 0.05);
}

.no-proposals {
  padding: 40px;
  text-align: center;
  font-size: 16px;
  color: var(--ink-light);
}
</style>
