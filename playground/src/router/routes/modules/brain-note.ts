import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'BrainNote',
    path: '/brain/note',
    component: () => import('#/views/brain/note/index.vue'),
    meta: {
      icon: 'lucide:book',
      title: '智能笔记',
    },
  },
];

export default routes;
