<template>
  <div class="chart-card">
    <header class="chart-head">
      <div>
        <h3>{{ title }}</h3>
        <p class="chart-sub">상자: 중간 50% (Q1~Q3) · 가운데 선: 중앙값 · 수염: 1.5×IQR 이내 범위</p>
      </div>
      <ChartActions :title="title" :get-image="(t) => chartRef?.toImage(t)" @clip="emit('clip', $event)" />
    </header>
    <div class="chart-controls">
      <label>지표
        <select v-model="field">
          <option value="rating">평점</option>
          <option value="sales">판매 부수</option>
          <option value="reviews">리뷰 수</option>
          <option value="price">정가</option>
        </select>
      </label>
    </div>
    <p v-if="!rows.length" class="empty">조건에 맞는 도서가 없습니다.</p>
    <EChart v-else ref="chartRef" :option="option" height="320px" />
  </div>
</template>

<script setup>
// F1114 지표 분포 (ECharts 박스플롯) — 장르군마다 지표가 어떻게 퍼져 있는지 비교
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import ChartActions from '@/components/common/ChartActions.vue'
import { categoryAxis, grid, tooltip, valueAxis } from './echartsTheme'
import { FIELDS, boxStats } from '@/utils/aggregate'
import { colorOf, fmtNumber } from '@/utils/format'
import { GENRE_GROUPS } from '@/utils/preprocess'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['clip'])

const chartRef = ref(null)
const field = ref('rating')
const title = computed(() => `장르군별 ${FIELDS[field.value].label} 분포`)

const rows = computed(() =>
  GENRE_GROUPS.map((g) => ({ group: g, box: boxStats(props.items.filter((i) => i.genreGroup === g).map((i) => i[field.value])) })).filter((r) => r.box),
)

const option = computed(() => {
  const f = FIELDS[field.value]
  return {
    grid: grid({ left: 64 }),
    tooltip: tooltip({
      trigger: 'item',
      formatter: (p) => {
        const b = rows.value[p.dataIndex].box
        return `<b>${p.name}</b> (${fmtNumber(b.n)}권)<br/>최대(수염): ${f.format(b.max)}<br/>Q3: ${f.format(b.q3)}<br/>중앙값: ${f.format(b.median)}<br/>Q1: ${f.format(b.q1)}<br/>최소(수염): ${f.format(b.min)}`
      },
    }),
    xAxis: categoryAxis({ data: rows.value.map((r) => r.group) }),
    yAxis: valueAxis({ type: f.log ? 'log' : 'value', scale: true, name: f.label, axisLabel: { formatter: (v) => f.format(v) } }),
    series: [
      {
        type: 'boxplot',
        boxWidth: [12, 36],
        data: rows.value.map((r) => ({
          value: [r.box.min, r.box.q1, r.box.median, r.box.q3, r.box.max],
          itemStyle: { color: colorOf(r.group) + '33', borderColor: colorOf(r.group), borderWidth: 2 },
        })),
      },
    ],
  }
})
</script>
