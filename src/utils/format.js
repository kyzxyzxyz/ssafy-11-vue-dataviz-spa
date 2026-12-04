// 여러 화면과 차트에서 함께 쓰는 포맷과 분류별 색상
import { GENRE_GROUPS, OTHER_GROUP } from './preprocess'

const nf = new Intl.NumberFormat('ko-KR')
export const fmtNumber = (n) => (n == null || Number.isNaN(n) ? '-' : nf.format(Math.round(n)))
export const fmtDecimal = (n, d = 2) => (n == null || Number.isNaN(n) ? '-' : n.toFixed(d))
export const fmtDate = (iso) => new Date(iso).toLocaleString('ko-KR')
export const fmtDay = (iso) => new Date(iso).toLocaleDateString('ko-KR')
export const fmtKrw = (n) => (n == null ? '-' : `${nf.format(n)}원`)
export const fmtPercent = (r, d = 1) => (r == null || Number.isNaN(r) ? '-' : `${(r * 100).toFixed(d)}%`)

// 1.2만, 3.4억 처럼 큰 수를 짧게
export function fmtCompact(n) {
  if (n == null || Number.isNaN(n)) return '-'
  const abs = Math.abs(n)
  if (abs >= 1e8) return `${(n / 1e8).toFixed(1).replace(/\.0$/, '')}억`
  if (abs >= 1e4) return `${(n / 1e4).toFixed(1).replace(/\.0$/, '')}만`
  return nf.format(Math.round(n))
}

// ---------------------------------------------------------------- 색상
// 범주색은 고정 순서로 배정한다 (필터로 장르군이 빠져도 남은 장르군의 색은 그대로)
export const CATEGORICAL = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
export const NEUTRAL = '#8a8a8a'
export const PRIMARY = CATEGORICAL[0]
export const ACCENT = CATEGORICAL[1]
export const INK = { primary: '#191919', secondary: '#666666', grid: '#e7e7e7', axis: '#c2c2c2' }

export const GROUP_COLORS = Object.fromEntries(GENRE_GROUPS.map((g, i) => [g, CATEGORICAL[i]]))
GROUP_COLORS[OTHER_GROUP] = NEUTRAL
export const colorOf = (group) => GROUP_COLORS[group] ?? NEUTRAL

// 장르군 대표 이미지 (public/images/genres/*.svg, 직접 제작)
const GROUP_IMAGE = {
  소설: 'novel',
  '에세이·시': 'essay',
  '인문·사회': 'humanities',
  '과학·환경': 'science',
  'IT·기술': 'tech',
  '경제·자기계발': 'business',
  '예술·생활': 'life',
  [OTHER_GROUP]: 'etc',
}
export const groupImage = (group) =>
  `${import.meta.env.BASE_URL}images/genres/${GROUP_IMAGE[group] ?? 'etc'}.svg`

export const stars = (rating) => {
  if (rating == null) return ''
  const full = Math.round(rating)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}
