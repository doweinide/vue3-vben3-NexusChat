<!-- eslint-disable no-console -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  ElButton,
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
  ElTag,
} from 'element-plus';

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
  {
    id: 4,
    subject: 'Vue3',
    title: 'Composition API 最佳实践',
    desc: '在 Vue3 中如何优雅地使用 Composition API 进行逻辑复用。',
    date: '2026-03-04',
  },
  {
    id: 5,
    subject: '工程化',
    title: 'Vite 配置指南',
    desc: 'Vite 常用配置项解析及性能优化建议。',
    date: '2026-03-01',
  },
]);

const searchQuery = ref('');
const sortBy = ref('dateDesc');
const currentPage = ref(1);
const pageSize = ref(4);

const filteredAndSortedList = computed(() => {
  const list = favoriteItems.value.filter(
    (item) =>
      item.title.includes(searchQuery.value) ||
      item.desc.includes(searchQuery.value),
  );

  if (sortBy.value === 'dateDesc') {
    list.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  } else if (sortBy.value === 'dateAsc') {
    list.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }
  return list;
});

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredAndSortedList.value.slice(start, end);
});

function handlePageChange(page: number): void {
  currentPage.value = page;
}

function handleSearch(): void {
  currentPage.value = 1;
}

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
      class="flex h-12 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm"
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

    <div class="shrink-0 bg-white p-4 shadow-sm">
      <div class="mb-3 flex gap-2">
        <ElInput
          v-model="searchQuery"
          placeholder="搜索标题或内容"
          class="flex-1"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <VbenIcon icon="mdi:magnify" class="text-[#9ca3af]" />
          </template>
        </ElInput>
        <ElSelect v-model="sortBy" class="w-[100px]" @change="handleSearch">
          <ElOption label="最新" value="dateDesc" />
          <ElOption label="最旧" value="dateAsc" />
        </ElSelect>
      </div>
    </div>

    <main class="flex-1 overflow-y-auto p-4">
      <div class="space-y-3">
        <div
          v-for="item in paginatedList"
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
          <p
            class="mb-3 line-clamp-2 text-[13px] leading-relaxed text-[#6b7280]"
          >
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
          v-if="paginatedList.length === 0"
          class="flex flex-col items-center justify-center py-20 text-[#9ca3af]"
        >
          <VbenIcon icon="mdi:star-outline" class="mb-2 text-[48px]" />
          <span class="text-[14px]">暂无收藏内容</span>
        </div>
      </div>

      <Pagination
        v-if="filteredAndSortedList.length > 0"
        v-model:current-page="currentPage"
        :total="filteredAndSortedList.length"
        :page-size="pageSize"
        @change="handlePageChange"
      />
    </main>
  </div>
</template>
