<template>
  <div class="chart-card">
    <header class="chart-head">
      <div>
        <h3>지표 간 상관 계수</h3>
        <p class="chart-sub">피어슨 r · 파랑 = 양의 상관, 빨강 = 음의 상관, 회색 = 상관 없음</p>
      </div>
      <ChartActions title="지표 간 상관 계수" :get-image="(t) => chartRef?.toImage(t)" @clip="emit('clip', $event)" />
    </header>
    <EChart ref="chartRef" :option="option" height="320px" />
  </div>
</template>

<script setup>
// 데이터 상태 점검용 상관 계수 히트맵 (ECharts) — 발산형 색상: 파랑 ↔ 회색 ↔ 빨강
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import ChartActions from '@/components/common/ChartActions.vue'
import { categoryAxis, grid, tooltip } from './echartsTheme'

const props = defineProps({ labels: { type: Array, required: true }, matrix: { type: Array, required: true } })
const emit = defineEmits(['clip'])
const chartRef = ref(null)

const option = computed(() => {
  const data = []
  props.matrix.forEach((row, y) =>
    row.forEach((v, x) => {
      const r = Math.round(v * 100) / 100
      // 진한 칸 위에서는 흰 글씨로 읽히게 한다
      data.push({ value: [x, y, r], label: { color: Math.abs(r) > 0.6 ? '#fff' : '#191919' } })
    }),
  )
  return {
    grid: grid({ left: 80, bottom: 70, top: 12, right: 12 }),
    tooltip: tooltip({ formatter: (p) => `${props.labels[p.value[1]]} × ${props.labels[p.value[0]]}<br/>r = ${p.value[2]}` }),
    xAxis: categoryAxis({ data: props.labels, splitArea: { show: false } }),
    yAxis: categoryAxis({ data: props.labels, inverse: true }),
    visualMap: {
      min: -1,
      max: 1,
      calculable: false,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      itemWidth: 12,
      text: ['+1', '-1'],
      inRange: { color: ['#ec4647', '#f5a3a3', '#efefef', '#84b9f3', '#1757ac'] },
    },
    series: [
      {
        type: 'heatmap',
        data,
        label: { show: true, formatter: (p) => p.value[2].toFixed(2) },
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
      },
    ],
  }
})
</script>
