import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    component: () => import('#/views/ai-chat/index.vue'),
    meta: {
      hideInBreadcrumb: false,
      hideInMenu: false,
      hideInTab: false,
      icon: 'lucide:bot',
      noBasicLayout: true,
      order: 10,
      title: 'AI 对话',
    },
    name: 'AiChat',
    path: '/ai-chat',
  },
];

export default routes;
