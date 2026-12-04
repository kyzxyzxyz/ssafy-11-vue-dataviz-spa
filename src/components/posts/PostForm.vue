<template>
  <form class="post-form panel" @submit.prevent="submit" novalidate>
    <div class="form-row">
      <label for="pf-author">작성자</label>
      <input id="pf-author" v-model.trim="form.author" maxlength="20" placeholder="닉네임 (비우면 '익명 독자')" />
    </div>
    <div class="form-row">
      <label for="pf-title">제목 <span class="req">*</span></label>
      <input id="pf-title" v-model.trim="form.title" maxlength="60" placeholder="예) 판매량 1위 소설, 평점은 왜 평범할까?" :aria-invalid="!!errors.title" />
      <p v-if="errors.title" class="field-error">{{ errors.title }}</p>
    </div>
    <div class="form-row">
      <div class="label-line">
        <label for="pf-content">내용 <span class="req">*</span></label>
        <span class="muted small">{{ form.content.length }} / 3000자</span>
      </div>
      <textarea id="pf-content" v-model="form.content" rows="12" maxlength="3000" placeholder="책을 읽은 감상이나 데이터에서 발견한 점을 적어 보세요." :aria-invalid="!!errors.content"></textarea>
      <p v-if="errors.content" class="field-error">{{ errors.content }}</p>
    </div>

    <!-- F1118 AI 글쓰기 지원 -->
    <AiWritingAssistant :title="form.title" :content="form.content" :item="item" :facts="facts" @apply="(text) => (form.content = text)" />

    <!-- F1116 차트 첨부 -->
    <fieldset class="form-row attach">
      <legend>차트 첨부 <span class="muted small">(최대 {{ MAX_ATTACH }}개)</span></legend>
      <p v-if="!clips.length && !form.attachments.length" class="muted small">
        인사이트 대시보드나 도서 상세의 차트에서 <strong>‘노트에 첨부’</strong>를 누르면 여기에서 고를 수 있습니다.
      </p>
      <div class="clip-grid">
        <label v-for="c in choices" :key="c.key" class="clip" :class="{ on: isSelected(c) }">
          <input type="checkbox" :checked="isSelected(c)" :disabled="!isSelected(c) && form.attachments.length >= MAX_ATTACH" @change="toggle(c)" />
          <img :src="c.dataUrl" :alt="c.title" />
          <span>{{ c.title }}</span>
        </label>
      </div>
    </fieldset>

    <div class="form-actions">
      <button type="button" class="btn ghost" @click="emit('cancel')">취소</button>
      <button type="submit" class="btn primary">{{ submitLabel }}</button>
    </div>
  </form>
</template>

<script setup>
// 게시글 입력 폼. 입력값은 부모(PostWriteView)로, 저장은 App 이 한다.
import { computed, reactive } from 'vue'
import AiWritingAssistant from '@/components/ai/AiWritingAssistant.vue'

const props = defineProps({
  item: { type: Object, required: true },
  clips: { type: Array, default: () => [] }, // 담아 둔 차트 이미지
  initial: { type: Object, default: null }, // 수정할 때의 기존 값
  facts: { type: Object, default: null }, // AI 가 수치를 검증할 근거 자료
  submitLabel: { type: String, default: '등록하기' },
})
const emit = defineEmits(['submit', 'cancel'])
const MAX_ATTACH = 3

const form = reactive({
  author: props.initial?.author ?? '',
  title: props.initial?.title ?? '',
  content: props.initial?.content ?? '',
  attachments: [...(props.initial?.attachments ?? [])],
})
const errors = reactive({ title: '', content: '' })

// 이미 첨부된 이미지 + 새로 담아 둔 차트를 함께 보여 준다 (dataUrl 로 같은 이미지 판별)
const choices = computed(() => {
  const list = form.attachments.map((a) => ({ ...a, key: a.dataUrl.slice(-40) }))
  props.clips.forEach((c) => {
    if (!list.some((a) => a.dataUrl === c.dataUrl)) list.push({ title: c.title, dataUrl: c.dataUrl, key: c.id })
  })
  return list
})
const isSelected = (c) => form.attachments.some((a) => a.dataUrl === c.dataUrl)
function toggle(c) {
  if (isSelected(c)) form.attachments = form.attachments.filter((a) => a.dataUrl !== c.dataUrl)
  else if (form.attachments.length < MAX_ATTACH) form.attachments.push({ title: c.title, dataUrl: c.dataUrl })
}

function validate() {
  errors.title = form.title.length < 2 ? '제목을 2자 이상 입력해 주세요.' : ''
  errors.content = form.content.trim().length < 10 ? '내용을 10자 이상 입력해 주세요.' : ''
  return !errors.title && !errors.content
}

function submit() {
  if (!validate()) return
  emit('submit', {
    author: form.author || '익명 독자',
    title: form.title,
    content: form.content.trim(),
    attachments: form.attachments,
  })
}
</script>
