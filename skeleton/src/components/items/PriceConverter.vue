<template>
  <section class="section">
    <div class="section-head">
      <h2>해외 독자를 위한 가격 환산</h2>
      <span class="muted small">외부 API · ExchangeRate-API</span>
    </div>
    <p v-if="price == null" class="empty">정가 정보가 없습니다.</p>
    <p v-else-if="state === 'loading'" class="muted">환율을 불러오는 중...</p>
    <p v-else-if="state === 'error'" class="notice">환율 정보를 불러오지 못했습니다. ({{ error }})</p>
    <template v-else>
      <ul class="fx-list">
        <li v-for="c in CURRENCIES" :key="c.code">
          <span class="fx-code">{{ c.flag }} {{ c.code }}</span>
          <strong>{{ format(c) }}</strong>
        </li>
      </ul>
      <p class="muted small">기준: {{ updated }} · 1 KRW 기준 환율로 계산한 참고 금액</p>
    </template>
  </section>
</template>

<script setup>
// F1119 외부 API 연동 — 도서 정가(원)를 주요 통화로 환산한다.
// open.er-api.com 은 API Key 없이 쓸 수 있고 브라우저 요청(CORS)을 허용한다.
// 하루 1번 갱신되는 값이므로 세션 동안 한 번만 받아 모든 상세 화면이 함께 쓴다.
import { onMounted, ref } from 'vue'
import axios from 'axios'

const props = defineProps({ price: { type: Number, default: null } })

const CURRENCIES = [
  { code: 'USD', flag: '🇺🇸', digits: 2 },
  { code: 'JPY', flag: '🇯🇵', digits: 0 },
  { code: 'EUR', flag: '🇪🇺', digits: 2 },
  { code: 'CNY', flag: '🇨🇳', digits: 1 },
]
const state = ref('loading')
const error = ref('')
const rates = ref({})
const updated = ref('')

let cache // 모듈 범위 캐시: 같은 세션에서 다시 요청하지 않는다
async function fetchRates() {
  cache ??= axios.get('https://open.er-api.com/v6/latest/KRW', { timeout: 8000 }).then(({ data }) => {
    if (data.result !== 'success') throw new Error(data['error-type'] ?? '응답 오류')
    return data
  })
  return cache
}

onMounted(async () => {
  try {
    const data = await fetchRates()
    rates.value = data.rates
    updated.value = new Date(data.time_last_update_unix * 1000).toLocaleDateString('ko-KR')
    state.value = 'ready'
  } catch (e) {
    cache = undefined
    error.value = e.message
    state.value = 'error'
  }
})

const format = (c) =>
  new Intl.NumberFormat('ko-KR', { style: 'currency', currency: c.code, maximumFractionDigits: c.digits }).format(
    props.price * (rates.value[c.code] ?? 0),
  )
</script>
