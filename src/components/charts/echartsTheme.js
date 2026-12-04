// ECharts 공통 설정 — 여러 차트가 같이 쓰는 축·툴팁·그리드 스타일
import { INK } from '@/utils/format'

export const textStyle = { fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', color: INK.secondary }

export const tooltip = (extra = {}) => ({
  backgroundColor: '#191919',
  borderWidth: 0,
  textStyle: { color: '#fff', fontSize: 12 },
  ...extra,
})

export const grid = (extra = {}) => ({ left: 56, right: 24, top: 36, bottom: 48, containLabel: false, ...extra })

export const valueAxis = (extra = {}) => ({
  type: 'value',
  axisLine: { show: false },
  splitLine: { lineStyle: { color: INK.grid } },
  axisLabel: { color: INK.secondary },
  nameTextStyle: { color: INK.secondary },
  ...extra,
})

export const categoryAxis = (extra = {}) => ({
  type: 'category',
  axisLine: { lineStyle: { color: INK.axis } },
  axisTick: { show: false },
  axisLabel: { color: INK.secondary },
  ...extra,
})
