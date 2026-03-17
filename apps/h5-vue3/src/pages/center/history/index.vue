<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElTag } from 'element-plus';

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
]);

function handleBack(): void {
  router.back();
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
      <h1 class="text-[18px] font-bold text-[#1f2937]">做题记录</h1>
      <div class="w-12"></div>
    </header>

    <main class="flex-1 space-y-3 overflow-y-auto p-4">
      <div
        v-for="item in historyList"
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
        v-if="historyList.length === 0"
        class="flex flex-col items-center justify-center py-20 text-[#9ca3af]"
      >
        <VbenIcon icon="mdi:history" class="mb-2 text-[48px]" />
        <span class="text-[14px]">暂无历史记录</span>
      </div>
    </main>
  </div>
</template>
