<template>
  <div class="family-tree">
    <div class="tree-header">
      <h3 class="panel-title">族 谱</h3>
      <button class="btn-alliance-overview" @click="$emit('show-alliances')">姻亲总览</button>
    </div>
    <div class="tree-viewport" ref="viewport">
      <canvas
        ref="canvas"
        @mousedown="onMouseDown"
        @mousemove="onMouseMove"
        @mouseup="onMouseUp"
        @mouseleave="onMouseLeave"
        @wheel.prevent="onWheel"
        @dblclick="onDblClick"
        @click="onClick"
      ></canvas>
      <div
        class="tooltip"
        v-if="tooltipVisible"
        :style="{ left: tooltipX + 'px', top: tooltipY + 'px' }"
      >
        <div class="tooltip-name">{{ tooltipData.name }}</div>
        <div class="tooltip-detail" v-if="tooltipData.spouseName">
          配偶：{{ tooltipData.spouseName }}
        </div>
        <div class="tooltip-detail">{{ tooltipData.age }}岁 · 第{{ tooltipData.generation }}代</div>
        <div class="tooltip-detail" v-if="tooltipData.career">{{ tooltipData.career }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'

const props = defineProps({
  members: Array,
  selectedId: Number,
  alliances: { type: Array, default: () => [] },
})

const emit = defineEmits(['select', 'show-alliances'])

const viewport = ref(null)
const canvas = ref(null)

const tooltipVisible = ref(false)
const tooltipX = ref(0)
const tooltipY = ref(0)
const tooltipData = ref({ name: '', spouseName: '', age: 0, generation: 1, career: '' })

// Layout constants - fixed 80px spacing
const NODE_W = 120
const NODE_H = 54
const H_GAP = 80
const V_GAP = 80
const SPOUSE_GAP = 14
const MIN_SUBTREE_W = NODE_W + H_GAP

let ctx = null
let canvasW = 0
let canvasH = 0
let offsetX = 60
let offsetY = 50
let scale = 1
let dragging = false
let dragStartX = 0
let dragStartY = 0
let dragOffsetX = 0
let dragOffsetY = 0
let hasDragged = false

let treeData = null
let nodePositions = []
let collapsedNodes = new Set()
let hoveredNodeId = null

// Hover scale factor
const HOVER_SCALE = 1.2

function buildTree(members) {
  if (!members || !members.length) return null
  const patriarch = members.find(m => m.role === 'patriarch')
  if (!patriarch) return null

  function buildNode(memberId) {
    const member = members.find(m => m.id === memberId)
    if (!member) return null

    const node = {
      id: member.id,
      member,
      spouse: null,
      children: [],
      collapsed: collapsedNodes.has(member.id),
      x: 0, y: 0,
      width: 0,
    }

    if (member.spouseId) {
      const spouse = members.find(m => m.id === member.spouseId)
      if (spouse) node.spouse = spouse
    }

    if (!node.collapsed) {
      const childMembers = members.filter(m => m.fatherId === memberId)
      for (const child of childMembers) {
        const childNode = buildNode(child.id)
        if (childNode) node.children.push(childNode)
      }
    }

    return node
  }

  return buildNode(patriarch.id)
}

function layoutTree(node, depth = 0) {
  if (!node) return 0

  node.y = depth * (NODE_H + V_GAP)
  const pairWidth = node.spouse ? NODE_W * 2 + SPOUSE_GAP : NODE_W

  if (node.children.length === 0 || node.collapsed) {
    node.width = Math.max(pairWidth + H_GAP, MIN_SUBTREE_W)
    node.x = (node.width - pairWidth) / 2
    return node.width
  }

  let totalChildWidth = 0
  for (const child of node.children) {
    totalChildWidth += layoutTree(child, depth + 1)
  }

  node.width = Math.max(pairWidth + H_GAP, totalChildWidth)
  node.x = (node.width - pairWidth) / 2

  return node.width
}

function positionNodes(node, baseX = 0) {
  if (!node) return
  const absoluteX = baseX + node.x
  node.absX = absoluteX
  node.absY = node.y

  const isMarried = !!(node.member.spouseId)
  const hasAlliance = !!(node.member.marriageAlliance)

  nodePositions.push({
    id: node.id,
    x: absoluteX,
    y: node.absY,
    w: NODE_W,
    h: NODE_H,
    member: node.member,
    spouse: node.spouse,
    collapsed: node.collapsed,
    childCount: node.children.length,
    isMarried,
    hasAlliance,
  })

  if (node.spouse) {
    const spouseHasAlliance = !!(node.spouse.marriageAlliance)
    nodePositions.push({
      id: node.spouse.id,
      x: absoluteX + NODE_W + SPOUSE_GAP,
      y: node.absY,
      w: NODE_W,
      h: NODE_H,
      member: node.spouse,
      isSpouse: true,
      isMarried: true,
      hasAlliance: spouseHasAlliance,
    })
  }

  if (!node.collapsed) {
    let childBaseX = baseX
    for (const child of node.children) {
      positionNodes(child, childBaseX)
      childBaseX += child.width
    }
  }
}

function rebuildLayout() {
  treeData = buildTree(props.members)
  nodePositions = []
  if (treeData) {
    layoutTree(treeData)
    positionNodes(treeData)
  }
}

// ─── Drawing ─────────────────────────────────────────

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

function drawNode(node) {
  const isHovered = node.id === hoveredNodeId
  const nodeScale = isHovered ? HOVER_SCALE : 1

  const baseX = node.x * scale + offsetX
  const baseY = node.y * scale + offsetY
  const baseW = node.w * scale
  const baseH = node.h * scale

  // Apply hover scale from center
  const sw = baseW * nodeScale
  const sh = baseH * nodeScale
  const sx = baseX - (sw - baseW) / 2
  const sy = baseY - (sh - baseH) / 2

  if (sx + sw < -50 || sy + sh < -50 || sx > canvasW + 50 || sy > canvasH + 50) return

  ctx.save()

  const isSelected = node.id === props.selectedId
  const isDead = !node.member.alive
  const isMarried = node.isMarried
  const hasAlliance = node.hasAlliance

  // Drop shadow for hovered
  if (isHovered) {
    ctx.shadowColor = 'rgba(44, 24, 16, 0.4)'
    ctx.shadowBlur = 12 * scale
    ctx.shadowOffsetY = 3 * scale
  }

  // Background gradient (wood plaque)
  let bgGrad = ctx.createLinearGradient(sx, sy, sx, sy + sh)
  if (isDead) {
    bgGrad.addColorStop(0, '#c4bba8')
    bgGrad.addColorStop(1, '#a89e8c')
  } else if (node.member.gender === 'male') {
    bgGrad.addColorStop(0, '#f7ecd0')
    bgGrad.addColorStop(1, '#e6d4a6')
  } else {
    bgGrad.addColorStop(0, '#fde8ee')
    bgGrad.addColorStop(1, '#f5c6d0')
  }

  drawRoundedRect(sx, sy, sw, sh, 8 * scale * nodeScale)
  ctx.fillStyle = bgGrad
  ctx.fill()

  // Reset shadow after fill
  ctx.shadowBlur = 0
  ctx.shadowColor = 'transparent'
  ctx.shadowOffsetY = 0

  // Border
  if (isMarried || hasAlliance) {
    ctx.lineWidth = 3 * scale * nodeScale
    ctx.strokeStyle = '#c62828'
    ctx.stroke()
    drawRoundedRect(sx + 2 * scale * nodeScale, sy + 2 * scale * nodeScale, sw - 4 * scale * nodeScale, sh - 4 * scale * nodeScale, 6 * scale * nodeScale)
    ctx.lineWidth = 1 * scale * nodeScale
    ctx.strokeStyle = '#ffd700'
    ctx.stroke()
  } else if (isSelected) {
    ctx.lineWidth = 2.5 * scale * nodeScale
    ctx.strokeStyle = '#b8860b'
    ctx.stroke()
  } else if (isHovered) {
    ctx.lineWidth = 2 * scale * nodeScale
    ctx.strokeStyle = '#a0855a'
    ctx.stroke()
  } else if (node.isSpouse) {
    ctx.setLineDash([4 * scale, 3 * scale])
    ctx.lineWidth = 1.5 * scale
    ctx.strokeStyle = '#8b7355'
    ctx.stroke()
    ctx.setLineDash([])
  } else {
    ctx.lineWidth = 1.5 * scale
    ctx.strokeStyle = '#6b5540'
    ctx.stroke()
  }

  // Selection glow
  if (isSelected) {
    ctx.shadowColor = 'rgba(184, 134, 11, 0.5)'
    ctx.shadowBlur = 10 * scale
    drawRoundedRect(sx, sy, sw, sh, 8 * scale * nodeScale)
    ctx.strokeStyle = 'transparent'
    ctx.stroke()
    ctx.shadowBlur = 0
    ctx.shadowColor = 'transparent'
  }

  // Circle avatar
  const circleR = 12 * scale * nodeScale
  const cx = sx + 16 * scale * nodeScale
  const cy = sy + sh / 2

  ctx.beginPath()
  ctx.arc(cx, cy, circleR, 0, Math.PI * 2)
  ctx.fillStyle = node.member.gender === 'male' ? 'rgba(33,150,243,0.12)' : 'rgba(233,30,99,0.12)'
  ctx.fill()
  ctx.lineWidth = 1.5 * scale * nodeScale
  ctx.strokeStyle = '#b8860b'
  ctx.stroke()

  // Gender symbol
  ctx.font = `${10 * scale * nodeScale}px serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = node.member.gender === 'male' ? '#1565c0' : '#c2185b'
  ctx.fillText(node.member.gender === 'male' ? '♂' : '♀', cx, cy)

  // Name - show full name on hover
  const fontSize = isHovered ? 13 * scale * nodeScale : 12 * scale
  ctx.font = `bold ${fontSize}px "SimSun", serif`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillStyle = isDead ? '#777' : '#2c1810'
  const nameX = sx + 32 * scale * nodeScale
  const maxNameLen = isHovered ? 8 : 5
  ctx.fillText(truncText(node.member.name, maxNameLen), nameX, sy + 10 * scale * nodeScale)

  // Detail line
  ctx.font = `${9 * scale * nodeScale}px "SimSun", serif`
  ctx.fillStyle = '#6b5540'
  const detail = node.member.alive ? `${node.member.age}岁` : '已故'
  ctx.fillText(detail, nameX, sy + 28 * scale * nodeScale)

  // Career tag
  if (node.member.career && node.member.career !== 'none') {
    const careerMap = { imperial_exam: '文', military: '武', commerce: '商' }
    const tag = careerMap[node.member.career] || ''
    if (tag) {
      const tagX = sx + sw - 20 * scale * nodeScale
      const tagY = sy + sh - 16 * scale * nodeScale
      drawRoundedRect(tagX, tagY, 14 * scale * nodeScale, 12 * scale * nodeScale, 3 * scale * nodeScale)
      ctx.fillStyle = '#2c1810'
      ctx.fill()
      ctx.font = `${8 * scale * nodeScale}px serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#f4e8c1'
      ctx.fillText(tag, tagX + 7 * scale * nodeScale, tagY + 6 * scale * nodeScale)
    }
  }

  // "姻" alliance corner badge
  if (hasAlliance) {
    const badgeX = sx + sw - 20 * scale * nodeScale
    const badgeY = sy + 3 * scale * nodeScale
    ctx.beginPath()
    ctx.arc(badgeX + 7 * scale * nodeScale, badgeY + 7 * scale * nodeScale, 8 * scale * nodeScale, 0, Math.PI * 2)
    ctx.fillStyle = '#c62828'
    ctx.fill()
    ctx.lineWidth = 1 * scale * nodeScale
    ctx.strokeStyle = '#ffd700'
    ctx.stroke()
    ctx.font = `bold ${8 * scale * nodeScale}px "SimSun", serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff'
    ctx.fillText('姻', badgeX + 7 * scale * nodeScale, badgeY + 8 * scale * nodeScale)
  }

  // Collapse/expand indicator
  if (node.childCount > 0) {
    const indX = sx + sw / 2
    const indY = sy + sh + 4 * scale
    ctx.font = `${10 * scale}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillStyle = node.collapsed ? '#c62828' : '#4a7c59'
    const label = node.collapsed ? `⊕ ${node.childCount}人` : '⊖'
    ctx.fillText(label, indX, indY)
  }

  ctx.restore()
}

function drawBezierConnection(fromX, fromY, toX, toY) {
  const midY = (fromY + toY) / 2
  ctx.beginPath()
  ctx.moveTo(fromX, fromY)
  ctx.bezierCurveTo(fromX, midY, toX, midY, toX, toY)
  ctx.stroke()
}

function drawConnections() {
  if (!treeData) return

  function drawNodeConnections(node) {
    if (!node) return

    // Spouse connection line (dashed, gold)
    if (node.spouse) {
      const sp = nodePositions.find(n => n.id === node.spouse.id)
      if (sp) {
        const fromX = (node.absX + NODE_W) * scale + offsetX
        const fromY = (node.absY + NODE_H / 2) * scale + offsetY
        const toX = sp.x * scale + offsetX
        const toY = (sp.y + NODE_H / 2) * scale + offsetY

        ctx.save()
        ctx.setLineDash([6 * scale, 4 * scale])
        ctx.strokeStyle = '#b8860b'
        ctx.lineWidth = 2 * scale
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(fromX, fromY)
        ctx.lineTo(toX, toY)
        ctx.stroke()

        // Small heart in middle
        const midX = (fromX + toX) / 2
        const midY = (fromY + toY) / 2
        ctx.setLineDash([])
        ctx.font = `${10 * scale}px serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#c62828'
        ctx.fillText('♥', midX, midY)
        ctx.restore()
      }
    }

    // Children connections (Bézier curves, solid brown, brush-stroke feel)
    if (!node.collapsed && node.children.length > 0) {
      const parentCx = (node.absX + NODE_W / 2) * scale + offsetX
      const parentBottom = (node.absY + NODE_H) * scale + offsetY + 14 * scale

      ctx.save()
      ctx.strokeStyle = '#5d4037'
      ctx.lineWidth = 2.5 * scale
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      for (const child of node.children) {
        const childCx = (child.absX + NODE_W / 2) * scale + offsetX
        const childTop = child.absY * scale + offsetY

        // Cubic Bézier from parent bottom to child top
        drawBezierConnection(parentCx, parentBottom, childCx, childTop)

        drawNodeConnections(child)
      }
      ctx.restore()
    }
  }

  drawNodeConnections(treeData)
}

function drawAllianceConnections() {
  if (!props.alliances || !props.alliances.length) return

  for (const alliance of props.alliances) {
    const nodeB = nodePositions.find(n => n.id === alliance.memberIdB)
    if (!nodeB) continue

    const fromX = (nodeB.x + NODE_W) * scale + offsetX + 4 * scale
    const fromY = (nodeB.y + NODE_H / 2) * scale + offsetY

    ctx.save()
    ctx.setLineDash([3 * scale, 3 * scale])
    ctx.strokeStyle = '#c62828'
    ctx.lineWidth = 1.5 * scale
    ctx.lineCap = 'round'

    const boxX = fromX + 14 * scale
    const boxY = fromY - 14 * scale
    const boxW = 56 * scale
    const boxH = 28 * scale

    ctx.beginPath()
    ctx.moveTo(fromX, fromY)
    ctx.lineTo(boxX, fromY)
    ctx.stroke()

    ctx.setLineDash([])
    drawRoundedRect(boxX, boxY, boxW, boxH, 4 * scale)
    ctx.fillStyle = 'rgba(198, 40, 40, 0.06)'
    ctx.fill()
    ctx.lineWidth = 1 * scale
    ctx.strokeStyle = '#c62828'
    ctx.stroke()

    ctx.font = `bold ${9 * scale}px "SimSun", serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#c62828'
    ctx.fillText(`${alliance.rivalFamily.surname}氏`, boxX + boxW / 2, fromY - 2 * scale)
    ctx.font = `${8 * scale}px "SimSun", serif`
    ctx.fillStyle = '#8b5e5e'
    ctx.fillText(`声望${alliance.rivalFamily.prestige}`, boxX + boxW / 2, fromY + 9 * scale)
    ctx.restore()
  }
}

function render() {
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1

  ctx.clearRect(0, 0, canvasW * dpr, canvasH * dpr)
  ctx.save()
  ctx.scale(dpr, dpr)

  drawConnections()
  drawAllianceConnections()

  for (const node of nodePositions) {
    drawNode(node)
  }

  ctx.restore()
}

function resizeCanvas() {
  if (!viewport.value || !canvas.value) return
  const rect = viewport.value.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 1
  canvasW = rect.width
  canvasH = rect.height
  canvas.value.width = canvasW * dpr
  canvas.value.height = canvasH * dpr
  canvas.value.style.width = canvasW + 'px'
  canvas.value.style.height = canvasH + 'px'
  ctx = canvas.value.getContext('2d')
}

// ─── Interaction ─────────────────────────────────────

function hitTest(clientX, clientY) {
  const rect = canvas.value.getBoundingClientRect()
  const mx = clientX - rect.left
  const my = clientY - rect.top

  for (let i = nodePositions.length - 1; i >= 0; i--) {
    const node = nodePositions[i]
    const sx = node.x * scale + offsetX
    const sy = node.y * scale + offsetY
    const sw = node.w * scale
    const sh = node.h * scale
    if (mx >= sx && mx <= sx + sw && my >= sy && my <= sy + sh) {
      return node
    }
  }
  return null
}

function onMouseDown(e) {
  dragging = true
  hasDragged = false
  dragStartX = e.clientX
  dragStartY = e.clientY
  dragOffsetX = offsetX
  dragOffsetY = offsetY
}

function onMouseMove(e) {
  if (dragging) {
    const dx = e.clientX - dragStartX
    const dy = e.clientY - dragStartY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasDragged = true
    offsetX = dragOffsetX + dx
    offsetY = dragOffsetY + dy
    render()
    return
  }

  const node = hitTest(e.clientX, e.clientY)
  if (node) {
    if (hoveredNodeId !== node.id) {
      hoveredNodeId = node.id
      render()
    }
    const rect = viewport.value.getBoundingClientRect()
    tooltipX.value = e.clientX - rect.left + 12
    tooltipY.value = e.clientY - rect.top - 60

    const careerMap = { imperial_exam: '科举', military: '从军', commerce: '经商', none: '' }
    let spouseName = ''
    if (node.member.spouseId) {
      const sp = props.members.find(m => m.id === node.member.spouseId)
      if (sp) spouseName = sp.name
    }

    tooltipData.value = {
      name: node.member.name,
      spouseName,
      age: node.member.age,
      generation: node.member.generation,
      career: careerMap[node.member.career] || '',
    }
    tooltipVisible.value = true
  } else {
    if (hoveredNodeId !== null) {
      hoveredNodeId = null
      render()
    }
    tooltipVisible.value = false
  }
}

function onMouseUp() {
  dragging = false
}

function onMouseLeave() {
  dragging = false
  hoveredNodeId = null
  tooltipVisible.value = false
  render()
}

function onWheel(e) {
  const rect = canvas.value.getBoundingClientRect()
  const mx = e.clientX - rect.left
  const my = e.clientY - rect.top

  const oldScale = scale
  const delta = e.deltaY > 0 ? 0.9 : 1.1
  scale = Math.max(0.25, Math.min(3, scale * delta))

  offsetX = mx - (mx - offsetX) * (scale / oldScale)
  offsetY = my - (my - offsetY) * (scale / oldScale)

  render()
}

function onClick(e) {
  if (hasDragged) return
  const node = hitTest(e.clientX, e.clientY)
  if (node) {
    emit('select', node.id)
    render()
  }
}

function onDblClick(e) {
  const node = hitTest(e.clientX, e.clientY)
  if (node && !node.isSpouse && node.childCount > 0) {
    if (collapsedNodes.has(node.id)) {
      collapsedNodes.delete(node.id)
    } else {
      collapsedNodes.add(node.id)
    }
    rebuildLayout()
    render()
  } else if (node) {
    emit('select', node.id)
  }
}

function truncText(text, maxLen) {
  return text.length > maxLen ? text.slice(0, maxLen) + '…' : text
}

// ─── Lifecycle ────────────────────────────────────────

onMounted(() => {
  nextTick(() => {
    resizeCanvas()
    rebuildLayout()
    render()
  })

  const observer = new ResizeObserver(() => {
    resizeCanvas()
    render()
  })
  if (viewport.value) observer.observe(viewport.value)
})

watch(() => props.members, () => {
  rebuildLayout()
  render()
}, { deep: true })

watch(() => props.selectedId, () => {
  render()
})

watch(() => props.alliances, () => {
  render()
}, { deep: true })
</script>

<style scoped>
.family-tree {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.tree-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.panel-title {
  font-family: 'Ma Shan Zheng', cursive;
  font-size: 20px;
  letter-spacing: 6px;
  color: var(--ink);
  margin: 0;
}

.btn-alliance-overview {
  font-family: 'ZCOOL XiaoWei', serif;
  font-size: 12px;
  padding: 4px 10px;
  background: linear-gradient(to bottom, #c62828, #8b0000);
  color: #fce4ec;
  border: 1px solid #e57373;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-alliance-overview:hover {
  box-shadow: 0 0 8px rgba(198, 40, 40, 0.4);
  transform: scale(1.05);
}

.tree-viewport {
  flex: 1;
  overflow: hidden;
  cursor: grab;
  position: relative;
  background:
    radial-gradient(circle at 20% 30%, rgba(139, 115, 85, 0.04) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(139, 115, 85, 0.04) 0%, transparent 50%);
}

.tree-viewport:active {
  cursor: grabbing;
}

canvas {
  display: block;
}

.tooltip {
  position: absolute;
  background: rgba(44, 24, 16, 0.92);
  color: #f4e8c1;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12px;
  pointer-events: none;
  z-index: 100;
  white-space: nowrap;
  border: 1px solid #b8860b;
  box-shadow: 0 3px 10px rgba(0,0,0,0.3);
  max-width: 220px;
}

.tooltip-name {
  font-weight: bold;
  font-size: 13px;
  margin-bottom: 3px;
  letter-spacing: 1px;
}

.tooltip-detail {
  font-size: 11px;
  color: #d4c4a0;
  line-height: 1.6;
}
</style>
