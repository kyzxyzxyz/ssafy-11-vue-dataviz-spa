<template>
  <div class="chart-actions">
    <button class="btn ghost sm" type="button" @click="download('png')" title="PNG 파일로 저장">PNG</button>
    <button class="btn ghost sm" type="button" @click="download('jpeg')" title="JPEG 파일로 저장">JPG</button>
    <button v-if="clippable" class="btn ghost sm" type="button" @click="clip" :disabled="clipped">
      {{ clipped ? '담김 ✓' : '노트에 첨부' }}
    </button>
  </div>
</template>

<script setup>
// F1116 차트 이미지 저장·첨부 버튼. getImage(type) 은 차트 컴포넌트가 넘겨 주는 함수
import { ref } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  getImage: { type: Function, required: true }, // (mime) => dataURL
  clippable: { type: Boolean, default: true },
})
const emit = defineEmits(['clip'])
const clipped = ref(false)

function download(kind) {
  const url = props.getImage(kind === 'png' ? 'image/png' : 'image/jpeg')
  if (!url) return
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.title.replace(/[\\/:*?"<>|\s]+/g, '_')}.${kind === 'png' ? 'png' : 'jpg'}`
  a.click()
}

function clip() {
  // 저장 공간을 아끼려고 첨부용은 JPEG 로 담는다
  const dataUrl = props.getImage('image/jpeg')
  if (!dataUrl) return
  emit('clip', { title: props.title, dataUrl })
  clipped.value = true
  setTimeout(() => (clipped.value = false), 2000)
}
</script>
