<template>
  <div class="member-card" v-if="member">
    <div class="card-header" :class="{ dead: !member.alive }">
      <div class="name-row">
        <span class="gender-icon">{{ member.gender === 'male' ? '♂' : '♀' }}</span>
        <h2>{{ member.name }}</h2>
        <span class="role-badge">{{ roleLabel(member.role) }}</span>
      </div>
      <div class="info-row">
        <span>{{ member.age }}岁</span>
        <span v-if="!member.alive" class="dead-tag">已故</span>
        <span v-if="member.career !== 'none'">{{ careerFullLabel(member.career, member.careerRank) }}</span>
        <span>第{{ member.generation }}代</span>
      </div>
    </div>

    <div class="attributes">
      <div class="attr-item" v-for="attr in attributes" :key="attr.key">
        <span class="attr-label">{{ attr.label }}</span>
        <div class="attr-bar-bg">
          <div class="attr-bar" :style="{ width: attr.value + '%', background: attr.color }"></div>
        </div>
        <span class="attr-value">{{ attr.value }}</span>
      </div>
    </div>

    <div class="relations">
      <p v-if="spouse"><span class="rel-label">配偶：</span>{{ spouse.name }}（{{ spouse.alive ? spouse.age + '岁' : '已故' }}）</p>
      <p v-if="children.length"><span class="rel-label">子女：</span>{{ children.map(c => c.name).join('、') }}</p>
      <p v-if="father"><span class="rel-label">父亲：</span>{{ father.name }}</p>
      <p v-if="mother"><span class="rel-label">母亲：</span>{{ mother.name }}</p>
    </div>

    <div class="actions" v-if="member.alive && member.age >= 16 && member.career === 'none' && isChild">
      <h4>安排前程</h4>
      <div class="career-btns">
        <button class="career-btn exam" @click="$emit('assign-career', { memberId: member.id, career: 'imperial_exam' })">
          科举入仕
        </button>
        <button class="career-btn military" @click="$emit('assign-career', { memberId: member.id, career: 'military' })">
          投笔从戎
        </button>
        <button class="career-btn commerce" @click="$emit('assign-career', { memberId: member.id, career: 'commerce' })">
          行商天下
        </button>
      </div>
      <div class="career-tips">
        <small>科举看智谋 | 从军看武艺 | 经商看魅力</small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  member: Object,
  familyData: Object,
})

defineEmits(['assign-career'])

const attributes = computed(() => {
  if (!props.member) return []
  const a = props.member.attributes
  return [
    { key: 'health', label: '健康', value: a.health, color: '#4caf50' },
    { key: 'intelligence', label: '智谋', value: a.intelligence, color: '#2196f3' },
    { key: 'charisma', label: '魅力', value: a.charisma, color: '#e91e63' },
    { key: 'martial', label: '武艺', value: a.martial, color: '#ff9800' },
  ]
})

const isChild = computed(() => {
  return props.member && (props.member.role === 'son' || props.member.role === 'daughter')
})

const spouse = computed(() => {
  if (!props.member?.spouseId || !props.familyData) return null
  return props.familyData.members.find(m => m.id === props.member.spouseId)
})

const children = computed(() => {
  if (!props.member?.children?.length || !props.familyData) return []
  return props.member.children.map(id => props.familyData.members.find(m => m.id === id)).filter(Boolean)
})

const father = computed(() => {
  if (!props.member?.fatherId || !props.familyData) return null
  return props.familyData.members.find(m => m.id === props.member.fatherId)
})

const mother = computed(() => {
  if (!props.member?.motherId || !props.familyData) return null
  return props.familyData.members.find(m => m.id === props.member.motherId)
})

function roleLabel(role) {
  const map = {
    patriarch: '族长', spouse: '正妻', son: '子', daughter: '女',
    daughter_in_law: '媳', son_in_law: '婿',
  }
  return map[role] || role
}

function careerFullLabel(career, rank) {
  const careerMap = { imperial_exam: '科举', military: '从军', commerce: '经商' }
  const rankMap = {
    none: '备考', xiucai: '秀才', juren: '举人', jinshi: '进士', zhuangyuan: '状元',
    soldier: '士卒', captain: '校尉', general: '将军', marshal: '元帅',
    peddler: '小贩', merchant: '商人', magnate: '巨贾', tycoon: '首富',
  }
  return `${careerMap[career] || ''} · ${rankMap[rank] || ''}`
}
</script>

<style scoped>
.member-card {
  background: rgba(255, 255, 255, 0.6);
  border: 2px solid var(--border);
  border-radius: 12px;
  padding: 24px;
  width: 100%;
  max-width: 350px;
  margin: 0 auto;
  box-shadow: 0 4px 12px var(--shadow);
}

.card-header {
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.card-header.dead {
  opacity: 0.7;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.name-row h2 {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 28px;
  letter-spacing: 4px;
}

.gender-icon {
  font-size: 22px;
}

.role-badge {
  padding: 2px 10px;
  background: var(--ink);
  color: var(--parchment);
  border-radius: 4px;
  font-size: 12px;
}

.info-row {
  display: flex;
  gap: 12px;
  font-size: 14px;
  color: var(--ink-light);
}

.dead-tag {
  color: var(--red);
  font-weight: bold;
}

.attributes {
  margin-bottom: 20px;
}

.attr-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0;
}

.attr-label {
  width: 40px;
  font-size: 14px;
  text-align: right;
  flex-shrink: 0;
  white-space: nowrap;
}

.attr-bar-bg {
  flex: 1;
  min-width: 0;
  height: 16px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

.attr-bar {
  height: 100%;
  border-radius: 8px;
  transition: width 0.3s;
}

.attr-value {
  width: 30px;
  text-align: right;
  font-size: 13px;
  font-weight: bold;
  flex-shrink: 0;
  white-space: nowrap;
}

.relations {
  margin-bottom: 20px;
  font-size: 14px;
  line-height: 1.8;
}

.rel-label {
  color: var(--ink-light);
}

.actions h4 {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 18px;
  margin-bottom: 12px;
  letter-spacing: 2px;
}

.career-btns {
  display: flex;
  gap: 10px;
}

.career-btn {
  flex: 1;
  padding: 10px;
  font-family: 'ZCOOL XiaoWei', serif;
  font-size: 14px;
  border: 2px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: var(--parchment);
}

.career-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 3px 8px var(--shadow);
}

.career-btn.exam { border-color: #2196f3; color: #1565c0; }
.career-btn.exam:hover { background: #e3f2fd; }
.career-btn.military { border-color: #ff9800; color: #e65100; }
.career-btn.military:hover { background: #fff3e0; }
.career-btn.commerce { border-color: #4caf50; color: #2e7d32; }
.career-btn.commerce:hover { background: #e8f5e9; }

.career-tips {
  margin-top: 8px;
  text-align: center;
  color: var(--ink-light);
}
</style>
