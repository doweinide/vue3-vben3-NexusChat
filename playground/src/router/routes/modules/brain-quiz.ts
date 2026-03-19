import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'BrainQuiz',
    path: '/brain/quiz',
    component: () => import('#/views/brain/quiz/index.vue'),
    meta: {
      icon: 'lucide:clipboard-list',
      title: '题库练习',
    },
  },
];

export default routes;
