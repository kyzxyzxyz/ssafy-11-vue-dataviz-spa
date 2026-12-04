<template>
  <details class="panel data-report">
    <summary>
      <h2>데이터 구조 분석 · 전처리 리포트</h2>
      <span class="muted small">원본 {{ fmtNumber(report.rawCount) }}행 → 정제 {{ fmtNumber(report.itemCount) }}권</span>
    </summary>

    <div class="report-grid">
      <section>
        <h3>필드 역할 (F1101)</h3>
        <table>
          <thead><tr><th>역할</th><th>필드</th><th>사용처</th></tr></thead>
          <tbody>
            <tr><td>식별</td><td>title, author</td><td>카드·상세 제목, 검색</td></tr>
            <tr><td>분류</td><td>genre → 장르군(7), publisher, 가격대(정가 구간)</td><td>목록 필터, 분류별 비교</td></tr>
            <tr><td>시간</td><td>publication_year</td><td>연도별 추이, 기간 필터</td></tr>
            <tr><td>지표</td><td>rating, price_krw, sales_volume, number_of_reviews</td><td>정렬, 비교·관계·분포 차트</td></tr>
          </tbody>
        </table>
      </section>

      <section>
        <h3>전처리 결과 (F1102)</h3>
        <ul class="report-list">
          <li>형식이 깨진 줄: <strong>{{ report.brokenLines }}</strong>건 (건너뜀)</li>
          <li>장르 표기 정규화: <strong>{{ report.rawGenreCount }}</strong>종 → 세부 장르 <strong>{{ report.normGenreCount }}</strong>종 → 장르군 <strong>7</strong>개</li>
          <li>미래 출간 연도(이상값): <strong>{{ report.invalidYear }}</strong>건 → 연도만 결측 처리</li>
          <li>판매량 IQR 상한 초과: <strong>{{ report.megaSellers }}</strong>건 → 삭제하지 않고 ‘메가 베스트셀러’로 표시</li>
        </ul>
        <h4>결측치</h4>
        <table class="compact-table">
          <thead><tr><th>필드</th><th>결측</th><th>비율</th></tr></thead>
          <tbody><tr v-for="m in report.missing" :key="m.field"><td>{{ m.label }} <code>{{ m.field }}</code></td><td>{{ m.count }}</td><td>{{ fmtPercent(m.ratio) }}</td></tr></tbody>
        </table>
      </section>

      <section class="span-2">
        <h3>수치 필드 IQR 이상치 점검 (원본 기준)</h3>
        <div class="table-scroll">
        <table class="compact-table">
          <thead><tr><th>필드</th><th>최소</th><th>Q1</th><th>중앙값</th><th>Q3</th><th>최대</th><th>정상 범위</th><th>이상치</th></tr></thead>
          <tbody>
            <tr v-for="o in report.outliers" :key="o.field">
              <td>{{ o.label }}</td><td>{{ n(o.min, o.field) }}</td><td>{{ n(o.q1, o.field) }}</td><td>{{ n(o.median, o.field) }}</td><td>{{ n(o.q3, o.field) }}</td><td>{{ n(o.max, o.field) }}</td>
              <td>{{ n(o.lower, o.field) }} ~ {{ n(o.upper, o.field) }}</td><td>{{ fmtNumber(o.count) }} ({{ fmtPercent(o.ratio) }})</td>
            </tr>
          </tbody>
        </table>
        </div>
      </section>

      <CorrelationHeatmap class="span-2" :labels="report.correlation.labels" :matrix="report.correlation.matrix" @clip="emit('clip', $event)" />
    </div>
  </details>
</template>

<script setup>
// F1101 (선택) 데이터 구조 분석 화면 — 결측치, IQR 이상치, 상관 관계
import CorrelationHeatmap from '@/components/charts/CorrelationHeatmap.vue'
import { fmtNumber, fmtPercent } from '@/utils/format'

defineProps({ report: { type: Object, required: true } })
const emit = defineEmits(['clip'])
// 연도는 1,990 처럼 쉼표가 붙지 않게 그대로, 작은 수(평점)는 소수 둘째 자리까지
const n = (v, field) => (field === 'publication_year' ? String(Math.round(v)) : Math.abs(v) < 10 ? Number(v.toFixed(2)).toString() : fmtNumber(v))
</script>
