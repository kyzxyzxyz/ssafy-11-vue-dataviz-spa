// F1101 · F1102 — 데이터 구조 정의와 전처리 (books_publishing.jsonl, 도서 10,000권)
//
// [F1101] 필드 역할
//   식별 : title(도서 제목), author(저자) — 화면에서 항목을 구분하는 이름. 고유 키는 전처리에서 id 로 부여
//   분류 : genre(세부 장르, 110종 표기) → 7개 장르군(genreGroup)으로 묶어 1차 분류 기준으로 사용
//          publisher(출판사), priceBand(가격대: 정가 구간으로 직접 정의) 는 보조 분류
//   시간 : publication_year(출간 연도)
//   지표 : rating(평점), price_krw(정가), sales_volume(판매 부수), number_of_reviews(리뷰 수)

export const CURRENT_YEAR = new Date().getFullYear()
export const NUMERIC_FIELDS = ['publication_year', 'rating', 'price_krw', 'sales_volume', 'number_of_reviews']
export const FIELD_LABELS = {
  title: '제목',
  author: '저자',
  publisher: '출판사',
  genre: '장르',
  publication_year: '출간 연도',
  rating: '평점',
  price_krw: '정가',
  sales_volume: '판매 부수',
  number_of_reviews: '리뷰 수',
}

// ---------------------------------------------------------------- 장르 정규화
// 같은 뜻인데 표기가 다른 장르를 하나로 맞춘다
const GENRE_ALIASES = {
  '판타지 소설': '판타지소설',
  판타지: '판타지소설',
  SF: 'SF 소설',
  인문: '인문학',
  심리: '심리학',
  '경제/경영': '경제',
  경영: '경제',
  '미스터리 소설': '미스터리',
  '고전 소설': '고전',
  아동문학: '아동',
  동화: '아동',
  '데이터 과학': 'IT',
  코딩: 'IT',
  기술: 'IT',
  통계: '통계학',
  저널리즘: '언론',
}

// 세부 장르 → 장르군 (분류 기준). 순서가 곧 화면·차트의 색상 순서
export const GENRE_GROUPS = ['소설', '에세이·시', '인문·사회', '과학·환경', 'IT·기술', '경제·자기계발', '예술·생활']
export const OTHER_GROUP = '기타'
const GROUP_OF = {
  소설: ['소설', 'SF 소설', '판타지소설', '미스터리', '역사 소설', '고전', '장르 소설', '공포', '스릴러', '로맨스', '세계문학', '디스토피아', '마술적 리얼리즘', '부조리', '성장', '페미니즘'],
  '에세이·시': ['에세이', '시', '자서전', '여행'],
  '인문·사회': ['인문학', '역사', '철학', '사회', '사회과학', '사회학', '정치', '언론', '심리학', '종교', '문화', '언어학', '교육', '인류학', '문명'],
  '과학·환경': ['과학', '물리학', '천문학', '생물학', '수학', '통계학', '환경', '진화론'],
  'IT·기술': ['IT'],
  '경제·자기계발': ['자기계발', '경제', '재테크'],
  '예술·생활': ['예술', '요리', '아동', '생활', '스포츠', '반려동물', '청소년'],
}
const GROUP_LOOKUP = Object.fromEntries(
  Object.entries(GROUP_OF).flatMap(([group, genres]) => genres.map((g) => [g, group])),
)

export function normalizeGenre(raw) {
  const g = raw.trim()
  return GENRE_ALIASES[g] ?? g
}

// "에세이, 자기계발" · "IT/사회" 처럼 여러 장르가 붙은 값을 나눠 정규화
export function splitGenres(raw) {
  if (!raw) return []
  const list = String(raw)
    .split(/[,/]/)
    .map((g) => g.trim())
    .filter(Boolean)
    .map(normalizeGenre)
  return [...new Set(list)]
}

export const groupOfGenre = (genre) => GROUP_LOOKUP[genre] ?? OTHER_GROUP

// ---------------------------------------------------------------- 가격대 (수치 → 구간 분류)
export const PRICE_BANDS = ['저가 (1.5만 원 미만)', '중가 (1.5~2.2만 원)', '고가 (2.2만 원 이상)']
export function priceBandOf(price) {
  if (price == null) return null
  if (price < 15000) return PRICE_BANDS[0]
  if (price < 22000) return PRICE_BANDS[1]
  return PRICE_BANDS[2]
}

// ---------------------------------------------------------------- 통계 도구
export function quantile(sorted, q) {
  if (!sorted.length) return NaN
  const pos = (sorted.length - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

export function iqrFence(values) {
  const sorted = values.filter((v) => v != null && Number.isFinite(v)).sort((a, b) => a - b)
  const q1 = quantile(sorted, 0.25)
  const q3 = quantile(sorted, 0.75)
  const iqr = q3 - q1
  return { q1, q3, median: quantile(sorted, 0.5), lower: q1 - 1.5 * iqr, upper: q3 + 1.5 * iqr, sorted }
}

export function pearson(xs, ys) {
  const n = xs.length
  if (n < 2) return NaN
  let sx = 0, sy = 0
  for (let i = 0; i < n; i++) { sx += xs[i]; sy += ys[i] }
  const mx = sx / n
  const my = sy / n
  let num = 0, dx = 0, dy = 0
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx
    const b = ys[i] - my
    num += a * b
    dx += a * a
    dy += b * b
  }
  return num / Math.sqrt(dx * dy)
}

export const mean = (arr) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : NaN)

// ---------------------------------------------------------------- 파싱
// 한 줄 = JSON 객체 1개 → 객체 배열. 깨진 줄은 건너뛰고 개수를 onError 로 알린다
export function parseJsonl(text, { onError } = {}) {
  const rows = []
  let broken = 0
  text.split(/\r?\n/).forEach((line) => {
    if (!line.trim()) return
    try {
      const obj = JSON.parse(line)
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) rows.push(obj)
      else broken++
    } catch {
      broken++
    }
  })
  onError?.(broken)
  return rows
}

// ---------------------------------------------------------------- 전처리
const toText = (v) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim())
const toNumber = (v) => {
  if (v == null || v === '') return null
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[^\d.-]/g, ''))
  return Number.isFinite(n) ? n : null
}

// 원본 객체 배열 → 화면에서 쓸 항목 배열
export function preprocess(rows) {
  const items = []
  rows.forEach((row, index) => {
    const title = toText(row.title)
    if (!title) return // 식별 필드가 없으면 항목으로 쓸 수 없다

    const flags = []
    const genres = splitGenres(row.genre)
    if (!genres.length) flags.push('장르 결측')

    // 출간 연도: 정수, 1900 ~ 올해 범위만 유효 (미래 연도는 이상값)
    let year = toNumber(row.publication_year)
    if (year != null) year = Math.round(year)
    if (year != null && (year < 1900 || year > CURRENT_YEAR)) {
      flags.push(`출간 연도 이상값(${year})`)
      year = null
    }

    // 평점: 0 ~ 5 범위, 소수 첫째 자리
    let rating = toNumber(row.rating)
    if (rating != null && (rating < 0 || rating > 5)) {
      flags.push('평점 범위 밖')
      rating = null
    } else if (rating != null) rating = Math.round(rating * 10) / 10

    // 가격·판매량·리뷰: 0 이하/음수는 이상값
    let price = toNumber(row.price_krw)
    if (price != null && price <= 0) { flags.push('가격 이상값'); price = null }
    let sales = toNumber(row.sales_volume)
    if (sales != null && sales < 0) { flags.push('판매량 이상값'); sales = null }
    let reviews = toNumber(row.number_of_reviews ?? row['number_of_reviews (int)'])
    if (reviews != null && reviews < 0) { flags.push('리뷰 수 이상값'); reviews = null }

    const primaryGenre = genres[0] ?? '미분류'
    const author = toText(row.author) || '저자 미상'
    const publisher = toText(row.publisher) || '출판사 미상'

    items.push({
      id: String(index + 1),
      title,
      author,
      publisher,
      genreRaw: toText(row.genre),
      genres,
      genre: primaryGenre,
      genreGroup: groupOfGenre(primaryGenre),
      year,
      rating,
      price,
      priceBand: priceBandOf(price),
      sales,
      reviews,
      reviewRate: sales && reviews != null ? reviews / sales : null, // 판매 1부당 리뷰 수 (입소문 지표)
      flags,
      searchKey: `${title} ${author} ${publisher} ${genres.join(' ')}`.toLowerCase(),
    })
  })

  // 판매량 IQR 상한을 넘는 도서는 지우지 않고 '메가 베스트셀러'로 표시 (실제 흥행작이므로 보존)
  const fence = iqrFence(items.map((i) => i.sales))
  items.forEach((i) => {
    i.isMegaSeller = i.sales != null && i.sales > fence.upper
    Object.freeze(i)
  })
  return items
}

// ---------------------------------------------------------------- 데이터 상태 점검 리포트
// 원본(rows) 기준 결측치·이상치·상관 관계와 전처리 결과를 요약한다 (F1101 선택 화면용)
export function buildReport(rows, items, brokenLines = 0) {
  const missing = Object.keys(FIELD_LABELS).map((field) => {
    const count = rows.filter((r) => {
      const v = r[field]
      return v == null || (typeof v === 'string' && v.trim() === '')
    }).length
    return { field, label: FIELD_LABELS[field], count, ratio: rows.length ? count / rows.length : 0 }
  })

  const outliers = NUMERIC_FIELDS.map((field) => {
    const values = rows.map((r) => toNumber(r[field])).filter((v) => v != null)
    const f = iqrFence(values)
    const count = values.filter((v) => v < f.lower || v > f.upper).length
    return {
      field,
      label: FIELD_LABELS[field],
      min: f.sorted[0],
      q1: f.q1,
      median: f.median,
      q3: f.q3,
      max: f.sorted.at(-1),
      lower: f.lower,
      upper: f.upper,
      count,
      ratio: values.length ? count / values.length : 0,
    }
  })

  // 지표 간 상관 계수 (전처리 후, 값이 모두 있는 항목만)
  const metricKeys = [
    ['year', '출간 연도'],
    ['rating', '평점'],
    ['price', '정가'],
    ['sales', '판매 부수'],
    ['reviews', '리뷰 수'],
  ]
  const complete = items.filter((i) => metricKeys.every(([k]) => i[k] != null))
  const correlation = metricKeys.map(([a]) =>
    metricKeys.map(([b]) => pearson(complete.map((i) => i[a]), complete.map((i) => i[b]))),
  )

  const rawGenreCount = new Set(rows.map((r) => toText(r.genre))).size
  const normGenreCount = new Set(items.flatMap((i) => i.genres)).size

  return {
    rawCount: rows.length,
    itemCount: items.length,
    brokenLines,
    missing,
    outliers,
    correlation: { labels: metricKeys.map(([, l]) => l), matrix: correlation },
    invalidYear: items.filter((i) => i.flags.some((f) => f.startsWith('출간 연도'))).length,
    megaSellers: items.filter((i) => i.isMegaSeller).length,
    rawGenreCount,
    normGenreCount,
  }
}
