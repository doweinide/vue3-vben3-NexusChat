import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../pages/home/index.vue'),
    },
    {
      path: '/knowledge',
      name: 'knowledge',
      component: () => import('../pages/knowledge/index.vue'),
    },
    {
      path: '/note',
      name: 'note',
      component: () => import('../pages/note/index.vue'),
    },
    {
      path: '/quiz',
      name: 'quiz',
      component: () => import('../pages/quiz/index.vue'),
    },
    {
      path: '/center',
      name: 'center',
      component: () => import('../pages/center/index.vue'),
    },
  ],
});

export default router;
