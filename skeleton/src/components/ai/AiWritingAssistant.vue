<template>
  <div class="ai-box">
    <div class="ai-head">
      <div>
        <strong>✦ AI 글쓰기 도우미</strong>
        <span class="muted small"> 맞춤법·흐름을 다듬고, 데이터 근거를 보완해 드려요 ({{ GMS_MODEL }})</span>
      </div>
      <div class="ai-tools">
        <select v-model="tone" aria-label="문체" :disabled="state === 'loading'">
          <option value="담백한">담백하게</option>
          <option value="친근한">친근하게</option>
          <option value="분석적인">분석적으로</option>
        </select>
        <button type="button" class="btn sm" :disabled="state === 'loading' || content.trim().length < 10" @click="request">
          {{ state === 'result' ? '다시 다듬기' : '글 다듬기' }}
        </button>
      </div>
    </div>

    <p v-if="!hasGmsKey" class="notice small">.env 에 GMS_KEY 가 없어 AI 기능을 쓸 수 없습니다. (.env.example 참고)</p>

    <!-- 대기 화면 -->
    <div v-if="state === 'loading'" class="ai-wait" role="status">
      <span class="spinner" aria-hidden="true"></span>
      <div>
        <p><strong>AI가 글을 읽고 있습니다...</strong></p>
        <p class="muted small">{{ waitMessages[waitIdx] }}</p>
      </div>
    </div>

    <p v-else-if="state === 'error'" class="notice">{{ error }}</p>

    <!-- 결과: 피드백 + 전후 비교(diff) -->
    <div v-else-if="state === 'result'" class="ai-result">
      <ul class="feedback">
        <li v-for="(f, i) in result.feedback" :key="i">{{ f }}</li>
      </ul>
      <div class="diff-head">
        <div class="segmented" role="tablist" aria-label="비교 방식">
          <button type="button" :class="{ on: view === 'inline' }" @click="view = 'inline'">변경 표시</button>
          <button type="button" :class="{ on: view === 'side' }" @click="view = 'side'">나란히 보기</button>
        </div>
        <span class="muted small"><span class="legend-add">추가 {{ stat.added }}</span> · <span class="legend-del">삭제 {{ stat.removed }}</span> 단어</span>
      </div>
      <div v-if="view === 'inline'" class="diff-view" aria-label="수정 전후 비교">
        <template v-for="(part, i) in parts" :key="i">
          <ins v-if="part.added">{{ part.value }}</ins>
          <del v-else-if="part.removed">{{ part.value }}</del>
          <span v-else>{{ part.value }}</span>
        </template>
      </div>
      <div v-else class="diff-side">
        <div><h4>수정 전</h4><div class="diff-view"><template v-for="(part, i) in parts" :key="i"><del v-if="part.removed">{{ part.value }}</del><span v-else-if="!part.added">{{ part.value }}</span></template></div></div>
        <div><h4>수정 후</h4><div class="diff-view"><template v-for="(part, i) in parts" :key="i"><ins v-if="part.added">{{ part.value }}</ins><span v-else-if="!part.removed">{{ part.value }}</span></template></div></div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn ghost sm" @click="state = 'idle'">원문 유지</button>
        <button type="button" class="btn primary sm" @click="apply">수정본 적용</button>
      </div>
    </div>
  </div>
</template>

<script setup>
// F1118 AI 글쓰기 지원 — GMS(OpenAI 호환)로 글을 다듬고, diff 패키지로 전후 차이를 보여 준다
import { computed, onBeforeUnmount, ref } from 'vue'
import { diffWords } from 'diff'
import { chat, GMS_MODEL, hasGmsKey } from '@/api/gms'

const props = defineProps({
  title: { type: String, default: '' },
  content: { type: String, required: true },
  item: { type: Object, required: true },
  facts: { type: Object, default: null }, // 순위·장르군 평균 (본문 수치 검증용)
})
const emit = defineEmits(['apply'])

const state = ref('idle') // idle | loading | result | error
const error = ref('')
const tone = ref('담백한')
const view = ref('inline')
const result = ref({ revised: '', feedback: [] })
const original = ref('')

const waitMessages = ['문장 흐름을 살피는 중', '맞춤법과 띄어쓰기를 확인하는 중', '도서 데이터와 내용을 맞춰 보는 중', '수정 제안을 정리하는 중']
const waitIdx = ref(0)
let waitTimer

async function request() {
  state.value = 'loading'
  original.value = props.content
  waitIdx.value = 0
  waitTimer = setInterval(() => (waitIdx.value = (waitIdx.value + 1) % waitMessages.length), 1800)
  const i = props.item
  try {
    const data = await chat(
      [
        {
          role: 'system',
          content:
            '당신은 한국어 독서 노트 편집자입니다. 글쓴이의 의견과 사실관계는 바꾸지 말고, 맞춤법·띄어쓰기·문장 흐름을 다듬습니다. ' +
            '도서 정보와 비교자료(전체 순위, 장르군 평균)로 본문의 수치·비교 표현을 검증합니다. 자료로 확인되는 내용은 그대로 살리고, 자료와 어긋나는 수치만 바로잡으며, 자료에 없는 사실은 지어내지 않습니다. ' +
            '반드시 JSON 으로만 답합니다: {"revised": "다듬은 본문 전체", "feedback": ["무엇을 왜 고쳤는지 짧은 문장", ...최대 4개]}',
        },
        {
          role: 'user',
          content: JSON.stringify({
            문체: tone.value,
            비교자료: props.facts,
            도서: { 제목: i.title, 저자: i.author, 장르: i.genres.join(', '), 출간연도: i.year, 평점: i.rating, 판매부수: i.sales, 리뷰수: i.reviews, 정가: i.price },
            글제목: props.title,
            본문: props.content,
          }),
        },
      ],
      { json: true },
    )
    if (typeof data.revised !== 'string' || !data.revised.trim()) throw new Error('AI 응답 형식이 올바르지 않습니다.')
    result.value = { revised: data.revised.trim(), feedback: Array.isArray(data.feedback) ? data.feedback.slice(0, 4) : [] }
    view.value = 'inline'
    state.value = 'result'
  } catch (e) {
    error.value = e.message
    state.value = 'error'
  } finally {
    clearInterval(waitTimer)
  }
}

const parts = computed(() => (state.value === 'result' ? diffWords(original.value, result.value.revised) : []))
const stat = computed(() => ({
  added: parts.value.filter((p) => p.added).reduce((n, p) => n + p.value.trim().split(/\s+/).filter(Boolean).length, 0),
  removed: parts.value.filter((p) => p.removed).reduce((n, p) => n + p.value.trim().split(/\s+/).filter(Boolean).length, 0),
}))

function apply() {
  emit('apply', result.value.revised)
  state.value = 'idle'
}

onBeforeUnmount(() => clearInterval(waitTimer))
</script>
