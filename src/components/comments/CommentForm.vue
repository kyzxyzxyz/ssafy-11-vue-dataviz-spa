<template>
  <form class="comment-form" @submit.prevent="submit">
    <input v-model.trim="author" maxlength="20" placeholder="닉네임" aria-label="닉네임" class="comment-author" />
    <input v-model.trim="content" maxlength="300" placeholder="댓글을 남겨 주세요" aria-label="댓글 내용" class="comment-input" />
    <button class="btn primary sm" :disabled="!content">등록</button>
  </form>
</template>

<script setup>
// 댓글 작성 폼. 저장은 App 이 하므로 작성한 댓글을 이벤트로 넘긴다.
import { ref } from 'vue'

const emit = defineEmits(['add'])
const author = ref('')
const content = ref('')

function submit() {
  if (!content.value) return
  emit('add', { author: author.value, content: content.value })
  content.value = ''
}
</script>
