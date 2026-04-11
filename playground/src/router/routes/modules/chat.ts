import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    component: () => import('#/views/nexus-chat/index.vue'),
    meta: {
      hideInBreadcrumb: true,
      hideInMenu: false,
      hideInTab: false,
      title: '会话交流',
      icon: 'ion:chatbubble-outline',
      noBasicLayout: true,
    },
    name: 'NexusChatPrototype',
    path: '/nexus-chat',
  },
];

export default routes;
