<template>
  <div class="chart-card">
    <header class="chart-head">
      <div>
        <h3>{{ title }}</h3>
        <p class="chart-sub">같은 장르군 {{ fmtNumber(peers.length) }}권 중 이 도서의 위치 (100 = 1위, 50 = 중간)</p>
      </div>
      <ChartActions :title="title" :get-image="(t) => chartjsImage(chartRef, t)" @clip="emit('clip', $event)" />
    </header>
    <div class="chart-box" style="height: 220px">
      <Bar ref="chartRef" :data="data" :options="options" role="img" :aria-label="title" />
    </div>
    <table class="compact-table">
      <thead><tr><th>지표</th><th>이 도서</th><th>장르군 평균</th><th>백분위</th></tr></thead>
      <tbody>
        <tr v-for="r in rows" :key="r.key">
          <td>{{ r.label }}</td><td>{{ r.format(r.value) }}</td><td>{{ r.format(r.avg) }}</td><td>상위 {{ Math.max(1, 100 - r.pct) }}%</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
// F1109 항목 상세 시각화 (Chart.js) — 장르군 안에서 지표별 백분위를 막대로 표시
import { computed, ref } from 'vue'
import { Bar } from 'vue-chartjs'
import { barDataset, baseOptions, chartjsImage } from './chartjs'
import ChartActions from '@/components/common/ChartActions.vue'
import { FIELDS, percentileOf } from '@/utils/aggregate'
import { colorOf, fmtNumber } from '@/utils/format'
import { mean } from '@/utils/preprocess'

const props = defineProps({ item: { type: Object, required: true }, items: { type: Array, required: true } })
const emit = defineEmits(['clip'])
const chartRef = ref(null)

const title = computed(() => `「${props.item.title}」 ${props.item.genreGroup} 내 위치`)
const peers = computed(() => props.items.filter((i) => i.genreGroup === props.item.genreGroup))

const rows = computed(() =>
  ['rating', 'sales', 'reviews', 'price'].map((key) => {
    const values = peers.value.map((i) => i[key]).filter((v) => v != null)
    return {
      key,
      label: FIELDS[key].label.replace('(원)', ''),
      format: FIELDS[key].format,
      value: props.item[key],
      avg: mean(values),
      pct: Math.round(percentileOf(values, props.item[key]) ?? 0),
    }
  }),
)

const data = computed(() => ({
  labels: rows.value.map((r) => r.label),
  datasets: [barDataset({ label: '백분위', data: rows.value.map((r) => r.pct), backgroundColor: colorOf(props.item.genreGroup) })],
}))

const options = computed(() => {
  const o = baseOptions({ horizontal: true, valueFormat: (v) => `${v}` })
  o.scales.x.max = 100
  o.plugins.tooltip.callbacks.label = (ctx) => {
    const r = rows.value[ctx.dataIndex]
    return ` 백분위 ${r.pct} · 이 도서 ${r.format(r.value)} / 평균 ${r.format(r.avg)}`
  }
  return o
})
</script>
