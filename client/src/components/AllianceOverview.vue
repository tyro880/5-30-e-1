<template>
  <div class="alliance-overlay" @click.self="$emit('close')">
    <div class="alliance-modal">
      <div class="modal-header">
        <h3>姻亲关系网</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <div class="alliance-list" v-if="alliances.length">
        <div
          v-for="a in alliances"
          :key="a.id"
          class="alliance-item"
        >
          <div class="alliance-left">
            <span class="year-tag">第{{ a.year }}年</span>
            <span class="member-name">{{ getMemberName(a.memberIdA) }}</span>
          </div>
          <span class="link-icon">⇋</span>
          <div class="alliance-right">
            <span class="rival-family">{{ a.rivalFamily.surname }}氏</span>
            <span class="rival-head">家主{{ a.rivalFamily.headName }}</span>
          </div>
          <span class="dowry-tag">妆{{ a.dowry }}两</span>
        </div>
      </div>

      <div class="no-alliances" v-else>
        <p>尚无姻亲结盟</p>
      </div>

      <button class="btn-close" @click="$emit('close')">知道了</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  alliances: { type: Array, default: () => [] },
  members: { type: Array, default: () => [] },
})

defineEmits(['close'])

function getMemberName(id) {
  const m = props.members.find(m => m.id === id)
  return m ? m.name : '未知'
}
</script>

<style scoped>
.alliance-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
  backdrop-filter: blur(2px);
}

.alliance-modal {
  background: var(--parchment);
  border: 3px solid #c62828;
  border-radius: 12px;
  width: 480px;
  max-height: 65vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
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
  font-size: 22px;
  letter-spacing: 3px;
}

.close-btn {
  background: none;
  border: none;
  color: #fce4ec;
  font-size: 24px;
  cursor: pointer;
}

.alliance-list {
  padding: 16px;
  overflow-y: auto;
  flex: 1;
}

.alliance-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  margin: 6px 0;
  border-radius: 6px;
  border: 1px solid #e57373;
  background: rgba(198, 40, 40, 0.03);
}

.alliance-left, .alliance-right {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.year-tag {
  font-size: 10px;
  color: var(--ink-light);
}

.member-name {
  font-weight: bold;
  font-size: 14px;
}

.link-icon {
  font-size: 18px;
  color: #c62828;
}

.rival-family {
  font-weight: bold;
  font-size: 14px;
  color: #c62828;
}

.rival-head {
  font-size: 11px;
  color: var(--ink-light);
}

.dowry-tag {
  margin-left: auto;
  font-size: 12px;
  color: var(--gold);
  padding: 2px 8px;
  background: rgba(184, 134, 11, 0.1);
  border-radius: 4px;
}

.no-alliances {
  padding: 40px;
  text-align: center;
  font-size: 16px;
  color: var(--ink-light);
}

.btn-close {
  margin: 16px 20px;
  padding: 10px;
  font-family: 'ZCOOL XiaoWei', serif;
  font-size: 16px;
  background: var(--ink);
  color: var(--parchment);
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.btn-close:hover {
  background: var(--ink-light);
}
</style>
