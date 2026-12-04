<template>
  <section>
    <div class="page-head">
      <h1>인사이트 대시보드</h1>
      <p class="muted">필터를 바꾸면 모든 차트와 요약 수치가 함께 갱신됩니다 · 차트는 PNG/JPG 저장, 노트 첨부 가능</p>
    </div>

    <!-- F1115 필터: 차트 위 한 줄 -->
    <div class="filter-bar panel sticky-filters">
      <div class="chips" role="group" aria-label="장르군 (여러 개 선택)">
        <button class="chip" :class="{ on: groups.length === GENRE_GROUPS.length }" @click="toggleAll">전체</button>
        <button
          v-for="g in GENRE_GROUPS"
          :key="g"
          class="chip"
          :class="{ on: groups.includes(g) }"
          :aria-pressed="groups.includes(g)"
          :style="{ '--dot': colorOf(g) }"
          @click="toggleGroup(g)"
        ><i class="dot" aria-hidden="true"></i>{{ g }}</button>
      </div>
      <div class="filter-row">
        <label>출간 연도
          <span class="range-pair">
            <input type="number" v-model.number="yearFrom" :min="bounds.yearMin" :max="yearTo" aria-label="시작 연도" />
            ~
            <input type="number" v-model.number="yearTo" :min="yearFrom" :max="bounds.yearMax" aria-label="끝 연도" />
          </span>
        </label>
        <label>정가 상한 <strong>{{ fmtKrw(priceMax) }}</strong>
          <input type="range" v-model.number="priceMax" :min="bounds.priceMin" :max="bounds.priceMax" step="500" />
        </label>
        <label>최소 평점 <strong>{{ ratingMin.toFixed(1) }}</strong>
          <input type="range" v-model.number="ratingMin" min="0" max="5" step="0.1" />
        </label>
        <label class="check"><input type="checkbox" v-model="megaOnly" /> 메가 베스트셀러만</label>
        <button class="btn ghost sm" @click="reset">초기화</button>
      </div>
    </div>

    <!-- 요약 수치 -->
    <dl class="kpi-row">
      <div class="kpi"><dt>도서 수</dt><dd>{{ fmtNumber(filtered.length) }}<small>권</small></dd><span class="muted small">전체의 {{ fmtPercent(filtered.length / items.length) }}</span></div>
      <div class="kpi"><dt>평균 평점</dt><dd>{{ fmtDecimal(summary.rating, 2) }}</dd><span class="muted small">전체 {{ fmtDecimal(overall.rating, 2) }}</span></div>
      <div class="kpi"><dt>평균 판매</dt><dd>{{ fmtCompact(summary.sales) }}<small>부</small></dd><span class="muted small">전체 {{ fmtCompact(overall.sales) }}부</span></div>
      <div class="kpi"><dt>평균 리뷰</dt><dd>{{ fmtCompact(summary.reviews) }}<small>건</small></dd><span class="muted small">전체 {{ fmtCompact(overall.reviews) }}건</span></div>
      <div class="kpi"><dt>평균 정가</dt><dd>{{ fmtKrw(Math.round(summary.price || 0)) }}</dd><span class="muted small">전체 {{ fmtKrw(Math.round(overall.price)) }}</span></div>
    </dl>

    <p v-if="!filtered.length" class="empty panel">조건에 맞는 도서가 없습니다. 필터를 넓혀 보세요.</p>
    <template v-else>
      <div class="dash-grid">
        <CategoryCompareChart :items="filtered" @clip="clip" />
        <DistributionChart :items="filtered" @clip="clip" />
        <RelationChart :items="filtered" @clip="clip" />
        <TrendChart :items="filtered" @clip="clip" />
      </div>
      <!-- F1117 AI 시각화 분석 -->
      <AiInsightPanel :items="filtered" :filter-desc="filterDesc" />
    </template>

    <!-- F1101 (선택) 데이터 구조 분석 화면 -->
    <DataReport v-if="report" :report="report" @clip="clip" />
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import CategoryCompareChart from '@/components/charts/CategoryCompareChart.vue'
import RelationChart from '@/components/charts/RelationChart.vue'
import TrendChart from '@/components/charts/TrendChart.vue'
import DistributionChart from '@/components/charts/DistributionChart.vue'
import AiInsightPanel from '@/components/ai/AiInsightPanel.vue'
import DataReport from '@/components/insights/DataReport.vue'
import { GENRE_GROUPS } from '@/utils/preprocess'
import { groupStats } from '@/utils/aggregate'
import { colorOf, fmtCompact, fmtDecimal, fmtKrw, fmtNumber, fmtPercent } from '@/utils/format'

// App 이 내려 주는 항목 데이터와 데이터 점검 리포트
const props = defineProps({
  items: { type: Array, required: true },
  report: { type: Object, default: null },
})
const emit = defineEmits(['clip-chart'])
const clip = (payload) => emit('clip-chart', payload)

// 필터 범위는 데이터에서 계산
const bounds = computed(() => {
  const years = props.items.map((i) => i.year).filter((v) => v != null)
  const prices = props.items.map((i) => i.price).filter((v) => v != null)
  return {
    yearMin: Math.min(...years),
    yearMax: Math.max(...years),
    priceMin: Math.min(...prices),
    priceMax: Math.max(...prices),
  }
})

const groups = ref([...GENRE_GROUPS])
const yearFrom = ref(bounds.value.yearMin)
const yearTo = ref(bounds.value.yearMax)
const priceMax = ref(bounds.value.priceMax)
const ratingMin = ref(0)
const megaOnly = ref(false)

function toggleGroup(g) {
  // 모두 선택된 상태에서 누르면 그 장르군만 보기
  if (groups.value.length === GENRE_GROUPS.length) groups.value = [g]
  else if (groups.value.includes(g)) groups.value = groups.value.length > 1 ? groups.value.filter((x) => x !== g) : [...GENRE_GROUPS]
  else groups.value = GENRE_GROUPS.filter((x) => x === g || groups.value.includes(x))
}
const toggleAll = () => (groups.value = [...GENRE_GROUPS])

function reset() {
  toggleAll()
  yearFrom.value = bounds.value.yearMin
  yearTo.value = bounds.value.yearMax
  priceMax.value = bounds.value.priceMax
  ratingMin.value = 0
  megaOnly.value = false
}

// 연도 입력값 보정: 비어 있으면 데이터 범위 끝값, 시작 > 끝이면 서로 바꾼다
const yearRange = computed(() => {
  const { yearMin, yearMax } = bounds.value
  const from = Number.isFinite(yearFrom.value) ? yearFrom.value : yearMin
  const to = Number.isFinite(yearTo.value) ? yearTo.value : yearMax
  return from <= to ? [from, to] : [to, from]
})

// 필터를 적용한 항목 — 모든 차트가 이 값을 받는다
const filtered = computed(() => {
  const gs = new Set(groups.value)
  const [from, to] = yearRange.value
  const allYears = from <= bounds.value.yearMin && to >= bounds.value.yearMax
  return props.items.filter(
    (i) =>
      gs.has(i.genreGroup) &&
      // 연도 필터를 건드리지 않았다면 연도 결측(이상값 제거) 도서도 포함
      (allYears ? true : i.year != null && i.year >= from && i.year <= to) &&
      (i.price == null || i.price <= priceMax.value) &&
      (i.rating ?? 0) >= ratingMin.value &&
      (!megaOnly.value || i.isMegaSeller),
  )
})

const avgOf = (list) => groupStats(list, () => 'all')[0] ?? {}
const summary = computed(() => avgOf(filtered.value))
const overall = computed(() => avgOf(props.items))

const filterDesc = computed(() => ({
  장르군: groups.value.length === GENRE_GROUPS.length ? '전체' : groups.value.join(', '),
  출간연도: yearRange.value.join('~'),
  정가상한: priceMax.value,
  최소평점: ratingMin.value,
  메가베스트셀러만: megaOnly.value,
}))
</script>
