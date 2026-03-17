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
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm"
    >
      <VbenIcon
        icon="mdi:arrow-left"
        class="cursor-pointer text-[20px] text-[#4b5563]"
        @click="back"
      />
      <h1 class="max-w-[150px] truncate text-[18px] font-bold text-[#1f2937]">
        做题中
      </h1>
      <span class="w-10 text-right text-[14px] font-medium text-[#6b7280]"
        >{{ idx + 1 }}/{{ questions.length }}</span
      >
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div
        v-if="!showOverview"
        class="rounded-[20px] border border-gray-100 bg-white p-6 shadow-sm"
      >
        <div class="mb-5 flex items-start justify-between">
          <span
            class="rounded-full bg-blue-50 px-3 py-1 text-[12px] font-medium text-[#1890ff]"
            >{{ current?.type }}</span
          >
        </div>
        <h3 class="mb-6 text-[16px] font-medium leading-relaxed text-[#111827]">
          {{ current?.title }}
        </h3>
        <div class="space-y-3">
          <div
            v-for="(opt, i) in current?.options || []"
            :key="i"
            class="flex cursor-pointer items-center gap-4 rounded-[12px] border p-4 transition-all active:scale-[0.99]"
            :class="
              current && answers[current.id] === opt.charAt(0)
                ? 'border-[#bfdbfe] bg-[#eff6ff] shadow-sm'
                : 'border-gray-100 bg-gray-50/50'
            "
            @click="current && selectOption(current.id, opt.charAt(0))"
          >
            <div
              class="flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-bold"
              :class="
                current && answers[current.id] === opt.charAt(0)
                  ? 'bg-[#1890ff] text-white'
                  : 'border border-gray-300 bg-white text-[#9ca3af]'
              "
            >
              {{
                current && answers[current.id] === opt.charAt(0)
                  ? '✓'
                  : String.fromCharCode(65 + i)
              }}
            </div>
            <div class="text-[14px] text-[#374151]">{{ opt }}</div>
          </div>
        </div>
      </div>

      <div
        v-else
        class="rounded-[20px] border border-gray-100 bg-white p-8 text-center shadow-sm"
      >
        <div class="mb-3 text-[14px] text-[#6b7280]">本次得分</div>
        <div class="mb-3 text-[48px] font-bold text-[#1890ff]">
          {{ score() }}
        </div>
        <div class="text-[14px] text-[#9ca3af]">
          共 {{ questions.length }} 题
        </div>
        <div class="mt-8 flex gap-4">
          <el-button
            class="!h-11 flex-1 !rounded-full"
            @click="
              showOverview = false;
              idx = 0;
              answers = {} as any;
            "
          >
            再来一组
          </el-button>
          <el-button
            type="primary"
            class="!h-11 flex-1 !rounded-full"
            @click="back"
          >
            返回首页
          </el-button>
        </div>
      </div>
    </main>

    <div
      class="fixed bottom-0 left-0 right-0 mx-auto flex max-w-md items-center justify-between border-t border-gray-100 bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]"
    >
      <el-button
        link
        :disabled="idx === 0"
        @click="prev"
        class="!text-[#6b7280]"
      >
        上一题
      </el-button>
      <el-button
        type="primary"
        class="!rounded-full px-8"
        @click="nextOrSubmit"
      >
        {{ idx < questions.length - 1 ? '下一题' : '提交试卷' }}
      </el-button>
    </div>

    <BottomTabBar active="home" />
  </div>
</template>
