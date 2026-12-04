<template>
  <span class="badge" :style="{ '--dot': colorOf(group) }"><i class="dot" aria-hidden="true"></i>{{ group }}</span>
</template>

<script setup>
// 장르군 표시. 색 점 + 이름을 함께 보여 줘서 색만으로 구분하지 않게 한다
import { colorOf } from '@/utils/format'

defineProps({ group: { type: String, required: true } })
</script>
