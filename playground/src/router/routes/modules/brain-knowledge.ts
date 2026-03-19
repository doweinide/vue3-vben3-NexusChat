import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'BrainKnowledge',
    path: '/brain/knowledge',
    component: () => import('#/views/brain/knowledge/index.vue'),
    meta: {
      icon: 'lucide:book-open',
      title: '知识体系',
    },
  },
];

export default routes;
