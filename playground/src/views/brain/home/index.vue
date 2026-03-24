<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';

import { computed, onMounted, ref } from 'vue';

import { IconifyIcon } from '@vben/icons';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { storeToRefs } from 'pinia';

import { useBrainHomeStore, useBrainKnowledgeStore } from '#/store/brain';

const lineChartRef = ref<EchartsUIType>();
const distributionChartRef = ref<EchartsUIType>();
const { renderEcharts: renderLineChart } = useEcharts(lineChartRef);
const { renderEcharts: renderDistributionChart } =
  useEcharts(distributionChartRef);

const brainHomeStore = useBrainHomeStore();
const brainKnowledgeStore = useBrainKnowledgeStore();
const { lineChartData, pieChartData, overview } = storeToRefs(brainHomeStore);
const { progressItems } = storeToRefs(brainKnowledgeStore);

const progressColors = [
  { bar: 'bg-blue-500', bg: 'bg-slate-100' },
  { bar: 'bg-indigo-500', bg: 'bg-slate-100' },
  { bar: 'bg-emerald-500', bg: 'bg-slate-100' },
  { bar: 'bg-orange-400', bg: 'bg-slate-100' },
  { bar: 'bg-purple-500', bg: 'bg-slate-100' },
];

function getProgressColor(index: number): { bar: string; bg: string } {
  return progressColors[index % progressColors.length] ?? progressColors[0]!;
}

const progressSummary = computed(() => {
  const totalPractice = progressItems.value.reduce(
    (sum, item) => sum + item.practice,
    0,
  );
  const total = progressItems.value.reduce((sum, item) => sum + item.total, 0);
  const percent = total > 0 ? Math.round((totalPractice / total) * 100) : 0;
  return { percent, total, totalPractice };
});

const lineChartOptions = computed<any>(() => ({
  grid: {
    bottom: 60,
    containLabel: true,
    left: '2%',
    right: '2%',
    top: '8%',
  },
  tooltip: {
    trigger: 'axis',
  },
  xAxis: {
    data: (lineChartData.value?.xAxis?.data as any[]) || [],
    type: 'category',
  },
  yAxis: {
    splitNumber: 4,
    type: 'value',
  },
  series: [
    {
      data: (lineChartData.value?.series?.[0]?.data as any[]) || [],
      name: lineChartData.value?.series?.[0]?.name,
      smooth: true,
      type: 'line',
      areaStyle: { opacity: 0.2 },
      lineStyle: { color: lineChartData.value?.series?.[0]?.itemStyle?.color },
      itemStyle: lineChartData.value?.series?.[0]?.itemStyle,
    },
    {
      data: (lineChartData.value?.series?.[1]?.data as any[]) || [],
      name: lineChartData.value?.series?.[1]?.name,
      smooth: true,
      type: 'line',
      lineStyle: {
        color: lineChartData.value?.series?.[1]?.itemStyle?.color,
        type: 'dashed',
      },
      itemStyle: lineChartData.value?.series?.[1]?.itemStyle,
    },
  ],
}));

const distributionChartOptions = computed<any>(() => ({
  grid: {
    bottom: 20,
    containLabel: true,
    left: '2%',
    right: '2%',
    top: '8%',
  },
  series: [
    {
      type: 'pie',
      radius: ['60%', '80%'],
      label: { show: false },
      data: (pieChartData.value?.series?.[0]?.data as any[]) || [],
    },
  ],
}));

onMounted(async () => {
  await Promise.all([
    brainHomeStore.fetchHomeData(),
    brainKnowledgeStore.fetchKnowledgeTree(),
  ]);
  renderLineChart(lineChartOptions.value);
  renderDistributionChart(distributionChartOptions.value);
});
</script>

<template>
  <div class="flex h-full min-h-0 flex-col p-3">
    <div class="mb-3 grid shrink-0 grid-cols-4 gap-3">
      <div
        class="relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/80 bg-card p-3.5 shadow-sm"
      >
        <div class="z-10 flex items-start justify-between">
          <div>
            <span class="mb-1 block text-xs font-medium text-slate-500"
              >今日待复习</span
            >
            <div class="text-xl font-bold leading-none text-slate-800">
              {{ overview.todayReviewCount }}
              <span class="text-xs font-normal text-slate-400">题</span>
            </div>
          </div>
          <div
            class="flex h-9 w-9 items-center justify-center rounded-md bg-orange-50 text-orange-500"
          >
            <IconifyIcon icon="lucide:history" class="text-base" />
          </div>
        </div>
        <div
          class="z-10 mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div class="h-full w-[45%] rounded-full bg-orange-500"></div>
        </div>
        <div class="z-10 mt-1 flex justify-between text-[10px] text-slate-400">
          <span>目标 30 题</span>
          <span>{{ overview.todayReviewCount > 0 ? 100 : 0 }}%</span>
        </div>
        <div class="mt-1 text-[10px] text-slate-400">
          AI建议优先复习错题 6 题
        </div>
      </div>
      <div
        class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-card p-3.5 shadow-sm"
      >
        <div class="flex items-start justify-between">
          <div>
            <span class="mb-1 block text-xs font-medium text-slate-500"
              >知识掌握率</span
            >
            <div class="text-xl font-bold leading-none text-slate-800">
              {{ Math.round(overview.masteryRate) }}%
            </div>
          </div>
          <div
            class="flex h-9 w-9 items-center justify-center rounded-md bg-purple-50 text-purple-500"
          >
            <IconifyIcon icon="lucide:pie-chart" class="text-base" />
          </div>
        </div>
        <div class="mt-2 flex items-center gap-2">
          <span
            class="rounded bg-green-50 px-1.5 py-0.5 text-xs font-bold text-green-500"
            >+2.4%</span
          >
          <span class="text-[10px] text-slate-400">较上周</span>
        </div>
        <div class="mt-1 text-[10px] text-slate-400">高频错点 3 个</div>
      </div>
      <div
        class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-card p-3.5 shadow-sm"
      >
        <div class="flex items-start justify-between">
          <div>
            <span class="mb-1 block text-xs font-medium text-slate-500"
              >累计笔记</span
            >
            <div class="text-xl font-bold leading-none text-slate-800">
              {{ overview.totalNotes }}
              <span class="text-xs font-normal text-slate-400">篇</span>
            </div>
          </div>
          <div
            class="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 text-blue-500"
          >
            <IconifyIcon icon="lucide:book-open" class="text-base" />
          </div>
        </div>
        <div class="mt-2 flex items-center text-[10px] text-slate-400">
          <IconifyIcon icon="lucide:plus-circle" class="mr-1 text-blue-400" />
          本周新增 12 篇
        </div>
        <div class="mt-1 text-[10px] text-slate-400">已转题 48 题</div>
      </div>
      <div
        class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-card p-3.5 shadow-sm"
      >
        <div class="flex items-start justify-between">
          <div>
            <span class="mb-1 block text-xs font-medium text-slate-500"
              >连续打卡</span
            >
            <div class="text-xl font-bold leading-none text-slate-800">
              12 <span class="text-xs font-normal text-slate-400">天</span>
            </div>
          </div>
          <div
            class="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-500"
          >
            <IconifyIcon icon="lucide:flame" class="text-base" />
          </div>
        </div>
        <div class="mt-2 flex -space-x-1 overflow-hidden">
          <div
            class="h-4 w-4 rounded-full border border-white bg-emerald-500"
          ></div>
          <div
            class="h-4 w-4 rounded-full border border-white bg-emerald-500"
          ></div>
          <div
            class="h-4 w-4 rounded-full border border-white bg-emerald-500"
          ></div>
          <div
            class="h-4 w-4 rounded-full border border-white bg-slate-200"
          ></div>
          <div
            class="h-4 w-4 rounded-full border border-white bg-slate-200"
          ></div>
        </div>
        <div class="mt-1 text-[10px] text-slate-400">再坚持 2 天达成里程碑</div>
      </div>
    </div>

    <div class="grid min-h-0 flex-1 grid-cols-12 gap-3">
      <div class="col-span-8 flex h-full min-h-0 flex-col gap-3">
        <div
          class="flex h-[300px] flex-col rounded-xl border border-slate-200/80 bg-card p-4 shadow-sm"
        >
          <div class="mb-2 flex items-center justify-between">
            <h3
              class="flex items-center gap-2 text-sm font-bold text-slate-800"
            >
              <IconifyIcon icon="lucide:area-chart" class="text-primary" />
              学习数据分析
            </h3>
            <div class="flex gap-2">
              <div
                class="flex items-center gap-1.5 rounded-md border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px]"
              >
                <span class="h-2 w-2 rounded-full bg-blue-500"></span>
                <span class="font-medium text-slate-600">复习量</span>
                <span class="ml-1 font-bold text-slate-800">145</span>
              </div>
              <div
                class="flex items-center gap-1.5 rounded-md border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px]"
              >
                <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
                <span class="font-medium text-slate-600">新学</span>
                <span class="ml-1 font-bold text-slate-800">68</span>
              </div>
              <div
                class="flex items-center gap-1.5 rounded-md border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px]"
              >
                <span class="h-2 w-2 rounded-full bg-red-400"></span>
                <span class="font-medium text-slate-600">错题</span>
                <span class="ml-1 font-bold text-slate-800">12</span>
              </div>
            </div>
          </div>
          <div class="relative min-h-0 flex-1">
            <EchartsUI ref="lineChartRef" />
          </div>
        </div>

        <div class="grid min-h-0 flex-1 grid-cols-2 gap-3">
          <div
            class="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-card p-4 shadow-sm"
          >
            <div class="mb-2 flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-800">最近动态</h3>
              <button
                class="rounded px-2.5 py-1 text-[11px] text-primary transition hover:bg-blue-50"
              >
                查看全部
              </button>
            </div>
            <div class="flex-1 space-y-2 overflow-y-auto pr-1">
              <div
                class="group flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-2.5 transition hover:border-blue-200"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-9 w-9 items-center justify-center rounded bg-white text-blue-500"
                  >
                    <IconifyIcon icon="lucide:pencil" class="text-sm" />
                  </div>
                  <div>
                    <div
                      class="text-xs font-bold text-slate-700 transition group-hover:text-primary"
                    >
                      Vue.js 基础核心
                    </div>
                    <div class="text-[10px] text-slate-400">
                      14:30 • 练习 10 题
                    </div>
                  </div>
                </div>
                <span
                  class="rounded bg-green-50 px-1.5 py-0.5 text-xs font-bold text-green-600"
                  >90%</span
                >
              </div>
              <div
                class="group flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-2.5 transition hover:border-purple-200"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-9 w-9 items-center justify-center rounded bg-white text-purple-500"
                  >
                    <IconifyIcon icon="lucide:book-open" class="text-sm" />
                  </div>
                  <div>
                    <div
                      class="text-xs font-bold text-slate-700 transition group-hover:text-purple-600"
                    >
                      React Hooks 笔记
                    </div>
                    <div class="text-[10px] text-slate-400">
                      昨天 • 新增笔记
                    </div>
                  </div>
                </div>
                <span
                  class="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500"
                  >5 关联</span
                >
              </div>
              <div
                class="group flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-2.5 transition hover:border-orange-200"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-9 w-9 items-center justify-center rounded bg-white text-orange-500"
                  >
                    <IconifyIcon icon="lucide:pencil" class="text-sm" />
                  </div>
                  <div>
                    <div
                      class="text-xs font-bold text-slate-700 transition group-hover:text-orange-600"
                    >
                      JS 高级程序设计
                    </div>
                    <div class="text-[10px] text-slate-400">
                      昨天 • 练习 20 题
                    </div>
                  </div>
                </div>
                <span
                  class="rounded bg-orange-50 px-1.5 py-0.5 text-xs font-bold text-orange-500"
                  >75%</span
                >
              </div>
            </div>
          </div>

          <div
            class="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-card p-4 shadow-sm"
          >
            <div class="mb-2 flex items-center justify-between">
              <h3
                class="flex items-center gap-2 text-sm font-bold text-slate-800"
              >
                <IconifyIcon icon="lucide:target" class="text-red-400" />
                薄弱攻坚
              </h3>
              <span class="text-[10px] text-slate-400">基于错题分析</span>
            </div>
            <div class="flex-1 space-y-2 overflow-y-auto pr-1">
              <div
                class="group rounded-md border border-slate-100 p-2.5 transition hover:shadow-sm"
              >
                <div class="mb-1 flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-700"
                    >Vue3 响应式原理</span
                  >
                  <span
                    class="rounded bg-red-50 px-1.5 text-[10px] font-bold text-red-500"
                    >错误率 65%</span
                  >
                </div>
                <div
                  class="h-1 w-full overflow-hidden rounded-full bg-slate-100"
                >
                  <div class="h-full w-1/3 bg-red-400"></div>
                </div>
                <div class="mt-1.5 flex justify-end">
                  <button
                    class="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] text-slate-600 transition hover:border-primary hover:text-primary"
                  >
                    立即专项练习
                  </button>
                </div>
              </div>
              <div
                class="group rounded-md border border-slate-100 p-2.5 transition hover:shadow-sm"
              >
                <div class="mb-1 flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-700"
                    >JS 原型链</span
                  >
                  <span
                    class="rounded bg-orange-50 px-1.5 text-[10px] font-bold text-orange-500"
                    >错误率 40%</span
                  >
                </div>
                <div
                  class="h-1 w-full overflow-hidden rounded-full bg-slate-100"
                >
                  <div class="h-full w-3/5 bg-orange-400"></div>
                </div>
                <div class="mt-1.5 flex justify-end">
                  <button
                    class="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] text-slate-600 transition hover:border-primary hover:text-primary"
                  >
                    立即专项练习
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-span-4 flex h-full min-h-0 flex-col gap-3">
        <div class="shrink-0 rounded-xl bg-slate-800 p-4 text-white">
          <h3
            class="mb-3 flex items-center justify-between text-sm font-bold text-slate-200"
          >
            快捷操作
            <span
              class="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300"
              >今日建议 3</span
            >
          </h3>
          <div class="grid grid-cols-2 gap-2">
            <RouterLink
              to="/brain/quiz?mode=random"
              class="group flex items-center gap-2 rounded-md bg-white/10 p-2 transition hover:bg-white/20"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-md bg-blue-500/20 text-blue-300 transition group-hover:bg-blue-500 group-hover:text-white"
              >
                <IconifyIcon icon="lucide:sparkles" />
              </div>
              <span class="text-xs font-medium">随机测验</span>
            </RouterLink>
            <RouterLink
              to="/brain/quiz?mode=special"
              class="group flex items-center gap-2 rounded-md bg-white/10 p-2 transition hover:bg-white/20"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500/20 text-indigo-300 transition group-hover:bg-indigo-500 group-hover:text-white"
              >
                <IconifyIcon icon="lucide:target" />
              </div>
              <span class="text-xs font-medium">专项练习</span>
            </RouterLink>
            <RouterLink
              to="/brain/quiz?mode=wrong"
              class="group flex items-center gap-2 rounded-md bg-white/10 p-2 transition hover:bg-white/20"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-md bg-red-500/20 text-red-300 transition group-hover:bg-red-500 group-hover:text-white"
              >
                <IconifyIcon icon="lucide:x-circle" />
              </div>
              <span class="text-xs font-medium">错题本</span>
            </RouterLink>
            <RouterLink
              to="/brain/note"
              class="group flex items-center gap-2 rounded-md bg-white/10 p-2 transition hover:bg-white/20"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-300 transition group-hover:bg-emerald-500 group-hover:text-white"
              >
                <IconifyIcon icon="lucide:plus" />
              </div>
              <span class="text-xs font-medium">记笔记</span>
            </RouterLink>
          </div>
        </div>

        <div
          class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-card p-4 shadow-sm"
        >
          <div class="mb-2 flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-800">题库进度</h3>
            <span class="rounded bg-slate-100 px-1.5 text-[10px] text-slate-500"
              >总览 {{ progressSummary.percent }}%</span
            >
          </div>
          <div class="flex-1 space-y-2.5 overflow-y-auto pr-1">
            <div
              v-for="(item, index) in progressItems"
              :key="item.id"
              class="space-y-1"
            >
              <div
                class="flex justify-between text-[10px] font-medium text-slate-600"
              >
                <span>{{ item.title }}</span>
                <span>{{ item.practice }}/{{ item.total }} 题</span>
              </div>
              <div
                class="h-1.5 w-full overflow-hidden rounded-full"
                :class="getProgressColor(index).bg"
              >
                <div
                  class="h-full rounded-full"
                  :class="getProgressColor(index).bar"
                  :style="{ width: `${item.percent}%` }"
                ></div>
              </div>
            </div>
          </div>
          <div
            class="mt-2 border-t border-slate-100 pt-2 text-[10px] text-slate-500"
          >
            已练 {{ progressSummary.totalPractice }}/{{ progressSummary.total }}
            题
          </div>
        </div>

        <div
          class="flex h-44 flex-col rounded-xl border border-slate-200/80 bg-card p-4 shadow-sm"
        >
          <div class="mb-2 flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-800">题库分布</h3>
          </div>
          <div class="flex items-center">
            <div class="relative h-24 w-24 shrink-0">
              <EchartsUI ref="distributionChartRef" height="100%" />
            </div>
            <div
              class="max-h-32 flex-1 space-y-1.5 overflow-y-auto pl-4 text-[10px]"
            >
              <div class="flex items-center justify-between">
                <span class="w-16 truncate text-slate-500">
                  <span
                    class="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-blue-500"
                  ></span>
                  JS
                </span>
                <span class="font-bold">45%</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="w-16 truncate text-slate-500">
                  <span
                    class="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-indigo-500"
                  ></span>
                  Vue
                </span>
                <span class="font-bold">25%</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="w-16 truncate text-slate-500">
                  <span
                    class="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"
                  ></span>
                  CSS
                </span>
                <span class="font-bold">20%</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="w-16 truncate text-slate-500">
                  <span
                    class="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-orange-400"
                  ></span>
                  HTML
                </span>
                <span class="font-bold">10%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
