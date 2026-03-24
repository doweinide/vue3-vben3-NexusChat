<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';

import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { IconifyIcon } from '@vben/icons';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { storeToRefs } from 'pinia';

import { get_questions_id, post_web_quiz_practice } from '#/api/auto-api';
import { useBrainKnowledgeStore } from '#/store/brain';

import BrainTree from '../components/brain-tree.vue';

const brainKnowledgeStore = useBrainKnowledgeStore();
const { knowledgeTreeData } = storeToRefs(brainKnowledgeStore);
const { findNodeById } = brainKnowledgeStore;

type QuizQuestion = {
  correct: number | number[];
  explain: string;
  id: string;
  options: string[];
  title: string;
  type: 'multi' | 'single';
};

const route = useRoute();
const router = useRouter();

const showDashboard = ref(true);
const practiceMode = ref<'new' | 'random' | 'special' | 'wrong'>('special');
const quizMode = ref<'immediate' | 'submit_all'>('immediate');
const currentIndex = ref(0);
const questions = ref<QuizQuestion[]>([]);
const userAnswers = ref<Record<string, number | number[]>>({});
const isSubmitted = ref(false);
const showResultView = ref(false);
const hasStarted = ref(false);

const selectedNodeId = ref<null | string>(null);
const selectedNode = computed(() =>
  selectedNodeId.value ? findNodeById(selectedNodeId.value) : null,
);

const activityChartRef = ref<EchartsUIType>();
const goalChartRef = ref<EchartsUIType>();
const { renderEcharts: renderActivityChart } = useEcharts(activityChartRef);
const { renderEcharts: renderGoalChart } = useEcharts(goalChartRef);

const quizTitle = computed(() => {
  if (practiceMode.value === 'special')
    return selectedNode.value?.title ?? '专项练习';
  if (practiceMode.value === 'random') return '随机抽查练习';
  if (practiceMode.value === 'wrong') return '错题复习';
  return '新题尝鲜';
});

const quizSubtitle = computed(() => {
  const total = questions.value.length || 0;
  if (!total) return '共 0 题';
  const modeText = quizMode.value === 'immediate' ? '立即反馈' : '全卷提交';
  return `模式: ${modeText} • 进度: ${currentIndex.value + 1}/${total}`;
});

const currentQuestion = computed(() => questions.value[currentIndex.value]);

function getCorrectAnswers(question: QuizQuestion) {
  return Array.isArray(question.correct)
    ? question.correct
    : [question.correct];
}

function isAnswerCorrect(
  question: QuizQuestion,
  answer: number | number[] | undefined,
) {
  const correctAnswers = getCorrectAnswers(question);
  if (Array.isArray(answer)) {
    return (
      answer.length === correctAnswers.length &&
      answer.every((value) => correctAnswers.includes(value))
    );
  }
  return answer !== undefined && correctAnswers.length === 1
    ? answer === correctAnswers[0]
    : false;
}

const scoreState = computed(() => {
  let correctCount = 0;
  questions.value.forEach((question) => {
    const answer = userAnswers.value[question.id];
    if (isAnswerCorrect(question, answer)) correctCount += 1;
  });
  const total = questions.value.length;
  const score = total ? Math.round((correctCount / total) * 100) : 0;
  return { score, total, correctCount, wrongCount: total - correctCount };
});

const previewQuestions = computed(() => {
  if (!selectedNode.value) return [];
  return [
    {
      title: `[${selectedNode.value.title}] 基础概念辨析`,
      type: '单选',
      diff: '简单',
      error: '12%',
    },
    {
      title: `[${selectedNode.value.title}] 核心原理应用`,
      type: '多选',
      diff: '中等',
      error: '35%',
    },
    {
      title: `[${selectedNode.value.title}] 源码分析与实现`,
      type: '判断',
      diff: '困难',
      error: '60%',
    },
    {
      title: `[${selectedNode.value.title}] 常见面试题解析`,
      type: '简答',
      diff: '中等',
      error: '25%',
    },
  ];
});

function generateMockQuestions(count: number, prefix: string): QuizQuestion[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    type: index % 3 === 0 ? 'multi' : 'single',
    title: `${prefix} - 模拟题目 ${index + 1}：关于前端技术的深入探讨与应用？`,
    options: [
      '选项 A: 技术原理分析',
      '选项 B: 实际应用场景',
      '选项 C: 性能优化方案',
      '选项 D: 最佳实践指南',
    ],
    correct: index % 3 === 0 ? [0, 2] : 1,
    explain: '这是题目的详细解析。包含原理分析、代码示例和注意事项。',
  }));
}

function initDashboardCharts() {
  renderActivityChart({
    grid: { bottom: 0, containLabel: true, left: '2%', right: '2%', top: '8%' },
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    yAxis: { type: 'value' },
    tooltip: { trigger: 'axis' },
    series: [
      {
        type: 'bar',
        data: [12, 19, 3, 5, 2, 3, 15],
        itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
      },
    ],
  });

  renderGoalChart({
    series: [
      {
        type: 'pie',
        radius: ['60%', '80%'],
        label: { show: false },
        data: [
          { value: 15, itemStyle: { color: '#10b981' } },
          { value: 15, itemStyle: { color: '#f1f5f9' } },
        ],
      },
    ],
  });
}

function resetQuizState() {
  currentIndex.value = 0;
  userAnswers.value = {};
  isSubmitted.value = false;
  showResultView.value = false;
}

function showPracticeView(type: 'new' | 'random' | 'special' | 'wrong') {
  showDashboard.value = false;
  practiceMode.value = type;
  hasStarted.value = type !== 'special';
  resetQuizState();
  void loadPracticeQuestions(type);
}

function showDashboardView() {
  showDashboard.value = true;
  resetQuizState();
  router.replace({ query: {} });
}

function handleTreeSelect(node: { id: number | string }) {
  selectedNodeId.value = String(node.id);
}

async function startQuizSession() {
  hasStarted.value = true;
  resetQuizState();
  await loadPracticeQuestions(practiceMode.value);
}

function setQuizMode(mode: 'immediate' | 'submit_all') {
  quizMode.value = mode;
}

function selectOption(optionIndex: number) {
  if (isSubmitted.value || !currentQuestion.value) return;
  const question = currentQuestion.value;
  const existing = userAnswers.value[question.id];
  if (
    quizMode.value === 'immediate' &&
    existing !== undefined &&
    question.type === 'single'
  )
    return;
  if (question.type === 'single') {
    userAnswers.value[question.id] = optionIndex;
  } else {
    const list = Array.isArray(existing) ? existing : [];
    userAnswers.value[question.id] = list.includes(optionIndex)
      ? list.filter((val) => val !== optionIndex)
      : [...list, optionIndex];
  }
}

function isOptionSelected(questionId: string, optionIndex: number) {
  const answer = userAnswers.value[questionId];
  return Array.isArray(answer)
    ? answer.includes(optionIndex)
    : answer === optionIndex;
}

function hasAnswer(index: number) {
  const question = questions.value[index];
  if (!question) return false;
  return userAnswers.value[question.id] !== undefined;
}

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) currentIndex.value += 1;
}

function prevQuestion() {
  if (currentIndex.value > 0) currentIndex.value -= 1;
}

function submitQuiz() {
  if (questions.value.length === 0) return;
  isSubmitted.value = true;
  showResultView.value = true;
}

function reviewQuestion(index: number) {
  currentIndex.value = index;
  isSubmitted.value = true;
  showResultView.value = false;
}

function restartQuiz() {
  startQuizSession();
}

function returnToResult() {
  showResultView.value = true;
}

watch(
  () => route.query.mode,
  (mode) => {
    if (mode === 'special') showPracticeView('special');
    if (mode === 'random') showPracticeView('random');
    if (mode === 'wrong') showPracticeView('wrong');
    if (mode === 'new') showPracticeView('new');
  },
  { immediate: true },
);

watch(selectedNodeId, () => {
  if (practiceMode.value === 'special' && selectedNode.value) {
    void loadPracticeQuestions('special');
  }
});

onMounted(() => {
  void brainKnowledgeStore.fetchKnowledgeTree();
  initDashboardCharts();
});

async function loadPracticeQuestions(
  strategy: 'new' | 'random' | 'special' | 'wrong',
) {
  try {
    const practice = await post_web_quiz_practice({
      body: {
        strategy,
        nodeId: selectedNodeId.value ?? undefined,

        limit: (() => {
          if (strategy === 'wrong') return 12;
          if (strategy === 'special') return 20;
          return 10;
        })(),
      },
    });
    const detailed = await Promise.all(
      practice.questions.map(async (item) => {
        const detail = await get_questions_id({ id: item.questionId });
        const options =
          detail.options && detail.options.length > 0
            ? detail.options
            : [
                String(normalizeAnswer(detail.answer)[0] ?? '示例答案'),
                '不确定',
              ];
        const correctIndexes = normalizeAnswer(detail.answer)
          .map((answer) => answerToIndex(answer, options))
          .filter((index) => index >= 0);
        return {
          id: item.questionId,
          title: detail.title,
          options,
          explain: detail.analysis ?? '暂无解析',
          type: detail.type === 'multiple' ? 'multi' : 'single',
          correct:
            detail.type === 'multiple'
              ? // eslint-disable-next-line unicorn/no-nested-ternary
                correctIndexes.length > 0
                ? correctIndexes
                : [0]
              : (correctIndexes[0] ?? 0),
        } satisfies QuizQuestion;
      }),
    );
    questions.value = detailed;
  } catch {
    if (strategy === 'random')
      questions.value = generateMockQuestions(5, '随机');
    if (strategy === 'wrong')
      questions.value = generateMockQuestions(12, '错题');
    if (strategy === 'new') questions.value = generateMockQuestions(10, '新题');
    if (strategy === 'special') {
      questions.value = generateMockQuestions(
        20,
        selectedNode.value?.title ?? '专项练习',
      );
    }
  }
}

function normalizeAnswer(answer: string | string[]) {
  if (Array.isArray(answer)) {
    return answer.map(String);
  }
  return [String(answer)];
}

function answerToIndex(answer: string, options: string[]) {
  const direct = options.indexOf(answer);
  if (direct !== -1) {
    return direct;
  }
  if (answer.length === 1) {
    const code = answer.toUpperCase().codePointAt(0);
    if (code !== undefined && code >= 65 && code <= 90) {
      const idx = code - 65;
      if (idx < options.length) {
        return idx;
      }
    }
  }
  return -1;
}
</script>

<template>
  <div class="h-full min-h-0 p-4">
    <div
      v-if="showDashboard"
      class="grid h-full min-h-0 grid-rows-[minmax(200px,34%)_minmax(148px,23%)_minmax(0,1fr)] gap-3"
    >
      <div class="grid h-full min-h-0 grid-cols-12 gap-3">
        <div
          class="col-span-7 flex h-full min-h-0 flex-col rounded-xl border border-slate-200/80 bg-card p-3.5 shadow-sm"
        >
          <div class="mb-2 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-bold text-slate-800">练习数据总览</h3>
              <span
                class="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-primary"
              >
                笔记驱动
              </span>
            </div>
            <div class="flex items-center gap-2">
              <button
                class="rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-500 transition hover:border-primary hover:text-primary"
              >
                生成复习计划
              </button>
              <select
                class="rounded border border-slate-200 p-1 text-xs text-slate-500"
              >
                <option>最近7天</option>
                <option>最近30天</option>
              </select>
            </div>
          </div>
          <div class="relative min-h-0 flex-1">
            <EchartsUI ref="activityChartRef" height="100%" />
          </div>
        </div>
        <div class="col-span-5 grid h-full min-h-0 grid-cols-2 gap-3">
          <div
            class="flex items-center justify-between rounded-xl border border-slate-200/80 bg-card p-3 shadow-sm"
          >
            <div>
              <div class="text-[11px] text-slate-500">今日目标</div>
              <div class="text-xl font-bold text-slate-800">
                15<span class="text-xs font-normal text-slate-400">/30题</span>
              </div>
              <div class="mt-1 text-[10px] text-slate-400">预计 32 分钟</div>
            </div>
            <div class="relative h-10 w-10">
              <EchartsUI ref="goalChartRef" />
            </div>
          </div>
          <div
            class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-card p-3 shadow-sm"
          >
            <div class="flex items-end justify-between">
              <span class="text-[11px] text-slate-500">综合正确率</span>
              <span class="text-lg font-bold text-green-500">85%</span>
            </div>
            <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div class="h-full w-[85%] bg-green-500"></div>
            </div>
            <div class="text-[10px] text-slate-400">较上周 +6%</div>
          </div>
          <div
            class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-card p-3 shadow-sm"
          >
            <div class="flex items-center justify-between">
              <span class="text-[11px] text-slate-500">待复习笔记</span>
              <IconifyIcon icon="lucide:notebook-pen" class="text-blue-500" />
            </div>
            <div class="text-xl font-bold text-slate-800">28</div>
            <div class="text-[10px] text-slate-400">AI已标注高优先 9 条</div>
          </div>
          <div
            class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-card p-3 shadow-sm"
          >
            <div class="flex items-center justify-between">
              <span class="text-[11px] text-slate-500">AI生成新题</span>
              <IconifyIcon icon="lucide:sparkles" class="text-violet-500" />
            </div>
            <div class="text-xl font-bold text-slate-800">68</div>
            <div class="text-[10px] text-slate-400">覆盖 12 个知识点</div>
          </div>
        </div>
      </div>

      <div class="shrink-0">
        <h3
          class="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800"
        >
          <IconifyIcon icon="lucide:layout-grid" class="text-primary" />
          练习模式
        </h3>
        <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div
            class="group cursor-pointer rounded-xl border border-slate-200/80 bg-card p-3 transition hover:border-primary hover:shadow-sm"
            @click="showPracticeView('special')"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-2">
                <div
                  class="flex h-8 w-8 items-center justify-center rounded-md bg-blue-100 text-base text-primary transition group-hover:scale-110"
                >
                  <IconifyIcon icon="lucide:layers" />
                </div>
                <h3 class="font-bold text-slate-800">专项练习</h3>
              </div>
              <span
                class="rounded bg-blue-50 px-2 py-0.5 text-[10px] text-primary"
                >主力</span
              >
            </div>
            <p class="mt-2 text-[11px] text-slate-500">
              从笔记知识点定向出题，适合查漏补缺
            </p>
            <div class="mt-2 flex items-center justify-between text-[10px]">
              <span class="text-slate-400">待突破知识点 14</span>
              <span class="font-medium text-primary">立即开始</span>
            </div>
          </div>
          <div
            class="group cursor-pointer rounded-xl border border-slate-200/80 bg-card p-3 transition hover:border-indigo-500 hover:shadow-sm"
            @click="showPracticeView('random')"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-2">
                <div
                  class="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-100 text-base text-indigo-500 transition group-hover:scale-110"
                >
                  <IconifyIcon icon="lucide:shuffle" />
                </div>
                <h3 class="font-bold text-slate-800">随机练习</h3>
              </div>
              <span
                class="rounded bg-indigo-50 px-2 py-0.5 text-[10px] text-indigo-500"
                >热身</span
              >
            </div>
            <p class="mt-2 text-[11px] text-slate-500">
              全库抽题快速回顾，保持题感
            </p>
            <div class="mt-2 flex items-center justify-between text-[10px]">
              <span class="text-slate-400">建议每天 2 轮</span>
              <span class="font-medium text-indigo-500">5题/组</span>
            </div>
          </div>
          <div
            class="group cursor-pointer rounded-xl border border-slate-200/80 bg-card p-3 transition hover:border-red-500 hover:shadow-sm"
            @click="showPracticeView('wrong')"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-2">
                <div
                  class="flex h-8 w-8 items-center justify-center rounded-md bg-red-100 text-base text-red-500 transition group-hover:scale-110"
                >
                  <IconifyIcon icon="lucide:x-circle" />
                </div>
                <h3 class="font-bold text-slate-800">错题攻坚</h3>
              </div>
              <span
                class="rounded bg-red-50 px-2 py-0.5 text-[10px] text-red-500"
                >高优</span
              >
            </div>
            <p class="mt-2 text-[11px] text-slate-500">
              聚焦历史错题与相似题，强化纠错
            </p>
            <div class="mt-2 flex items-center justify-between text-[10px]">
              <span class="text-slate-400">待复习错题 12</span>
              <span class="font-medium text-red-500">优先处理</span>
            </div>
          </div>
          <div
            class="group cursor-pointer rounded-xl border border-slate-200/80 bg-card p-3 transition hover:border-emerald-500 hover:shadow-sm"
            @click="showPracticeView('new')"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-2">
                <div
                  class="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-100 text-base text-emerald-500 transition group-hover:scale-110"
                >
                  <IconifyIcon icon="lucide:leaf" />
                </div>
                <h3 class="font-bold text-slate-800">新题速递</h3>
              </div>
              <span
                class="rounded bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-500"
                >扩展</span
              >
            </div>
            <p class="mt-2 text-[11px] text-slate-500">
              AI根据新笔记生成题目，扩展知识覆盖
            </p>
            <div class="mt-2 flex items-center justify-between text-[10px]">
              <span class="text-slate-400">未做新题 68</span>
              <span class="font-medium text-emerald-500">按难度推送</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex min-h-0 flex-1 flex-col">
        <div class="mb-2 flex items-center justify-between">
          <h3 class="flex items-center gap-2 text-sm font-bold text-slate-800">
            <IconifyIcon icon="lucide:history" class="text-slate-400" />
            最近练习记录
          </h3>
          <div class="flex items-center gap-2 text-[10px] text-slate-400">
            <span class="rounded bg-slate-100 px-1.5 py-0.5"
              >最近活跃 7 天</span
            >
            <span class="rounded bg-blue-50 px-1.5 py-0.5 text-primary"
              >AI建议 3 条</span
            >
          </div>
        </div>
        <div
          class="flex-1 overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
        >
          <table class="w-full text-left text-xs">
            <thead class="border-b border-slate-100 bg-slate-50 text-slate-500">
              <tr>
                <th class="p-2.5">练习内容</th>
                <th class="p-2.5">模式</th>
                <th class="p-2.5">题数</th>
                <th class="p-2.5">正确率</th>
                <th class="p-2.5">来源</th>
                <th class="p-2.5">时间</th>
                <th class="p-2.5">AI建议</th>
                <th class="p-2.5 text-right">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr class="transition hover:bg-slate-50">
                <td class="p-2.5 font-medium">Vue3 基础核心</td>
                <td class="p-2.5">
                  <span class="rounded bg-blue-50 px-1.5 py-0.5 text-blue-500"
                    >专项</span
                  >
                </td>
                <td class="p-2.5">10</td>
                <td class="p-2.5 font-bold text-green-500">90%</td>
                <td class="p-2.5 text-slate-500">笔记#组件通信</td>
                <td class="p-2.5 text-slate-400">10分钟前</td>
                <td class="p-2.5 text-[11px] text-slate-500">可提升到困难题</td>
                <td class="p-2.5 text-right">
                  <button class="text-primary hover:text-blue-600">查看</button>
                </td>
              </tr>
              <tr class="transition hover:bg-slate-50">
                <td class="p-2.5 font-medium">随机抽查</td>
                <td class="p-2.5">
                  <span
                    class="rounded bg-indigo-50 px-1.5 py-0.5 text-indigo-500"
                    >随机</span
                  >
                </td>
                <td class="p-2.5">5</td>
                <td class="p-2.5 font-bold text-orange-500">60%</td>
                <td class="p-2.5 text-slate-500">AI混合题单</td>
                <td class="p-2.5 text-slate-400">昨天</td>
                <td class="p-2.5 text-[11px] text-slate-500">
                  建议先做错题攻坚
                </td>
                <td class="p-2.5 text-right">
                  <button class="text-primary hover:text-blue-600">查看</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-else class="flex h-full min-h-0 flex-col">
      <div class="mb-2 flex items-center gap-2">
        <button
          class="flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-500 transition hover:text-primary"
          @click="showDashboardView"
        >
          <IconifyIcon icon="fa-solid:arrow-left" />
          返回概览
        </button>
        <span class="text-xs text-slate-300">|</span>
        <span class="text-xs font-bold text-slate-700">
          {{
            practiceMode === 'special'
              ? '专项练习模式'
              : practiceMode === 'random'
                ? '随机练习模式'
                : practiceMode === 'wrong'
                  ? '错题攻坚模式'
                  : '新题速递模式'
          }}
        </span>
      </div>
      <div class="min-h-0 flex-1">
        <div class="grid h-full grid-cols-12 gap-4">
          <div
            v-if="practiceMode === 'special'"
            class="col-span-3 flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-card"
          >
            <div
              class="flex flex-col gap-2 border-b border-slate-100 bg-slate-50 p-3"
            >
              <h3 class="font-bold text-slate-800">选择练习范围</h3>
              <input
                type="text"
                placeholder="搜索知识点..."
                class="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-primary focus:outline-none"
              />
            </div>
            <div class="flex-1 overflow-y-auto p-2">
              <BrainTree
                :nodes="knowledgeTreeData"
                mode="quiz"
                :selected-id="selectedNodeId"
                @select="handleTreeSelect"
              />
            </div>
          </div>
          <div
            class="flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-card p-6"
            :class="practiceMode === 'special' ? 'col-span-9' : 'col-span-12'"
          >
            <div
              v-if="practiceMode === 'special' && !selectedNode"
              class="flex h-full flex-col items-center justify-center text-slate-400"
            >
              <IconifyIcon
                icon="lucide:mouse-pointer"
                class="mb-2 text-3xl opacity-50"
              />
              <p class="text-sm">请在左侧选择一个知识点开始专项练习</p>
            </div>
            <div v-else class="flex h-full flex-col">
              <header
                class="mb-6 flex items-center justify-between border-b border-slate-100 pb-4"
              >
                <div>
                  <h2 class="text-xl font-bold text-slate-800">
                    {{ quizTitle }}
                  </h2>
                  <div class="mt-1 text-xs text-slate-500">
                    {{ quizSubtitle }}
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <div class="mr-2 flex rounded-md bg-slate-100 p-1">
                    <button
                      class="px-3 py-1 text-xs font-medium transition"
                      :class="
                        quizMode === 'immediate'
                          ? 'rounded-md bg-white text-primary'
                          : 'text-slate-500 hover:text-slate-700'
                      "
                      @click="setQuizMode('immediate')"
                    >
                      立即判题
                    </button>
                    <button
                      class="px-3 py-1 text-xs font-medium transition"
                      :class="
                        quizMode === 'submit_all'
                          ? 'rounded-md bg-white text-primary'
                          : 'text-slate-500 hover:text-slate-700'
                      "
                      @click="setQuizMode('submit_all')"
                    >
                      整组提交
                    </button>
                  </div>
                  <button
                    v-if="!hasStarted"
                    class="rounded-md bg-primary px-4 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600"
                    @click="startQuizSession"
                  >
                    <IconifyIcon icon="lucide:play" class="mr-1" />
                    开始练习
                  </button>
                </div>
              </header>

              <div class="flex-1 overflow-y-auto pr-2">
                <div
                  v-if="!hasStarted && practiceMode === 'special'"
                  class="mb-6 grid grid-cols-3 gap-4"
                >
                  <div
                    class="relative cursor-pointer overflow-hidden rounded-md border border-primary bg-blue-50 p-4"
                    @click="
                      setQuizMode('immediate');
                      startQuizSession();
                    "
                  >
                    <div class="absolute right-2 top-2 text-primary">
                      <IconifyIcon icon="lucide:check-circle-2" />
                    </div>
                    <h4 class="mb-1 font-bold text-primary">顺序练习</h4>
                    <p class="text-xs text-slate-600">按顺序逐一攻克题目</p>
                  </div>
                  <div
                    class="cursor-pointer rounded-md border border-slate-200 p-4 transition hover:border-primary hover:bg-slate-50"
                    @click="
                      setQuizMode('submit_all');
                      startQuizSession();
                    "
                  >
                    <h4 class="mb-1 font-bold text-slate-700">模拟考试</h4>
                    <p class="text-xs text-slate-500">全卷做完统一提交</p>
                  </div>
                  <div
                    class="cursor-pointer rounded-md border border-slate-200 p-4 transition hover:border-primary hover:bg-slate-50"
                  >
                    <h4 class="mb-1 font-bold text-slate-700">背题模式</h4>
                    <p class="text-xs text-slate-500">直接查看答案和解析</p>
                  </div>
                </div>

                <div
                  v-if="
                    !hasStarted && practiceMode === 'special' && selectedNode
                  "
                  class="space-y-3"
                >
                  <h3 class="text-sm font-bold text-slate-800">题目预览</h3>
                  <div class="space-y-3">
                    <div
                      v-for="item in previewQuestions"
                      :key="item.title"
                      class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:bg-white"
                    >
                      <div class="flex items-start gap-3">
                        <span
                          class="rounded px-2 py-0.5 text-xs font-bold"
                          :class="
                            item.type === '单选'
                              ? 'bg-blue-100 text-primary'
                              : item.type === '多选'
                                ? 'bg-purple-100 text-purple-600'
                                : 'bg-orange-100 text-orange-600'
                          "
                        >
                          {{ item.type }}
                        </span>
                        <div>
                          <div class="mb-1 text-sm font-bold text-slate-700">
                            {{ item.title }}
                          </div>
                          <div class="text-xs text-slate-400">
                            难度: {{ item.diff }} • 错误率: {{ item.error }}
                          </div>
                        </div>
                      </div>
                      <IconifyIcon
                        icon="fa-solid:chevron-right"
                        class="text-slate-300"
                      />
                    </div>
                  </div>
                </div>

                <div
                  v-if="hasStarted && currentQuestion && !showResultView"
                  class="space-y-4"
                >
                  <div class="rounded-xl border border-slate-200 bg-white p-6">
                    <div class="mb-4 flex gap-3">
                      <span
                        class="h-fit rounded bg-blue-50 px-2 py-1 text-xs font-bold text-primary"
                      >
                        {{
                          currentQuestion.type === 'single' ? '单选' : '多选'
                        }}
                      </span>
                      <h3 class="text-lg font-bold text-slate-800">
                        {{ currentQuestion.title }}
                      </h3>
                    </div>
                    <div class="space-y-3">
                      <div
                        v-for="(opt, idx) in currentQuestion.options"
                        :key="opt"
                        class="group relative flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition"
                        :class="[
                          isOptionSelected(currentQuestion.id, idx)
                            ? 'border-primary bg-blue-50'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50',
                          (isSubmitted ||
                            (quizMode === 'immediate' &&
                              isOptionSelected(currentQuestion.id, idx))) &&
                          getCorrectAnswers(currentQuestion).includes(idx)
                            ? 'border-green-500 bg-green-50'
                            : '',
                          isSubmitted &&
                          isOptionSelected(currentQuestion.id, idx) &&
                          !getCorrectAnswers(currentQuestion).includes(idx)
                            ? 'border-red-500 bg-red-50'
                            : '',
                        ]"
                        @click="selectOption(idx)"
                      >
                        <div
                          class="flex h-5 w-5 items-center justify-center rounded-full border text-[10px]"
                          :class="
                            isOptionSelected(currentQuestion.id, idx)
                              ? 'border-primary bg-primary text-white'
                              : 'border-slate-300 text-slate-300'
                          "
                        >
                          <span
                            v-if="isOptionSelected(currentQuestion.id, idx)"
                          >
                            <IconifyIcon icon="lucide:check" class="text-xs" />
                          </span>
                          <span v-else>{{
                            String.fromCharCode(65 + idx)
                          }}</span>
                        </div>
                        <span class="text-sm text-slate-700">{{ opt }}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    v-if="
                      isSubmitted ||
                      (quizMode === 'immediate' &&
                        userAnswers[currentQuestion.id] !== undefined)
                    "
                    class="rounded-xl border border-slate-100 bg-slate-50 p-5"
                  >
                    <h4
                      class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800"
                    >
                      <IconifyIcon
                        icon="lucide:lightbulb"
                        class="text-yellow-500"
                      />
                      解析
                    </h4>
                    <p class="text-sm leading-relaxed text-slate-600">
                      {{ currentQuestion.explain }}
                    </p>
                  </div>

                  <div
                    class="flex items-center justify-between border-t border-slate-100 pt-4"
                  >
                    <button
                      class="flex items-center gap-1 px-3 py-1 text-slate-500 transition hover:text-primary disabled:opacity-30"
                      :disabled="currentIndex === 0"
                      @click="prevQuestion"
                    >
                      <IconifyIcon icon="lucide:arrow-left" />
                      上一题
                    </button>
                    <div class="flex gap-1">
                      <div
                        v-for="(_, idx) in questions"
                        :key="idx"
                        class="h-2 w-2 rounded-full transition"
                        :class="
                          idx === currentIndex
                            ? 'scale-125 bg-primary'
                            : hasAnswer(idx)
                              ? 'bg-blue-300'
                              : 'bg-slate-200'
                        "
                      ></div>
                    </div>
                    <div class="flex gap-2">
                      <button
                        v-if="isSubmitted"
                        class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                        @click="returnToResult"
                      >
                        <IconifyIcon
                          icon="lucide:clipboard-list"
                          class="mr-1"
                        />
                        答题卡
                      </button>
                      <button
                        v-if="currentIndex === questions.length - 1"
                        class="rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600"
                        @click="isSubmitted ? returnToResult() : submitQuiz()"
                      >
                        <IconifyIcon icon="lucide:flag" class="mr-1" />
                        {{ isSubmitted ? '完成' : '交卷' }}
                      </button>
                      <button
                        v-else
                        class="rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600"
                        @click="nextQuestion"
                      >
                        下一题
                        <IconifyIcon icon="lucide:arrow-right" class="ml-1" />
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  v-if="isSubmitted && showResultView && questions.length > 0"
                  class="flex flex-col items-center justify-center"
                >
                  <div
                    class="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-blue-50 text-4xl text-primary"
                  >
                    <IconifyIcon icon="lucide:trophy" />
                  </div>
                  <h2 class="mb-2 text-2xl font-bold text-slate-800">
                    练习完成!
                  </h2>
                  <div class="mb-6 text-4xl font-bold text-primary">
                    {{ scoreState.score }}
                  </div>
                  <div class="mb-8 flex gap-8 text-sm text-slate-600">
                    <div class="text-center">
                      <div class="text-lg font-bold text-slate-800">
                        {{ scoreState.total }}
                      </div>
                      <div>总题数</div>
                    </div>
                    <div class="text-center">
                      <div class="text-lg font-bold text-green-500">
                        {{ scoreState.correctCount }}
                      </div>
                      <div>正确</div>
                    </div>
                    <div class="text-center">
                      <div class="text-lg font-bold text-red-500">
                        {{ scoreState.wrongCount }}
                      </div>
                      <div>错误</div>
                    </div>
                  </div>
                  <div
                    class="mb-6 w-full max-w-md rounded-md border border-slate-100 bg-white p-4"
                  >
                    <h3 class="mb-3 text-left text-sm font-bold text-slate-700">
                      答题卡
                    </h3>
                    <div class="grid grid-cols-8 gap-2">
                      <div
                        v-for="(item, idx) in questions"
                        :key="item.id"
                        class="flex h-10 cursor-pointer items-center justify-center rounded-lg border text-sm font-bold transition hover:opacity-80"
                        :class="[
                          (() => {
                            const answer = userAnswers[item.id];
                            if (answer === undefined)
                              return 'border-slate-200 bg-slate-100 text-slate-400';
                            return isAnswerCorrect(item, answer)
                              ? 'border-green-200 bg-green-100 text-green-600'
                              : 'border-red-200 bg-red-100 text-red-600';
                          })(),
                        ]"
                        @click="reviewQuestion(idx)"
                      >
                        {{ idx + 1 }}
                      </div>
                    </div>
                  </div>
                  <div class="flex gap-4">
                    <button
                      class="rounded-md border border-slate-200 px-6 py-2 font-medium text-slate-600 transition hover:bg-slate-50"
                      @click="showDashboardView"
                    >
                      返回概览
                    </button>
                    <button
                      class="rounded-md bg-primary px-6 py-2 font-medium text-white transition hover:bg-blue-600"
                      @click="restartQuiz"
                    >
                      再来一组
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
