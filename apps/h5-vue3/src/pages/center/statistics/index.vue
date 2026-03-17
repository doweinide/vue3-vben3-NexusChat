<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElProgress } from 'element-plus';

import VbenIcon from '../../../components/VbenIcon.vue';

const router = useRouter();

// TODO: 转移到 store
const overviewStats = ref({
  totalQuestions: 128,
  correctRate: '85%',
  studyDays: 12,
  todayQuestions: 15,
});

// TODO: 转移到 store
const subjectProgress = ref([
  { subject: '前端基础', percentage: 90, color: '#10b981' },
  { subject: 'JavaScript', percentage: 75, color: '#3b82f6' },
  { subject: 'Vue.js', percentage: 60, color: '#f59e0b' },
  { subject: '计算机网络', percentage: 45, color: '#ef4444' },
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
      <h1 class="text-[18px] font-bold text-[#1f2937]">数据统计</h1>
      <div class="w-12"></div>
    </header>

    <main class="flex-1 space-y-4 overflow-y-auto p-4">
      <div class="grid grid-cols-2 gap-4">
        <div
          class="flex flex-col items-center justify-center rounded-[20px] bg-white p-5 shadow-sm"
        >
          <div class="text-[32px] font-bold text-[#3b82f6]">
            {{ overviewStats.totalQuestions }}
          </div>
          <div class="mt-1 text-[13px] text-[#6b7280]">总做题数</div>
        </div>
        <div
          class="flex flex-col items-center justify-center rounded-[20px] bg-white p-5 shadow-sm"
        >
          <div class="text-[32px] font-bold text-[#10b981]">
            {{ overviewStats.correctRate }}
          </div>
          <div class="mt-1 text-[13px] text-[#6b7280]">平均正确率</div>
        </div>
        <div
          class="flex flex-col items-center justify-center rounded-[20px] bg-white p-5 shadow-sm"
        >
          <div class="text-[32px] font-bold text-[#f59e0b]">
            {{ overviewStats.studyDays }}
          </div>
          <div class="mt-1 text-[13px] text-[#6b7280]">坚持天数</div>
        </div>
        <div
          class="flex flex-col items-center justify-center rounded-[20px] bg-white p-5 shadow-sm"
        >
          <div class="text-[32px] font-bold text-[#8b5cf6]">
            {{ overviewStats.todayQuestions }}
          </div>
          <div class="mt-1 text-[13px] text-[#6b7280]">今日刷题</div>
        </div>
      </div>

      <div class="rounded-[20px] bg-white p-5 shadow-sm">
        <h4 class="mb-5 text-[16px] font-bold text-[#1f2937]">知识点掌握度</h4>
        <div class="space-y-4">
          <div v-for="item in subjectProgress" :key="item.subject">
            <div class="mb-2 flex justify-between text-[13px]">
              <span class="font-medium text-[#374151]">{{ item.subject }}</span>
              <span class="font-bold" :style="{ color: item.color }"
                >{{ item.percentage }}%</span
              >
            </div>
            <ElProgress
              :percentage="item.percentage"
              :show-text="false"
              :color="item.color"
              :stroke-width="8"
              class="!w-full"
            />
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
