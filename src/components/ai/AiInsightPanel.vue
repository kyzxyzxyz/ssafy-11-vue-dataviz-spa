<template>
  <section class="panel ai-panel">
    <div class="ai-head">
      <div>
        <h2>✦ AI 인사이트</h2>
        <p class="muted small">현재 필터의 집계 결과(장르군·가격대·연도별 평균, 상관 계수)만 AI에 보내 해석을 받습니다 · {{ GMS_MODEL }}</p>
      </div>
      <button class="btn primary" :disabled="state === 'loading' || !hasGmsKey" @click="analyze">
        {{ state === 'loading' ? '분석 중...' : state === 'ready' ? '다시 분석' : '차트 해석 요청' }}
      </button>
    </div>
    <p v-if="!hasGmsKey" class="notice small">.env 에 GMS_KEY 를 넣고 개발 서버를 다시 시작하면 사용할 수 있습니다.</p>
    <div v-if="state === 'loading'" class="ai-wait" role="status">
      <span class="spinner" aria-hidden="true"></span><p>{{ items.length.toLocaleString() }}권의 집계 결과를 읽고 있습니다...</p>
    </div>
    <p v-else-if="state === 'error'" class="notice">{{ error }}</p>
    <div v-else-if="state === 'ready'" class="ai-insight">
      <p class="ai-summary">{{ result.summary }}</p>
      <div class="insight-grid">
        <article v-for="(c, i) in result.insights" :key="i" class="insight-card">
          <h3>{{ c.title }}</h3>
          <p>{{ c.detail }}</p>
        </article>
      </div>
      <p v-if="result.suggestion" class="muted"><strong>독서 노트 주제 제안 · </strong>{{ result.suggestion }}</p>
      <p class="muted small">분석 시점 필터: {{ snapshot }} · AI 해석은 참고용이며 차트 수치를 함께 확인하세요.</p>
      <details class="table-view"><summary>AI에 보낸 집계 데이터 보기</summary><pre>{{ payloadText }}</pre></details>
    </div>
  </section>
</template>

<script setup>
// F1117 AI 시각화 분석 — 원본 10,000건 대신 집계 요약(수 KB)만 보내 크레딧을 아낀다
import { ref } from 'vue'
import { chat, GMS_MODEL, hasGmsKey } from '@/api/gms'
import { summarizeForAi } from '@/utils/aggregate'

const props = defineProps({
  items: { type: Array, required: true },
  filterDesc: { type: Object, required: true },
})

const state = ref('idle')
const error = ref('')
const result = ref(null)
const snapshot = ref('')
const payloadText = ref('')

async function analyze() {
  state.value = 'loading'
  const payload = summarizeForAi(props.items, props.filterDesc)
  payloadText.value = JSON.stringify(payload, null, 2)
  snapshot.value = Object.entries(props.filterDesc).map(([k, v]) => `${k} ${v}`).join(' · ')
  try {
    const data = await chat(
      [
        {
          role: 'system',
          content:
            '당신은 출판 시장 데이터 분석가입니다. 주어진 집계 데이터(교육용 가상 도서 데이터)만 근거로, 대시보드 차트(장르군별 비교, 분포, 지표 간 상관, 연도별 추이)에서 읽을 수 있는 특징을 한국어로 설명합니다. ' +
            '수치를 인용할 때는 데이터에 있는 값만 쓰고, 상관 계수는 인과가 아님을 지킵니다. ' +
            'JSON 으로만 답합니다: {"summary": "2문장 요약", "insights": [{"title": "짧은 제목", "detail": "핵심 근거 수치 2~3개만 인용한 2~3문장"}] (3~4개), "suggestion": "이 결과로 쓸 만한 독서 노트 주제 1문장"}',
        },
        { role: 'user', content: payloadText.value },
      ],
      { json: true },
    )
    if (!data.summary || !Array.isArray(data.insights)) throw new Error('AI 응답 형식이 올바르지 않습니다.')
    result.value = data
    state.value = 'ready'
  } catch (e) {
    error.value = e.message
    state.value = 'error'
  }
}
</script>
