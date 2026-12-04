<template>
  <section class="section">
    <div class="section-head">
      <h2>한국어로 읽을 수 있는 「{{ item.genre }}」 명작</h2>
      <span class="muted small">외부 API · Open Library</span>
    </div>
    <p v-if="state === 'loading'" class="muted">도서를 검색하는 중...</p>
    <p v-else-if="state === 'error'" class="notice">도서 검색에 실패했습니다. ({{ error }})</p>
    <p v-else-if="!books.length" class="empty">검색 결과가 없습니다.</p>
    <ul v-else class="real-books">
      <li v-for="b in books" :key="b.id">
        <a :href="b.link" target="_blank" rel="noopener noreferrer">
          <img v-if="b.thumb" :src="b.thumb" :alt="`${b.title} 표지`" loading="lazy" referrerpolicy="no-referrer" />
          <span v-else class="no-thumb" aria-hidden="true">📖</span>
          <span class="rb-title">{{ b.title }}</span>
          <span class="muted small">{{ b.authors }}{{ b.year ? ` · ${b.year}` : '' }}</span>
        </a>
      </li>
    </ul>
    <p class="muted small">데이터셋의 도서는 가상이므로, 같은 주제의 실제 도서(한국어판 존재) 정보를 불러와 독서 노트 작성에 참고할 수 있게 했습니다.</p>
  </section>
</template>

<script setup>
// F1119 외부 API 연동 — Open Library Search API 로 같은 주제의 실제 도서(한국어판이 있는 책)와 표지를 가져온다.
// API Key 가 필요 없고 브라우저 요청(CORS)을 허용한다. 데이터셋의 한글 장르를 영문 주제어(subject)로 바꿔 검색한다.
import { ref, watch } from 'vue'
import axios from 'axios'

const props = defineProps({ item: { type: Object, required: true } })

const SUBJECTS = {
  소설: 'fiction', 'SF 소설': 'science fiction', 판타지소설: 'fantasy', 미스터리: 'mystery', '역사 소설': 'historical fiction',
  고전: 'classic literature', 공포: 'horror', 스릴러: 'thriller', 로맨스: 'romance', 디스토피아: 'dystopias', 성장: 'bildungsroman',
  에세이: 'essays', 시: 'poetry', 여행: 'travel', 자서전: 'autobiography',
  인문학: 'humanities', 역사: 'history', 철학: 'philosophy', 사회: 'sociology', 사회과학: 'social sciences', 사회학: 'sociology',
  정치: 'politics', 언론: 'journalism', 심리학: 'psychology', 종교: 'religion', 인류학: 'anthropology', 문명: 'civilization',
  과학: 'popular science', 물리학: 'physics', 천문학: 'astronomy', 생물학: 'biology', 수학: 'mathematics', 통계학: 'statistics',
  환경: 'environment', 진화론: 'evolution', IT: 'computers', 자기계발: 'self-help', 경제: 'economics', 재테크: 'personal finance',
  예술: 'art', 요리: 'cooking', 아동: "children's fiction",
}
const GROUP_FALLBACK = {
  소설: 'fiction', '에세이·시': 'essays', '인문·사회': 'history', '과학·환경': 'popular science',
  'IT·기술': 'computers', '경제·자기계발': 'self-help', '예술·생활': 'art',
}

const state = ref('loading')
const error = ref('')
const books = ref([])
const cache = new Map() // 같은 주제를 다시 요청하지 않는다

async function search(item) {
  const subject = SUBJECTS[item.genre] ?? GROUP_FALLBACK[item.genreGroup] ?? 'fiction'
  state.value = 'loading'
  try {
    if (!cache.has(subject)) {
      const { data } = await axios.get('https://openlibrary.org/search.json', {
        params: { q: `subject:"${subject}" language:kor`, limit: 6, fields: 'key,title,author_name,first_publish_year,cover_i' },
        timeout: 10000,
      })
      cache.set(
        subject,
        (data.docs ?? []).map((d) => ({
          id: d.key,
          title: d.title,
          authors: (d.author_name ?? ['저자 미상']).slice(0, 2).join(', '),
          year: d.first_publish_year,
          thumb: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
          link: `https://openlibrary.org${d.key}`,
        })),
      )
    }
    books.value = cache.get(subject)
    state.value = 'ready'
  } catch (e) {
    error.value = e.message
    state.value = 'error'
  }
}

watch(() => props.item, search, { immediate: true })
</script>
