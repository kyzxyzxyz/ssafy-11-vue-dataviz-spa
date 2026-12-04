// Chart.js 공통 설정 — 모든 차트 종류를 등록하고, 글꼴·색·축 등 기본값을 한 곳에서 정한다.
import { Chart, registerables } from 'chart.js'
import { INK } from '@/utils/format'

Chart.register(...registerables)
Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", sans-serif'
Chart.defaults.font.size = 12
Chart.defaults.color = INK.secondary
Chart.defaults.borderColor = INK.grid
Chart.defaults.maintainAspectRatio = false
Chart.defaults.animation.duration = 300

// 막대 공통 모양: 얇은 막대, 끝 4px 라운드, 막대 사이 간격
export const barDataset = (overrides = {}) => ({
  borderRadius: 4,
  borderSkipped: 'start',
  maxBarThickness: 36,
  categoryPercentage: 0.8,
  barPercentage: 0.9,
  ...overrides,
})

// 여러 차트가 같이 쓰는 옵션. 축은 연하게, 툴팁은 항상 켠다
export function baseOptions({ horizontal = false, valueFormat = (v) => v, valueTitle = '', legend = false } = {}) {
  const valueAxis = {
    beginAtZero: true,
    grid: { color: INK.grid },
    border: { display: false },
    title: { display: Boolean(valueTitle), text: valueTitle },
    ticks: { callback: (v) => valueFormat(v) },
  }
  const categoryAxis = { grid: { display: false }, border: { color: INK.axis } }
  return {
    indexAxis: horizontal ? 'y' : 'x',
    responsive: true,
    interaction: { mode: 'nearest', intersect: false, axis: horizontal ? 'y' : 'x' },
    plugins: {
      legend: { display: legend, position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } },
      tooltip: {
        backgroundColor: '#191919',
        padding: 10,
        callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${valueFormat(horizontal ? ctx.parsed.x : ctx.parsed.y)}` },
      },
    },
    scales: horizontal ? { x: valueAxis, y: categoryAxis } : { x: categoryAxis, y: valueAxis },
  }
}

// vue-chartjs 컴포넌트 ref → 이미지 (F1116)
// 캔버스는 배경이 투명하므로(JPEG 로 저장하면 검게 보임) 흰 캔버스 위에 한 번 더 그려서 내보낸다
export function chartjsImage(componentRef, type = 'image/png') {
  const chart = componentRef?.chart
  if (!chart) return null
  chart.update('none') // 애니메이션 없이 최종 상태를 즉시 그린다
  const src = chart.canvas
  const out = document.createElement('canvas')
  out.width = src.width
  out.height = src.height
  const ctx = out.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, out.width, out.height)
  ctx.drawImage(src, 0, 0)
  return out.toDataURL(type, 0.9)
}
