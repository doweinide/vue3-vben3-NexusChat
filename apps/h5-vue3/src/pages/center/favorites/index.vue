<!-- eslint-disable no-console -->
<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElButton, ElMessage, ElTag } from 'element-plus';

import VbenIcon from '../../../components/VbenIcon.vue';

const router = useRouter();

interface FavoriteItem {
  id: number;
  subject: string;
  title: string;
  desc: string;
  date: string;
}

// TODO: 转移到 store
const favoriteItems = ref<FavoriteItem[]>([
  {
    id: 1,
    subject: 'JavaScript',
    title: 'Vue3 响应式原理解析',
    desc: 'Vue3 使用 Proxy 来实现响应式，解决了 Vue2 中 Object.defineProperty 的一些局限性，例如无法监听数组下标变化等。',
    date: '2026-03-10',
  },
  {
    id: 2,
    subject: 'CSS',
    title: 'Flexbox 布局完全指南',
    desc: 'Flexbox 是一种一维布局模型，可以轻松实现各种复杂的页面布局，包括垂直居中、等分布局等。',
    date: '2026-03-08',
  },
  {
    id: 3,
    subject: 'Browser',
    title: '浏览器渲染原理',
    desc: '从输入 URL 到页面展示，经历了 DNS 解析、TCP 连接、HTTP 请求、解析 HTML/CSS、构建 DOM/Render 树、布局、绘制等过程。',
    date: '2026-03-05',
  },
]);

function handleBack(): void {
  router.back();
}

function handleRemove(id: number): void {
  // TODO: 调用移除收藏 API
  favoriteItems.value = favoriteItems.value.filter((item) => item.id !== id);
  ElMessage.success('已取消收藏');
}

function handleView(id: number): void {
  console.log('View favorite:', id);
  // TODO: 跳转详情
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm"
    >
      <div
        class="flex h-12 w-12 items-center justify-start"
        @click="handleBack"
      >
        <VbenIcon
          icon="mdi:arrow-left"
          class="cursor-pointer text-[24px] text-[#4b5563]"
        />
      </div>
      <h1 class="text-[18px] font-bold text-[#1f2937]">收藏夹</h1>
      <div class="w-12"></div>
    </header>

    <main class="flex-1 space-y-3 overflow-y-auto p-4">
      <div
        v-for="item in favoriteItems"
        :key="item.id"
        class="rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm transition-all active:scale-95"
        @click="handleView(item.id)"
      >
        <div class="mb-2 flex items-center justify-between">
          <ElTag type="warning" size="small" effect="light" round>
            {{ item.subject }}
          </ElTag>
          <VbenIcon
            icon="mdi:star"
            class="text-[18px] text-[#f59e0b]"
            @click.stop="handleRemove(item.id)"
          />
        </div>
        <h4 class="mb-1 text-[15px] font-bold text-[#374151]">
          {{ item.title }}
        </h4>
        <p class="mb-3 line-clamp-2 text-[13px] leading-relaxed text-[#6b7280]">
          {{ item.desc }}
        </p>
        <div
          class="flex items-center justify-between border-t border-gray-50 pt-2"
        >
          <span class="text-[12px] text-[#9ca3af]">{{ item.date }}</span>
          <ElButton link type="primary" size="small">查看详情</ElButton>
        </div>
      </div>

      <div
        v-if="favoriteItems.length === 0"
        class="flex flex-col items-center justify-center py-20 text-[#9ca3af]"
      >
        <VbenIcon icon="mdi:star-outline" class="mb-2 text-[48px]" />
        <span class="text-[14px]">暂无收藏内容</span>
      </div>
    </main>
  </div>
</template>
