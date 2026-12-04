<template>
  <div class="chart-card">
    <header class="chart-head">
      <div>
        <h3>{{ title }}</h3>
        <p class="chart-sub">
          점 {{ fmtNumber(points.length) }}개 · 상관 계수 r = <strong>{{ fmtDecimal(r, 2) }}</strong> ({{ strength }})
        </p>
      </div>
      <ChartActions :title="title" :get-image="(t) => chartRef?.toImage(t)" @clip="emit('clip', $event)" />
    </header>
    <div class="chart-controls">
      <label>가로축
        <select v-model="xKey"><option v-for="(f, k) in FIELDS" :key="k" :value="k">{{ f.label }}</option></select>
      </label>
      <label>세로축
        <select v-model="yKey"><option v-for="(f, k) in FIELDS" :key="k" :value="k">{{ f.label }}</option></select>
      </label>
      <label class="check"><input type="checkbox" v-model="highlightMega" /> 메가 베스트셀러 강조</label>
    </div>
    <EChart ref="chartRef" :option="option" height="360px" />
  </div>
</template>

<script setup>
// F1114 지표 간 관계 (ECharts 산점도) — 10,000개 점을 그려야 하므로
// 대량 데이터 모드(large)와 캔버스 렌더링을 지원하는 ECharts 를 사용한다.
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import ChartActions from '@/components/common/ChartActions.vue'
import { grid, tooltip, valueAxis } from './echartsTheme'
import { FIELDS, correlation } from '@/utils/aggregate'
import { ACCENT, fmtDecimal, fmtNumber, PRIMARY } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['clip'])

const chartRef = ref(null)
const xKey = ref('rating')
const yKey = ref('sales')
const highlightMega = ref(true)

const title = computed(() => `${FIELDS[xKey.value].label} × ${FIELDS[yKey.value].label}`)
const points = computed(() => props.items.filter((i) => i[xKey.value] != null && i[yKey.value] != null))
const r = computed(() => correlation(points.value, xKey.value, yKey.value))
const strength = computed(() => {
  const a = Math.abs(r.value)
  if (Number.isNaN(a)) return '계산 불가'
  const dir = r.value > 0 ? '양의' : '음의'
  if (a >= 0.7) return `강한 ${dir} 상관`
  if (a >= 0.4) return `뚜렷한 ${dir} 상관`
  if (a >= 0.2) return `약한 ${dir} 상관`
  return '상관 거의 없음'
})

const axisFor = (key, name) => {
  const f = FIELDS[key]
  return valueAxis({
    type: f.log ? 'log' : 'value',
    name,
    nameLocation: 'middle',
    nameGap: 36,
    scale: true,
    axisLabel: { formatter: (v) => f.format(v) },
  })
}

const option = computed(() => {
  const x = xKey.value
  const y = yKey.value
  const toPoint = (i) => [i[x], i[y], i.title]
  const normal = highlightMega.value ? points.value.filter((i) => !i.isMegaSeller) : points.value
  const mega = highlightMega.value ? points.value.filter((i) => i.isMegaSeller) : []
  const series = [
    { name: '도서', type: 'scatter', large: true, largeThreshold: 3000, symbolSize: 5, itemStyle: { color: PRIMARY, opacity: 0.35 }, data: normal.map(toPoint) },
  ]
  if (mega.length)
    series.push({ name: '메가 베스트셀러', type: 'scatter', symbolSize: 8, itemStyle: { color: ACCENT, opacity: 0.85, borderColor: '#fff', borderWidth: 1 }, data: mega.map(toPoint) })
  return {
    grid: grid({ left: 64, bottom: 56 }),
    legend: { show: series.length > 1, top: 0, right: 0, icon: 'circle', itemWidth: 10 },
    tooltip: tooltip({
      trigger: 'item',
      formatter: (p) => `<b>${p.data[2]}</b><br/>${FIELDS[x].label}: ${FIELDS[x].format(p.data[0])}<br/>${FIELDS[y].label}: ${FIELDS[y].format(p.data[1])}`,
    }),
    xAxis: axisFor(x, FIELDS[x].label),
    yAxis: axisFor(y, FIELDS[y].label),
    series,
  }
})
</script>
