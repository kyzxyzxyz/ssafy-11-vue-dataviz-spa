<template>
  <svg
    class="cover"
    viewBox="0 0 120 170"
    role="img"
    :aria-label="`${item.title} 표지 이미지`"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" :stop-color="color" />
        <stop offset="1" :stop-color="color" stop-opacity="0.65" />
      </linearGradient>
    </defs>
    <rect width="120" height="170" :fill="`url(#${gid})`" />
    <rect x="0" y="0" width="8" height="170" fill="#000" opacity="0.15" />
    <!-- 제목 해시로 정한 장식 도형: 같은 책은 늘 같은 표지 -->
    <circle :cx="shape.cx" :cy="shape.cy" :r="shape.r" fill="#fff" opacity="0.18" />
    <rect :x="shape.rx" :y="shape.ry" width="44" height="44" fill="#fff" opacity="0.12" :transform="`rotate(${shape.rot} ${shape.rx + 22} ${shape.ry + 22})`" />
    <text x="16" y="34" fill="#fff" font-size="13" font-weight="700">
      <tspan v-for="(line, i) in lines" :key="i" x="16" :dy="i ? 17 : 0">{{ line }}</tspan>
    </text>
    <text x="16" y="156" fill="#fff" font-size="8" opacity="0.9">{{ authorShort }}</text>
  </svg>
</template>

<script setup>
// 도서 표지 이미지는 데이터에 없으므로 장르군 색과 제목으로 SVG 표지를 직접 생성한다
import { computed } from 'vue'
import { colorOf } from '@/utils/format'

const props = defineProps({ item: { type: Object, required: true } })

const hash = computed(() => [...props.item.title].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7))
const gid = computed(() => `cover-${props.item.id}`)
const color = computed(() => colorOf(props.item.genreGroup))
const shape = computed(() => {
  const h = hash.value
  return { cx: 20 + (h % 90), cy: 70 + ((h >>> 4) % 70), r: 18 + ((h >>> 8) % 26), rx: 10 + ((h >>> 3) % 60), ry: 90 + ((h >>> 6) % 40), rot: h % 90 }
})
// 제목을 7글자씩 최대 4줄로
const lines = computed(() => {
  const t = props.item.title
  const out = []
  for (let i = 0; i < t.length && out.length < 4; i += 7) out.push(t.slice(i, i + 7))
  if (t.length > 28) out[3] = out[3].slice(0, 6) + '…'
  return out
})
const authorShort = computed(() => (props.item.author.length > 22 ? props.item.author.slice(0, 21) + '…' : props.item.author))
</script>
