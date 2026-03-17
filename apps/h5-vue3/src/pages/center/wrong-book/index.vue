<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElButton, ElTag } from 'element-plus';

import VbenIcon from '../../../components/VbenIcon.vue';

const router = useRouter();

interface WrongQuestion {
  id: number;
  subject: string;
  date: string;
  question: string;
  wrongAnswer: string;
}

// TODO: 转移到 store
const wrongQuestions = ref<WrongQuestion[]>([
  {
    id: 1,
    subject: '前端基础',
    date: '2026-03-17',
    question: 'HTML5 中哪个标签用于定义导航链接？',
    wrongAnswer: 'B',
  },
  {
    id: 2,
    subject: 'JavaScript',
    date: '2026-03-16',
    question: 'ES6 中用于声明常量的关键字是？',
    wrongAnswer: 'A',
  },
  {
    id: 3,
    subject: 'Vue3',
    date: '2026-03-15',
    question: 'Vue3 中用于创建响应式对象的 API 是？',
    wrongAnswer: 'C',
  },
  {
    id: 4,
    subject: 'CSS3',
    date: '2026-03-14',
    question: 'CSS3 中用于实现弹性布局的属性是？',
    wrongAnswer: 'D',
  },
]);

function handleBack(): void {
  router.back();
}

function handleReview(id: number): void {
  // eslint-disable-next-line no-console
  console.log('Review question:', id);
  // TODO: 跳转到题目详情页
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
      <h1 class="text-[18px] font-bold text-[#1f2937]">错题本</h1>
      <div class="w-12"></div>
    </header>

    <main class="flex-1 space-y-3 overflow-y-auto p-4">
      <div
        v-for="item in wrongQuestions"
        :key="item.id"
        class="rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm transition-all active:scale-95"
      >
        <div class="mb-2 flex items-center justify-between">
          <ElTag type="danger" size="small" effect="light" round>
            {{ item.subject }}
          </ElTag>
          <span class="text-[12px] text-[#9ca3af]">{{ item.date }}</span>
        </div>
        <h4 class="mb-3 text-[15px] font-medium leading-relaxed text-[#374151]">
          {{ item.question }}
        </h4>
        <div
          class="flex items-center justify-between border-t border-gray-50 pt-3"
        >
          <span class="text-[13px] text-[#ef4444]">
            错误选项: <span class="font-bold">{{ item.wrongAnswer }}</span>
          </span>
          <ElButton
            type="primary"
            link
            size="small"
            @click="handleReview(item.id)"
          >
            去复习
          </ElButton>
        </div>
      </div>

      <div
        v-if="wrongQuestions.length === 0"
        class="flex flex-col items-center justify-center py-20 text-[#9ca3af]"
      >
        <VbenIcon icon="mdi:book-open-page-variant" class="mb-2 text-[48px]" />
        <span class="text-[14px]">暂无错题记录</span>
      </div>
    </main>
  </div>
</template>
