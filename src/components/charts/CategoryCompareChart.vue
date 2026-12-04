<template>
  <div class="chart-card">
    <header class="chart-head">
      <div>
        <h3>{{ title }}</h3>
        <p class="chart-sub">{{ subtitle }}</p>
      </div>
      <ChartActions :title="title" :get-image="(t) => chartjsImage(chartRef, t)" @clip="emit('clip', $event)" />
    </header>
    <div class="chart-controls">
      <label>분류 기준
        <select v-model="dimension">
          <option v-for="(d, k) in DIMENSIONS" :key="k" :value="k">{{ d.label }}</option>
        </select>
      </label>
      <label>비교 지표
        <select v-model="metric">
          <option v-for="(m, k) in METRICS" :key="k" :value="k">{{ m.label }}</option>
        </select>
      </label>
    </div>
    <p v-if="!rows.length" class="empty">조건에 맞는 도서가 없습니다.</p>
    <div v-else class="chart-box" :style="{ height }">
      <Bar ref="chartRef" :data="data" :options="options" :aria-label="`${title} 막대 차트`" role="img" />
    </div>
    <details class="table-view">
      <summary>표로 보기</summary>
      <table>
        <thead><tr><th>{{ DIMENSIONS[dimension].label }}</th><th>도서 수</th><th>{{ METRICS[metric].label }}</th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.key"><td>{{ r.key }}</td><td>{{ fmtNumber(r.count) }}</td><td>{{ METRICS[metric].format(r[metric]) }}</td></tr>
        </tbody>
      </table>
    </details>
  </div>
</template>

<script setup>
// F1113 분류별 비교 (Chart.js) — 분류 수가 적은(≤10) 집계 결과를 비교하는 데는
// 가볍고 막대 차트 설정이 간단한 Chart.js 가 알맞다.
import { computed, ref } from 'vue'
import { Bar } from 'vue-chartjs'
import { barDataset, baseOptions, chartjsImage } from './chartjs'
import ChartActions from '@/components/common/ChartActions.vue'
import { DIMENSIONS, METRICS, statsByDimension } from '@/utils/aggregate'
import { colorOf, fmtNumber, PRIMARY } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['clip'])

const chartRef = ref(null)
const dimension = ref('genreGroup')
const metric = ref('sales')

const rows = computed(() => statsByDimension(props.items, dimension.value))
const title = computed(() => `${DIMENSIONS[dimension.value].label.replace(/ \(.*\)/, '')}별 ${METRICS[metric.value].label}`)
const subtitle = computed(() => `도서 ${fmtNumber(props.items.length)}권 기준 · 단위: ${METRICS[metric.value].unit}`)
const horizontal = computed(() => dimension.value === 'publisher')
const height = computed(() => (horizontal.value ? '380px' : '320px'))

// 데이터 구조: { labels: [...], datasets: [{ label, data: [...] }] }
const data = computed(() => ({
  labels: rows.value.map((r) => r.key),
  datasets: [
    barDataset({
      label: METRICS[metric.value].label,
      data: rows.value.map((r) => r[metric.value]),
      // 장르군은 앱 전체에서 쓰는 장르군 색(정체성), 나머지는 단일 색
      backgroundColor: dimension.value === 'genreGroup' ? rows.value.map((r) => colorOf(r.key)) : PRIMARY,
    }),
  ],
}))

const options = computed(() => {
  const m = METRICS[metric.value]
  const o = baseOptions({ horizontal: horizontal.value, valueFormat: m.format, valueTitle: `${m.label} (${m.unit})` })
  // 평점은 0부터 그리면 차이가 안 보이므로 축 시작을 2.5 로 (데이터 최저 평점)
  if (metric.value === 'rating') {
    const axis = horizontal.value ? o.scales.x : o.scales.y
    axis.beginAtZero = false
    axis.min = 2.5
    axis.max = 5
  }
  return o
})
</script>
