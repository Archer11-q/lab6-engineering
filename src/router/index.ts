import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import UserProfile from '../views/UserProfile.vue'
import FansList from '../views/FansList.vue'

// 任务四 鉴权三层之一：守卫管"进不进得来"
const router = createRouter({
  history:
    import.meta.env.VITE_STATIC_DEMO === 'true'
      ? createWebHashHistory(import.meta.env.BASE_URL)
      : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/user/42' },
    { path: '/user/:id(\\d+)', component: UserProfile, meta: { requiresAuth: true } },
    { path: '/user/:id(\\d+)/fans', component: FansList, meta: { requiresAuth: true } },
    { path: '/safety', component: () => import('../views/Safety.vue') },
    { path: '/login', component: () => import('../views/Login.vue') },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    // 带上 redirect，登录完能回到本来要去的那一页
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

export default router
