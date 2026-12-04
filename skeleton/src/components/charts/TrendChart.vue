<template>
  <div class="chart-card">
    <header class="chart-head">
      <div>
        <h3>{{ title }}</h3>
        <p class="chart-sub">출간 연도 {{ range }} · 아래 막대를 끌어 기간 확대</p>
      </div>
      <ChartActions :title="title" :get-image="(t) => chartRef?.toImage(t)" @clip="emit('clip', $event)" />
    </header>
    <div class="chart-controls">
      <label>지표
        <select v-model="metric">
          <option value="count">출간 도서 수</option>
          <option value="rating">평균 평점</option>
          <option value="sales">평균 판매 부수</option>
          <option value="price">평균 정가</option>
        </select>
      </label>
      <label v-if="metric === 'count'" class="check"><input type="checkbox" v-model="stacked" /> 장르군별로 쌓아 보기</label>
    </div>
    <p v-if="!years.length" class="empty">조건에 맞는 도서가 없습니다.</p>
    <EChart v-else ref="chartRef" :option="option" height="340px" />
  </div>
</template>

<script setup>
// F1114 시간 흐름에 따른 추이 (ECharts) — 기간 확대(dataZoom)와 누적 막대를 쉽게 쓸 수 있다
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import ChartActions from '@/components/common/ChartActions.vue'
import { categoryAxis, grid, tooltip, valueAxis } from './echartsTheme'
import { METRICS, groupStats, statsByYear } from '@/utils/aggregate'
import { colorOf, PRIMARY } from '@/utils/format'
import { GENRE_GROUPS } from '@/utils/preprocess'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['clip'])

const chartRef = ref(null)
const metric = ref('count')
const stacked = ref(false)

const years = computed(() => statsByYear(props.items))
const range = computed(() => (years.value.length ? `${years.value[0].key}~${years.value.at(-1).key}` : '-'))
const title = computed(() => `연도별 ${metric.value === 'count' ? '출간 도서 수' : METRICS[metric.value].label} 추이`)

const option = computed(() => {
  const m = METRICS[metric.value]
  const labels = years.value.map((y) => String(y.key))
  let series
  if (metric.value === 'count' && stacked.value) {
    // 연도 × 장르군 교차 집계
    const byYear = new Map(labels.map((l) => [l, {}]))
    groupStats(props.items.filter((i) => i.year != null), (i) => `${i.year}|${i.genreGroup}`).forEach((g) => {
      const [y, grp] = g.key.split('|')
      byYear.get(y)[grp] = g.count
    })
    series = GENRE_GROUPS.map((grp) => ({
      name: grp,
      type: 'bar',
      stack: 'total',
      barMaxWidth: 28,
      itemStyle: { color: colorOf(grp), borderColor: '#fff', borderWidth: 1 },
      emphasis: { focus: 'series' },
      data: labels.map((l) => byYear.get(l)[grp] ?? 0),
    }))
  } else if (metric.value === 'count') {
    series = [{ name: '출간 도서 수', type: 'bar', barMaxWidth: 28, itemStyle: { color: PRIMARY, borderRadius: [4, 4, 0, 0] }, data: years.value.map((y) => y.count) }]
  } else {
    // 표본이 적은 연도(10권 미만)는 평균이 흔들리므로 점선 구간으로 구분
    series = [
      {
        name: m.label,
        type: 'line',
        smooth: false,
        symbolSize: 6,
        lineStyle: { width: 2, color: PRIMARY },
        itemStyle: { color: PRIMARY },
        data: years.value.map((y) => ({ value: y[metric.value], count: y.count, itemStyle: y.count < 10 ? { color: '#fff', borderColor: PRIMARY } : undefined })),
      },
    ]
  }
  return {
    grid: grid({ bottom: 72, left: 64 }),
    legend: { show: series.length > 1, top: 0, type: 'scroll', icon: 'circle', itemWidth: 10 },
    tooltip: tooltip({
      trigger: 'axis',
      axisPointer: { type: metric.value === 'count' ? 'shadow' : 'line' },
      valueFormatter: (v) => m.format(v),
    }),
    xAxis: categoryAxis({ data: labels }),
    yAxis: valueAxis({
      name: `${metric.value === 'count' ? '도서 수' : m.label} (${m.unit})`,
      scale: metric.value !== 'count',
      axisLabel: { formatter: (v) => m.format(v) },
    }),
    // 2010년 이전은 도서가 적으므로 기본 보기는 2005년부터
    dataZoom: [
      { type: 'slider', bottom: 12, height: 18, startValue: labels.findIndex((l) => +l >= 2005) },
      { type: 'inside' },
    ],
    series,
  }
})
</script>
