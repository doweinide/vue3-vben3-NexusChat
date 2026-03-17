<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';

import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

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
const weakPoints = ref([
  { id: 1, name: '闭包与作用域', errorRate: '65%' },
  { id: 2, name: 'Vue3 响应式', errorRate: '50%' },
  { id: 3, name: 'Flexbox 布局', errorRate: '45%' },
]);

const radarChartRef = ref<EchartsUIType>();
const { renderEcharts: renderRadar } = useEcharts(radarChartRef);

const lineChartRef = ref<EchartsUIType>();
const { renderEcharts: renderLine } = useEcharts(lineChartRef);

onMounted(() => {
  // 知识点掌握度（雷达图）
  renderRadar({
    radar: {
      indicator: [
        { name: '前端基础', max: 100 },
        { name: 'JavaScript', max: 100 },
        { name: 'Vue.js', max: 100 },
        { name: 'CSS3', max: 100 },
        { name: '计算机网络', max: 100 },
        { name: '工程化', max: 100 },
      ],
      radius: '55%',
      center: ['50%', '55%'],
      splitArea: {
        areaStyle: {
          color: [
            'rgba(24, 144, 255, 0.1)',
            'rgba(24, 144, 255, 0.05)',
            'rgba(24, 144, 255, 0.02)',
            'transparent',
          ],
        },
      },
      axisName: {
        color: '#6b7280',
        fontSize: 10,
      },
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [90, 75, 60, 85, 45, 70],
            name: '掌握度',
            itemStyle: { color: '#1890ff' },
            areaStyle: { color: 'rgba(24, 144, 255, 0.3)' },
          },
        ],
      },
    ],
    tooltip: {
      trigger: 'item',
    },
  });

  // 近期做题趋势（折线图）
  renderLine({
    grid: {
      top: '10%',
      left: '0%',
      right: '4%',
      bottom: '0%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisLabel: { color: '#9ca3af', fontSize: 10 },
      axisLine: { lineStyle: { color: '#f3f4f6' } },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed', color: '#f3f4f6' } },
      axisLabel: { color: '#9ca3af', fontSize: 10 },
    },
    series: [
      {
        data: [15, 25, 10, 30, 45, 20, 15],
        type: 'line',
        smooth: true,
        itemStyle: { color: '#10b981' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.4)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.0)' },
            ],
          },
        },
      },
    ],
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
    },
  });
});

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
      <h1 class="text-[18px] font-bold text-[#1f2937]">数据统计</h1>
      <div class="w-12"></div>
    </header>

    <main class="flex-1 space-y-3 overflow-y-auto p-3">
      <!-- 顶部数据概览 -->
      <div class="grid grid-cols-2 gap-3">
        <div
          class="flex items-center gap-3 rounded-[16px] bg-white p-3 shadow-sm"
        >
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#3b82f6]"
          >
            <VbenIcon icon="mdi:format-list-numbered" class="text-[20px]" />
          </div>
          <div>
            <div class="text-[18px] font-bold leading-none text-[#1f2937]">
              {{ overviewStats.totalQuestions }}
            </div>
            <div class="mt-1 text-[11px] text-[#6b7280]">总做题数</div>
          </div>
        </div>
        <div
          class="flex items-center gap-3 rounded-[16px] bg-white p-3 shadow-sm"
        >
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-[#10b981]"
          >
            <VbenIcon icon="mdi:check-circle-outline" class="text-[20px]" />
          </div>
          <div>
            <div class="text-[18px] font-bold leading-none text-[#1f2937]">
              {{ overviewStats.correctRate }}
            </div>
            <div class="mt-1 text-[11px] text-[#6b7280]">平均正确率</div>
          </div>
        </div>
        <div
          class="flex items-center gap-3 rounded-[16px] bg-white p-3 shadow-sm"
        >
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[#f59e0b]"
          >
            <VbenIcon icon="mdi:fire" class="text-[20px]" />
          </div>
          <div>
            <div class="text-[18px] font-bold leading-none text-[#1f2937]">
              {{ overviewStats.studyDays }}
            </div>
            <div class="mt-1 text-[11px] text-[#6b7280]">坚持天数</div>
          </div>
        </div>
        <div
          class="flex items-center gap-3 rounded-[16px] bg-white p-3 shadow-sm"
        >
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-50 text-[#8b5cf6]"
          >
            <VbenIcon icon="mdi:calendar-check" class="text-[20px]" />
          </div>
          <div>
            <div class="text-[18px] font-bold leading-none text-[#1f2937]">
              {{ overviewStats.todayQuestions }}
            </div>
            <div class="mt-1 text-[11px] text-[#6b7280]">今日刷题</div>
          </div>
        </div>
      </div>

      <!-- 图表区域并排显示 -->
      <div class="grid grid-cols-2 gap-3">
        <div class="flex flex-col rounded-[16px] bg-white p-3 shadow-sm">
          <div class="flex items-center gap-1.5">
            <VbenIcon icon="mdi:radar" class="text-[16px] text-[#1890ff]" />
            <h4 class="text-[14px] font-bold text-[#1f2937]">知识掌握度</h4>
          </div>
          <div class="mt-2 flex-1">
            <EchartsUI ref="radarChartRef" class="!h-[160px]" />
          </div>
        </div>
        <div class="flex flex-col rounded-[16px] bg-white p-3 shadow-sm">
          <div class="flex items-center gap-1.5">
            <VbenIcon
              icon="mdi:chart-areaspline"
              class="text-[16px] text-[#10b981]"
            />
            <h4 class="text-[14px] font-bold text-[#1f2937]">近期趋势</h4>
          </div>
          <div class="mt-2 flex-1">
            <EchartsUI ref="lineChartRef" class="!h-[160px]" />
          </div>
        </div>
      </div>

      <!-- 薄弱知识点 -->
      <div class="rounded-[16px] bg-white p-4 shadow-sm">
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <VbenIcon
              icon="mdi:alert-circle-outline"
              class="text-[16px] text-[#ef4444]"
            />
            <h4 class="text-[15px] font-bold text-[#1f2937]">薄弱知识点突破</h4>
          </div>
          <span class="text-[12px] text-[#1890ff] active:opacity-70"
            >去强化</span
          >
        </div>
        <div class="space-y-2">
          <div
            v-for="item in weakPoints"
            :key="item.id"
            class="flex items-center justify-between rounded-[12px] bg-gray-50 px-3 py-2.5"
          >
            <span class="text-[13px] font-medium text-[#374151]">{{
              item.name
            }}</span>
            <div class="flex items-center gap-2">
              <span class="text-[11px] text-[#6b7280]">错误率</span>
              <span class="text-[13px] font-bold text-[#ef4444]">{{
                item.errorRate
              }}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
