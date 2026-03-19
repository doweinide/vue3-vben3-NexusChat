import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'BrainHome',
    path: '/brain/home',
    component: () => import('#/views/brain/home/index.vue'),
    meta: {
      affixTab: true,
      icon: 'lucide:home',
      title: '首页概览',
    },
  },
];

export default routes;
