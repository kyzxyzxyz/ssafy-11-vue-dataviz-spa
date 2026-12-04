<template>
  <div ref="el" :style="{ width: '100%', height }"></div>
</template>

<script setup>
// ECharts 공통 래퍼 — option 을 받아 차트를 그리고, option 이 바뀌면 다시 그린다.
// 사용: <EChart :option="option" height="360px" />
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import * as echarts from 'echarts/core'
import { BarChart, BoxplotChart, HeatmapChart, LineChart, ScatterChart } from 'echarts/charts'
import { DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, TooltipComponent, VisualMapComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { CATEGORICAL } from '@/utils/format'
import { textStyle } from './echartsTheme'

// 쓰는 차트·구성 요소만 등록해 번들 크기를 줄인다 (전체 import 대비 약 1/3)
echarts.use([BarChart, BoxplotChart, HeatmapChart, LineChart, ScatterChart, DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, TooltipComponent, VisualMapComponent, CanvasRenderer])

const props = defineProps({
  option: { type: Object, required: true },
  height: { type: String, default: '360px' },
})

const el = ref(null)
const chart = shallowRef(null)
let observer

const withDefaults = (option) => ({ color: CATEGORICAL, textStyle, animationDuration: 300, ...option })

onMounted(() => {
  chart.value = echarts.init(el.value)
  chart.value.setOption(withDefaults(props.option))
  // 화면 크기가 바뀌면 차트 크기도 맞춘다
  observer = new ResizeObserver(() => chart.value?.resize())
  observer.observe(el.value)
})

watch(() => props.option, (option) => chart.value?.setOption(withDefaults(option), { notMerge: true }))

onBeforeUnmount(() => {
  observer?.disconnect()
  chart.value?.dispose()
})

// F1116 이미지로 내보내기 (흰 배경, 2배 해상도)
function toImage(mime = 'image/png') {
  return chart.value?.getDataURL({
    type: mime === 'image/jpeg' ? 'jpeg' : 'png',
    pixelRatio: 2,
    backgroundColor: '#ffffff',
  })
}

// 부모 컴포넌트에서 ECharts 인스턴스에 접근할 수 있게 한다
defineExpose({ chart, toImage })
</script>
