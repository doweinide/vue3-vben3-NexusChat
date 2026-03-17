<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import BottomTabBar from '../../components/BottomTabBar.vue';
import VbenIcon from '../../components/VbenIcon.vue';

type Question = {
  correct: string;
  id: number;
  options: string[];
  title: string;
  type: string;
};

// TODO: 转移到 store
const questions = ref<Question[]>([
  {
    id: 1,
    title: 'HTML5 中哪个标签用于定义导航链接？',
    type: '单选题',
    options: ['A. <nav>', 'B. <header>', 'C. <footer>', 'D. <section>'],
    correct: 'A',
  },
  {
    id: 2,
    title: 'CSS3 中 flex-direction 的默认值是？',
    type: '单选题',
    options: ['A. column', 'B. row', 'C. row-reverse', 'D. column-reverse'],
    correct: 'B',
  },
  {
    id: 3,
    title: 'ES6 中用于声明常量的关键字是？',
    type: '单选题',
    options: ['A. var', 'B. let', 'C. const', 'D. final'],
    correct: 'C',
  },
]);

const idx = ref(0);
const answers = ref<Record<number, string>>({});
const showOverview = ref(false);
const router = useRouter();

const current = computed<Question | undefined>(
  () => questions.value[idx.value],
);

function back(): void {
  router.push('/');
}

function selectOption(qId: number, key: string): void {
  answers.value = { ...answers.value, [qId]: key };
}

function prev(): void {
  if (idx.value > 0) idx.value -= 1;
}

function nextOrSubmit(): void {
  if (idx.value < questions.value.length - 1) {
    idx.value += 1;
  } else {
    showOverview.value = true;
  }
}

function score(): number {
  const total = questions.value.length;
  let correct = 0;
  for (const q of questions.value) {
    if (answers.value[q.id] === q.correct) correct += 1;
  }
  return Math.round((correct / total) * 100);
}
</script>

<template>
  <div class="relative flex h-full flex-col">
    <header
      class="flex h-12 items-center justify-between border-b border-gray-200 px-4"
    >
      <VbenIcon
        icon="mdi:arrow-left"
        class="cursor-pointer text-[16px] text-[#4b5563]"
        @click="back"
      />
      <h1 class="max-w-[150px] truncate text-[16px] text-[#1f2937]">做题中</h1>
      <span class="w-10 text-right text-[12px] text-[#6b7280]"
        >{{ idx + 1 }}/{{ questions.length }}</span
      >
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div
        v-if="!showOverview"
        class="rounded-xl border border-gray-100 bg-white p-4"
      >
        <div class="mb-4 flex items-start justify-between">
          <span
            class="rounded bg-blue-100 px-2 py-0.5 text-[12px] text-[#1890ff]"
            >{{ current?.type }}</span
          >
        </div>
        <h3 class="mb-4 text-[14px] leading-relaxed text-[#111827]">
          {{ current?.title }}
        </h3>
        <div class="space-y-2">
          <div
            v-for="(opt, i) in current?.options || []"
            :key="i"
            class="flex cursor-pointer items-center gap-3 rounded-lg border p-3"
            :class="
              current && answers[current.id] === opt.charAt(0)
                ? 'border-[#bfdbfe] bg-[#eff6ff]'
                : 'border-gray-100'
            "
            @click="current && selectOption(current.id, opt.charAt(0))"
          >
            <div
              class="flex h-5 w-5 items-center justify-center rounded-full text-[12px]"
              :class="
                current && answers[current.id] === opt.charAt(0)
                  ? 'bg-[#1890ff] text-white'
                  : 'border border-gray-300 text-[#9ca3af]'
              "
            >
              {{
                current && answers[current.id] === opt.charAt(0)
                  ? '✓'
                  : String.fromCharCode(65 + i)
              }}
            </div>
            <div class="text-[12px] text-[#374151]">{{ opt }}</div>
          </div>
        </div>
      </div>

      <div
        v-else
        class="rounded-xl border border-gray-100 bg-white p-6 text-center"
      >
        <div class="mb-2 text-[12px] text-[#6b7280]">本次得分</div>
        <div class="mb-2 text-[32px] text-[#1890ff]">{{ score() }}</div>
        <div class="text-[12px] text-[#9ca3af]">
          共 {{ questions.length }} 题
        </div>
        <div class="mt-6 flex gap-3">
          <button
            class="flex-1 rounded-lg bg-gray-200 py-2.5 text-[12px] text-[#374151]"
            @click="
              showOverview = false;
              idx = 0;
              answers = {} as any;
            "
          >
            再来一组
          </button>
          <button
            class="flex-1 rounded-lg bg-[#1890ff] py-2.5 text-[12px] text-white"
            @click="back"
          >
            返回首页
          </button>
        </div>
      </div>
    </main>

    <div
      class="fixed bottom-0 left-0 right-0 mx-auto flex max-w-md items-center justify-between border-t border-gray-100 bg-white p-3"
    >
      <button
        class="px-4 py-2 text-[12px] text-[#6b7280]"
        :disabled="idx === 0"
        @click="prev"
      >
        上一题
      </button>
      <button
        class="rounded-lg bg-[#1890ff] px-6 py-2 text-[12px] text-white"
        @click="nextOrSubmit"
      >
        {{ idx < questions.length - 1 ? '下一题' : '提交试卷' }}
      </button>
    </div>

    <BottomTabBar active="home" />
  </div>
</template>
