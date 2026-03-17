<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElInput, ElOption, ElSelect, ElTag } from 'element-plus';

import Pagination from '../../../components/Pagination.vue';
import VbenIcon from '../../../components/VbenIcon.vue';

const router = useRouter();

interface HistoryRecord {
  id: number;
  title: string;
  date: string;
  score: string;
  scoreColor: string; // 'text-[#10b981]' | 'text-[#f59e0b]' | 'text-[#ef4444]'
  totalQuestions: number;
  duration: string;
}

// TODO: 转移到 store
const historyList = ref<HistoryRecord[]>([
  {
    id: 1,
    title: '前端基础随机练习',
    date: '2026-03-17 10:30',
    score: '100分',
    scoreColor: 'text-[#10b981]',
    totalQuestions: 10,
    duration: '15分20秒',
  },
  {
    id: 2,
    title: 'JavaScript 专项突击',
    date: '2026-03-16 15:45',
    score: '80分',
    scoreColor: 'text-[#f59e0b]',
    totalQuestions: 20,
    duration: '28分10秒',
  },
  {
    id: 3,
    title: 'Vue3 核心原理测试',
    date: '2026-03-15 09:20',
    score: '60分',
    scoreColor: 'text-[#ef4444]',
    totalQuestions: 15,
    duration: '20分05秒',
  },
  {
    id: 4,
    title: '计算机网络基础',
    date: '2026-03-14 20:10',
    score: '95分',
    scoreColor: 'text-[#10b981]',
    totalQuestions: 25,
    duration: '35分00秒',
  },
  {
    id: 5,
    title: 'CSS 布局实战',
    date: '2026-03-13 14:00',
    score: '85分',
    scoreColor: 'text-[#10b981]',
    totalQuestions: 20,
    duration: '25分10秒',
  },
  {
    id: 6,
    title: '算法基础挑战',
    date: '2026-03-12 19:30',
    score: '45分',
    scoreColor: 'text-[#ef4444]',
    totalQuestions: 10,
    duration: '30分00秒',
  },
]);

const searchQuery = ref('');
const sortBy = ref('dateDesc');
const currentPage = ref(1);
const pageSize = ref(4);

const filteredAndSortedList = computed(() => {
  const list = historyList.value.filter((item) =>
    item.title.includes(searchQuery.value),
  );

  switch (sortBy.value) {
    case 'dateAsc': {
      list.sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
      );

      break;
    }
    case 'dateDesc': {
      list.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );

      break;
    }
    case 'scoreAsc': {
      list.sort((a, b) => Number.parseInt(a.score) - Number.parseInt(b.score));

      break;
    }
    case 'scoreDesc': {
      list.sort((a, b) => Number.parseInt(b.score) - Number.parseInt(a.score));

      break;
    }
    // No default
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
      <h1 class="text-[18px] font-bold text-[#1f2937]">做题记录</h1>
      <div class="w-12"></div>
    </header>

    <div class="shrink-0 bg-white p-4 shadow-sm">
      <div class="mb-3 flex gap-2">
        <ElInput
          v-model="searchQuery"
          placeholder="搜索练习名称"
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
          <ElOption label="高分" value="scoreDesc" />
          <ElOption label="低分" value="scoreAsc" />
        </ElSelect>
      </div>
    </div>

    <main class="flex-1 overflow-y-auto p-4">
      <div class="space-y-3">
        <div
          v-for="item in paginatedList"
          :key="item.id"
          class="flex items-center justify-between rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm transition-all active:scale-95"
        >
          <div class="flex-1 pr-4">
            <h4 class="mb-1 text-[15px] font-bold text-[#374151]">
              {{ item.title }}
            </h4>
            <div class="flex items-center gap-3 text-[12px] text-[#9ca3af]">
              <span class="flex items-center gap-1">
                <VbenIcon icon="mdi:clock-outline" class="text-[14px]" />
                {{ item.date }}
              </span>
              <span class="flex items-center gap-1">
                <VbenIcon icon="mdi:timer-sand" class="text-[14px]" />

                {{ item.duration }}
              </span>
            </div>
          </div>
          <div class="flex flex-col items-end justify-center">
            <div class="text-[20px] font-bold" :class="item.scoreColor">
              {{ item.score }}
            </div>
            <ElTag type="info" size="small" round effect="plain" class="mt-1">
              共 {{ item.totalQuestions }} 题
            </ElTag>
          </div>
        </div>

        <div
          v-if="paginatedList.length === 0"
          class="flex flex-col items-center justify-center py-20 text-[#9ca3af]"
        >
          <VbenIcon icon="mdi:history" class="mb-2 text-[48px]" />
          <span class="text-[14px]">暂无历史记录</span>
        </div>

        <Pagination
          v-if="filteredAndSortedList.length > 0"
          v-model:current-page="currentPage"
          :total="filteredAndSortedList.length"
          :page-size="pageSize"
          @change="handlePageChange"
        />
      </div>
    </main>
  </div>
</template>
