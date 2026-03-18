<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import KnowledgeTreeModal from '../../components/KnowledgeTreeModal.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import HeroCard from './components/HeroCard.vue';

const router = useRouter();

const showTreeModal = ref(false);

// TODO: 转移到 store
const stats = reactive({
  pendingReview: 15,
  masteryRate: 85,
});

// TODO: 转移到 store
const lastPractice = reactive({
  title: 'Vue3 响应式原理',
  progress: '5/20',
  accuracy: 80,
  time: '15:30',
});

// TODO: 转移到 store
const knowledgeTree = ref([
  { id: 1, title: '前端基础', children: [{ id: 11, title: 'HTML5' }] },
  { id: 2, title: 'JavaScript', children: [{ id: 21, title: 'ES6+' }] },
]);

function goto(path: RouteLocationRaw): void {
  router.push(path);
}

function startRandomQuiz(): void {
  router.push('/quiz');
}

function startReview(): void {
  router.push('/center/wrong-book');
}

function continueLastQuiz(): void {
  router.push('/quiz');
}

function openTree(): void {
  showTreeModal.value = true;
}

function closeTree(): void {
  showTreeModal.value = false;
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header class="flex items-center justify-between px-6 pb-4 pt-8">
      <div>
        <h1 class="text-[20px] font-[700] tracking-tight text-[#111827]">
          智库 AI
        </h1>
        <p class="mt-1 text-[13px] text-[#6b7280]">构建你的第二大脑</p>
      </div>
      <div
        class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#ffffff] text-[#6b7280] shadow-sm transition-transform active:scale-95"
        @click="goto('/center')"
      >
        <VbenIcon icon="mdi:bell-outline" class="text-[18px]" />
      </div>
    </header>

    <main class="flex-1 overflow-y-auto px-5 pb-24">
      <HeroCard
        title="笔记生成题库"
        subtitle="AI 自动分析，一键生成复习题"
        primary-text="新建笔记"
        class="mb-6 rounded-[20px] shadow-md"
        @primary="goto('/note?action=create')"
        @secondary="goto('/note')"
      />

      <div class="mb-6 grid grid-cols-2 gap-4">
        <div
          class="flex cursor-pointer justify-between rounded-[20px] bg-[#ffffff] p-5 shadow-sm transition-transform active:scale-95"
          @click="startReview"
        >
          <div
            class="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-[#f97316]"
          >
            <VbenIcon icon="mdi:history" class="text-[50px]" />
          </div>
          <div>
            <div class="text-[24px] font-[700] leading-none text-[#1f2937]">
              {{ stats.pendingReview }}
            </div>
            <div class="mt-1 text-[13px] text-[#6b7280]">待复习</div>
          </div>
        </div>
        <div
          class="flex cursor-pointer justify-between rounded-[20px] bg-[#ffffff] p-5 shadow-sm transition-transform active:scale-95"
          @click="goto('/center/statistics')"
        >
          <div
            class="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-[#8b5cf6]"
          >
            <VbenIcon icon="mdi:brain" class="text-[50px]" />
          </div>
          <div>
            <div class="text-[24px] font-[700] leading-none text-[#1f2937]">
              {{ stats.masteryRate }}%
            </div>
            <div class="mt-1 text-[13px] text-[#6b7280]">掌握率</div>
          </div>
        </div>
      </div>

      <div class="mb-8">
        <div
          class="relative cursor-pointer overflow-hidden rounded-[24px] bg-gradient-to-r from-[#10b981] to-[#059669] p-5 text-[#ffffff] shadow-lg transition-transform active:scale-[0.98]"
          @click="continueLastQuiz"
        >
          <div class="flex items-center justify-between">
            <div>
              <div class="mb-2 flex items-center gap-2">
                <span
                  class="rounded-full bg-[#ffffff]/20 px-2.5 py-0.5 text-[11px] backdrop-blur-sm"
                  >最近练习</span
                >
                <span class="text-[12px] text-[#d1fae5]"
                  >上次练习到 {{ lastPractice.time }}</span
                >
              </div>
              <h3 class="text-[18px] font-[700]">{{ lastPractice.title }}</h3>
              <p class="mt-1 text-[13px] text-[#d1fae5] opacity-90">
                已完成 {{ lastPractice.progress }} • 正确率
                {{ lastPractice.accuracy }}%
              </p>
            </div>
            <div
              class="flex h-12 w-12 items-center justify-center rounded-full bg-[#ffffff] text-[#059669] shadow-md"
            >
              <VbenIcon icon="mdi:play" class="ml-0.5 text-[24px]" />
            </div>
          </div>
        </div>
      </div>

      <div class="mb-8">
        <div class="mb-4 flex items-center justify-between px-1">
          <h3 class="text-[16px] font-[700] text-[#1f2937]">知识体系</h3>
          <span
            class="flex cursor-pointer items-center text-[13px] text-[#6b7280]"
            @click="goto('/knowledge')"
            >管理 <VbenIcon icon="mdi:chevron-right" class="text-[14px]"
          /></span>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div
            class="group flex h-28 cursor-pointer flex-col justify-between rounded-[20px] bg-[#ffffff] p-5 shadow-sm transition-colors active:bg-gray-50"
            @click="openTree"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#10b981]"
            >
              <VbenIcon icon="mdi:source-branch" class="text-[20px]" />
            </div>
            <div>
              <div class="text-[14px] font-[700] text-[#1f2937]">知识树</div>
              <div class="text-[12px] text-[#9ca3af]">结构化学习</div>
            </div>
          </div>
          <div
            class="group flex h-28 cursor-pointer flex-col justify-between rounded-[20px] bg-[#ffffff] p-5 shadow-sm transition-colors active:bg-gray-50"
            @click="startRandomQuiz"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#3b82f6]"
            >
              <VbenIcon icon="mdi:shuffle-variant" class="text-[20px]" />
            </div>
            <div>
              <div class="text-[14px] font-[700] text-[#1f2937]">随机练习</div>
              <div class="text-[12px] text-[#9ca3af]">碎片化巩固</div>
            </div>
          </div>
        </div>
      </div>

      <div class="pb-4">
        <div
          class="flex cursor-pointer items-center justify-between rounded-[20px] bg-[#ffffff] p-4 shadow-sm transition-colors active:bg-gray-50"
          @click="goto({ path: '/knowledge', query: { action: 'addQ' } })"
        >
          <div class="flex items-center gap-4">
            <div
              class="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-[#4b5563]"
            >
              <VbenIcon icon="mdi:pencil-outline" class="text-[18px]" />
            </div>
            <span class="text-[14px] font-[500] text-[#374151]"
              >手动录入题目</span
            >
          </div>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[16px] text-[#d1d5db]"
          />
        </div>
      </div>
    </main>

    <KnowledgeTreeModal
      v-model:model-value="showTreeModal"
      :nodes="knowledgeTree"
      title="选择知识点"
      mode="select"
      @select="closeTree"
    />
  </div>
</template>
