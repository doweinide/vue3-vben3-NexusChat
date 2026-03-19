import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'BrainCenter',
    path: '/brain/center',
    component: () => import('#/views/brain/center/index.vue'),
    meta: {
      icon: 'lucide:user',
      title: '个人中心',
    },
  },
];

export default routes;
