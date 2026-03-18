import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('../layout/index.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('../pages/home/index.vue'),
        },
        {
          path: 'knowledge',
          name: 'knowledge',
          component: () => import('../pages/knowledge/index.vue'),
        },
        {
          path: 'knowledge/review',
          name: 'knowledge-review',
          component: () => import('../pages/knowledge/review.vue'),
        },
        {
          path: 'knowledge/edit',
          name: 'knowledge-edit',
          component: () => import('../pages/knowledge/edit.vue'),
        },
        {
          path: 'note',
          name: 'note',
          component: () => import('../pages/note/index.vue'),
        },
        {
          path: 'note/edit',
          name: 'note-edit',
          component: () => import('../pages/note/edit.vue'),
        },
        {
          path: 'quiz',
          name: 'quiz',
          component: () => import('../pages/quiz/index.vue'),
        },
        {
          path: 'center',
          component: () => import('../pages/center/index.vue'),
          children: [
            {
              path: '',
              name: 'center',
              component: () => import('../pages/center/profile.vue'),
            },
            {
              path: 'wrong-book',
              name: 'wrong-book',
              component: () => import('../pages/center/wrong-book/index.vue'),
            },
            {
              path: 'favorites',
              name: 'favorites',
              component: () => import('../pages/center/favorites/index.vue'),
            },
            {
              path: 'statistics',
              name: 'statistics',
              component: () => import('../pages/center/statistics/index.vue'),
            },
            {
              path: 'history',
              name: 'history',
              component: () => import('../pages/center/history/index.vue'),
            },
          ],
        },
      ],
    },
  ],
});

export default router;
