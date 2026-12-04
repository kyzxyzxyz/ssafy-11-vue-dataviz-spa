<template>
  <div class="chart-card">
    <header class="chart-head">
      <div>
        <h3>{{ title }}</h3>
        <p class="chart-sub">주황 막대와 세로선이 이 도서가 속한 구간입니다{{ FIELDS[field].log ? ' (로그 구간)' : '' }}</p>
      </div>
      <ChartActions :title="title" :get-image="(t) => chartRef?.toImage(t)" @clip="emit('clip', $event)" />
    </header>
    <div class="chart-controls">
      <label>지표
        <select v-model="field">
          <option value="sales">판매 부수</option>
          <option value="rating">평점</option>
          <option value="reviews">리뷰 수</option>
          <option value="price">정가</option>
        </select>
      </label>
    </div>
    <EChart ref="chartRef" :option="option" height="280px" />
  </div>
</template>

<script setup>
// F1109 장르군 안의 지표 분포(히스토그램) 속 이 도서의 위치 (ECharts)
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import ChartActions from '@/components/common/ChartActions.vue'
import { categoryAxis, grid, tooltip, valueAxis } from './echartsTheme'
import { FIELDS } from '@/utils/aggregate'
import { ACCENT, fmtNumber, PRIMARY } from '@/utils/format'

const props = defineProps({ item: { type: Object, required: true }, items: { type: Array, required: true } })
const emit = defineEmits(['clip'])
const chartRef = ref(null)
const field = ref('sales')
const BIN_COUNT = 20

const title = computed(() => `${props.item.genreGroup} ${FIELDS[field.value].label} 분포 속 위치`)

const bins = computed(() => {
  const f = FIELDS[field.value]
  const tf = f.log ? Math.log10 : (v) => v
  const inv = f.log ? (v) => 10 ** v : (v) => v
  const values = props.items.filter((i) => i.genreGroup === props.item.genreGroup && i[field.value] > 0).map((i) => tf(i[field.value]))
  if (!values.length) return { list: [], hit: -1 }
  const min = Math.min(...values)
  const max = Math.max(...values)
  const width = (max - min) / BIN_COUNT || 1
  const list = Array.from({ length: BIN_COUNT }, (_, k) => ({ from: inv(min + k * width), to: inv(min + (k + 1) * width), count: 0 }))
  const idx = (v) => Math.min(BIN_COUNT - 1, Math.floor((v - min) / width))
  values.forEach((v) => list[idx(v)].count++)
  const own = props.item[field.value]
  return { list, hit: own > 0 ? idx(tf(own)) : -1 }
})

const option = computed(() => {
  const f = FIELDS[field.value]
  const { list, hit } = bins.value
  const labels = list.map((b) => f.format(b.from))
  return {
    grid: grid({ left: 52, bottom: 56 }),
    tooltip: tooltip({
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: ([p]) => {
        const b = list[p.dataIndex]
        return `${f.format(b.from)} ~ ${f.format(b.to)}<br/>도서 ${fmtNumber(b.count)}권${p.dataIndex === hit ? '<br/><b>← 이 도서가 속한 구간</b>' : ''}`
      },
    }),
    xAxis: categoryAxis({ data: labels, name: f.label, nameLocation: 'middle', nameGap: 36, axisLabel: { interval: 3 } }),
    yAxis: valueAxis({ name: '도서 수' }),
    series: [
      {
        type: 'bar',
        barCategoryGap: '8%',
        data: list.map((b, k) => ({ value: b.count, itemStyle: { color: k === hit ? ACCENT : PRIMARY, opacity: k === hit ? 1 : 0.55, borderRadius: [4, 4, 0, 0] } })),
        markLine: hit >= 0 ? { symbol: 'none', silent: true, lineStyle: { color: ACCENT, width: 2 }, label: { formatter: '이 도서', color: '#191919' }, data: [{ xAxis: hit }] } : undefined,
      },
    ],
  }
})
</script>
