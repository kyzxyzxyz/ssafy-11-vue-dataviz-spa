import { createRouter, createWebHistory } from 'vue-router'
import LandingView from '@/views/LandingView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'Landing', component: LandingView },
    { path: '/items', name: 'ItemsList', component: () => import('@/views/items/ItemsListView.vue') },
    { path: '/items/:itemId', name: 'ItemDetail', component: () => import('@/views/items/ItemDetailView.vue') },
    { path: '/posts', name: 'PostsList', component: () => import('@/views/posts/PostsListView.vue') },
    { path: '/posts/:postId', name: 'PostDetail', component: () => import('@/views/posts/PostDetailView.vue') },
    { path: '/posts/:itemId/write', name: 'PostWrite', component: () => import('@/views/posts/PostWriteView.vue') },
    { path: '/insights', name: 'Insights', component: () => import('@/views/InsightsView.vue') },
    // 위 주소에 해당하지 않으면 404 화면
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/NotFoundView.vue') },
  ],
  // 다른 화면으로 이동하면 맨 위에서 시작하고, 뒤로 가기는 이전 위치로 돌아간다.
  // 같은 화면에서 주소의 query 만 바뀌면(목록 필터) 스크롤을 유지한다
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

export default router
