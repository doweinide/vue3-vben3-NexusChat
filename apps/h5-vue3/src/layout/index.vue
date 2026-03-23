<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import BottomTabBar from '../components/BottomTabBar.vue';

const route = useRoute();

// 需要显示底部导航栏的路由 name 列表
const tabRoutes = new Set(['center', 'home', 'knowledge', 'note']);

const showTabBar = computed(() => tabRoutes.has(route.name as string));

const activeTab = computed(() => {
  if (route.name === 'center') return 'center';
  if (route.name === 'knowledge') return 'knowledge';
  if (route.name === 'note') return 'note';
  return 'home'; // 默认 home
});
</script>

<template>
  <div class="relative flex h-full flex-col overflow-hidden">
    <router-view />
    <BottomTabBar v-if="showTabBar" :active="activeTab" class="z-[100]" />
  </div>
</template>
