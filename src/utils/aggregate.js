// 차트에 넘기기 전 10,000건을 집계하는 함수 모음 (NF1104: 집계 후 렌더링)
import { fmtCompact, fmtDecimal, fmtKrw, fmtNumber } from './format'
import { GENRE_GROUPS, PRICE_BANDS, mean, pearson, quantile } from './preprocess'

// 지표 정의 — 화면의 선택 상자와 차트 축 제목, 값 포맷을 한 곳에서 관리
export const METRICS = {
  count: { label: '도서 수', unit: '권', format: (v) => fmtNumber(v) },
  rating: { label: '평균 평점', unit: '점', format: (v) => fmtDecimal(v, 2), field: 'rating' },
  sales: { label: '평균 판매 부수', unit: '부', format: (v) => fmtCompact(v), field: 'sales' },
  reviews: { label: '평균 리뷰 수', unit: '건', format: (v) => fmtCompact(v), field: 'reviews' },
  price: { label: '평균 정가', unit: '원', format: (v) => fmtKrw(Math.round(v)), field: 'price' },
}

// 원값 필드 (산점도·분포용)
export const FIELDS = {
  rating: { label: '평점', format: (v) => fmtDecimal(v, 1), log: false },
  sales: { label: '판매 부수', format: (v) => fmtCompact(v), log: true },
  reviews: { label: '리뷰 수', format: (v) => fmtCompact(v), log: true },
  price: { label: '정가(원)', format: (v) => fmtNumber(v), log: false },
  year: { label: '출간 연도', format: (v) => String(v), log: false },
}

// 분류 기준 정의
export const DIMENSIONS = {
  genreGroup: { label: '장르군', key: (i) => i.genreGroup, order: GENRE_GROUPS },
  priceBand: { label: '가격대', key: (i) => i.priceBand, order: PRICE_BANDS },
  publisher: { label: '출판사 (도서 수 TOP 10)', key: (i) => i.publisher, top: 10 },
}

// 분류별로 묶어 도서 수와 지표 평균을 계산
export function groupStats(items, keyFn) {
  const map = new Map()
  for (const i of items) {
    const k = keyFn(i)
    if (k == null) continue
    let g = map.get(k)
    if (!g) map.set(k, (g = { key: k, count: 0, sum: { rating: 0, sales: 0, reviews: 0, price: 0 }, n: { rating: 0, sales: 0, reviews: 0, price: 0 } }))
    g.count++
    for (const f of ['rating', 'sales', 'reviews', 'price']) {
      if (i[f] != null) {
        g.sum[f] += i[f]
        g.n[f]++
      }
    }
  }
  return [...map.values()].map((g) => ({
    key: g.key,
    count: g.count,
    rating: g.n.rating ? g.sum.rating / g.n.rating : null,
    sales: g.n.sales ? g.sum.sales / g.n.sales : null,
    reviews: g.n.reviews ? g.sum.reviews / g.n.reviews : null,
    price: g.n.price ? g.sum.price / g.n.price : null,
    totalSales: g.sum.sales,
  }))
}

export function statsByDimension(items, dimKey) {
  const dim = DIMENSIONS[dimKey]
  let rows = groupStats(items, dim.key)
  if (dim.order) rows.sort((a, b) => dim.order.indexOf(a.key) - dim.order.indexOf(b.key))
  else if (dim.top) rows = rows.sort((a, b) => b.count - a.count).slice(0, dim.top)
  else rows.sort((a, b) => String(a.key).localeCompare(String(b.key)))
  return rows
}

// 연도별 집계 (연도가 유효한 도서만)
export function statsByYear(items) {
  return groupStats(items.filter((i) => i.year != null), (i) => i.year).sort((a, b) => a.key - b.key)
}

// 값 배열의 사분위 요약 (박스플롯용)
export function boxStats(values) {
  const s = values.filter((v) => v != null).sort((a, b) => a - b)
  if (!s.length) return null
  const q1 = quantile(s, 0.25)
  const q3 = quantile(s, 0.75)
  const iqr = q3 - q1
  const lo = s.find((v) => v >= q1 - 1.5 * iqr)
  const hi = s.findLast((v) => v <= q3 + 1.5 * iqr)
  return { min: lo, q1, median: quantile(s, 0.5), q3, max: hi, n: s.length }
}

// 백분위: 값이 목록 안에서 몇 % 지점인지 (0~100)
export function percentileOf(values, v) {
  if (v == null || !values.length) return null
  let below = 0, equal = 0
  for (const x of values) {
    if (x < v) below++
    else if (x === v) equal++
  }
  return ((below + equal / 2) / values.length) * 100
}

export function correlation(items, a, b) {
  const pts = items.filter((i) => i[a] != null && i[b] != null)
  return pearson(pts.map((i) => i[a]), pts.map((i) => i[b]))
}

// AI 분석(F1117)에 보낼 집계 요약 — 원본 대신 작은 요약만 보내 크레딧을 아낀다
export function summarizeForAi(items, filterDesc) {
  const round = (v, d = 1) => (v == null ? null : Math.round(v * 10 ** d) / 10 ** d)
  const groups = statsByDimension(items, 'genreGroup').map((g) => ({
    장르군: g.key,
    도서수: g.count,
    평균평점: round(g.rating, 2),
    평균판매: Math.round(g.sales ?? 0),
    평균리뷰: Math.round(g.reviews ?? 0),
    평균정가: Math.round(g.price ?? 0),
  }))
  const prices = statsByDimension(items, 'priceBand').map((g) => ({ 가격대: g.key, 도서수: g.count, 평균판매: Math.round(g.sales ?? 0), 평균평점: round(g.rating, 2) }))
  const years = statsByYear(items)
    .filter((y) => y.key >= 2005)
    .map((y) => ({ 연도: y.key, 도서수: y.count, 평균평점: round(y.rating, 2), 평균판매: Math.round(y.sales ?? 0) }))
  return {
    필터: filterDesc,
    전체도서수: items.length,
    평균평점: round(mean(items.filter((i) => i.rating != null).map((i) => i.rating)), 2),
    상관계수: {
      평점_판매: round(correlation(items, 'rating', 'sales'), 2),
      판매_리뷰: round(correlation(items, 'sales', 'reviews'), 2),
      정가_판매: round(correlation(items, 'price', 'sales'), 2),
      연도_정가: round(correlation(items, 'year', 'price'), 2),
    },
    장르군별: groups,
    가격대별: prices,
    연도별: years,
  }
}
