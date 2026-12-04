<template>
  <section class="panel empty not-found">
    <p class="not-found-code">404</p>
    <h1>페이지를 찾을 수 없습니다</h1>
    <p class="muted">주소가 바뀌었거나 없는 페이지입니다.</p>
    <div class="hero-actions">
      <RouterLink class="btn primary" :to="{ name: 'Landing' }">메인으로</RouterLink>
      <RouterLink class="btn" :to="{ name: 'ItemsList' }">도서 탐색</RouterLink>
    </div>
  </section>
</template>

<script setup>
// 정의되지 않은 주소로 들어왔을 때 보여 주는 화면
import { RouterLink } from 'vue-router'
</script>
