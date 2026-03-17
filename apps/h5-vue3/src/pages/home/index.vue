<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import BottomTabBar from '../../components/BottomTabBar.vue';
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

function goto(path: string): void {
  router.push(path);
}

function startRandomQuiz(): void {
  router.push('/quiz');
}

function startReview(): void {
  // no-op
}

function continueLastQuiz(): void {
  // no-op
}

function openTree(): void {
  showTreeModal.value = true;
}

function closeTree(): void {
  showTreeModal.value = false;
}
</script>

<template>
  <div class="relative flex h-full flex-col">
    <header class="flex items-center justify-between px-5 pb-2 pt-6">
      <div>
        <h1 class="text-[18px] tracking-tight text-[#111827]">智库 AI</h1>
        <p class="text-[12px] text-[#9ca3af]">构建你的第二大脑</p>
      </div>
      <div
        class="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-[#6b7280]"
      >
        <VbenIcon icon="mdi:bell-outline" class="text-[14px]" />
      </div>
    </header>

    <main class="flex-1 overflow-y-auto p-5 pb-24">
      <HeroCard
        title="笔记生成题库"
        subtitle="AI 自动分析，一键生成复习题"
        primary-text="新建笔记"
        @primary="goto('/note?action=create')"
        @secondary="goto('/note')"
      />

      <div class="mb-6 grid grid-cols-2 gap-4">
        <div
          class="flex cursor-pointer items-center gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4"
          @click="startReview"
        >
          <div
            class="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-[#f97316]"
          >
            <VbenIcon icon="mdi:history" class="text-[16px]" />
          </div>
          <div>
            <div class="text-[16px] leading-none text-[#1f2937]">
              {{ stats.pendingReview }}
            </div>
            <div class="mt-1 text-[12px] text-[#6b7280]">待复习</div>
          </div>
        </div>
        <div
          class="flex items-center gap-3 rounded-xl border border-purple-100 bg-purple-50 p-4"
        >
          <div
            class="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-[#8b5cf6]"
          >
            <VbenIcon icon="mdi:brain" class="text-[16px]" />
          </div>
          <div>
            <div class="text-[16px] leading-none text-[#1f2937]">
              {{ stats.masteryRate }}%
            </div>
            <div class="mt-1 text-[12px] text-[#6b7280]">掌握率</div>
          </div>
        </div>
      </div>

      <div class="mb-6">
        <div
          class="relative cursor-pointer overflow-hidden rounded-2xl bg-[#10b981] p-4 text-white"
          @click="continueLastQuiz"
        >
          <div class="flex items-center justify-between">
            <div>
              <div class="mb-1 flex items-center gap-2">
                <span class="rounded bg-white/20 px-2 py-0.5 text-[10px]"
                  >最近练习</span
                >
                <span class="text-[12px] text-[#d1fae5]"
                  >上次练习到 {{ lastPractice.time }}</span
                >
              </div>
              <h3 class="text-[16px]">{{ lastPractice.title }}</h3>
              <p class="mt-1 text-[12px] text-[#d1fae5]">
                已完成 {{ lastPractice.progress }} • 正确率
                {{ lastPractice.accuracy }}%
              </p>
            </div>
            <div
              class="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#059669]"
            >
              <VbenIcon icon="mdi:play" class="text-[18px]" />
            </div>
          </div>
        </div>
      </div>

      <div class="mb-6">
        <div class="mb-3 flex items-center justify-between px-1">
          <h3 class="text-[14px] text-[#1f2937]">知识体系</h3>
          <span
            class="cursor-pointer text-[12px] text-[#9ca3af]"
            @click="goto('/knowledge')"
            >管理 ></span
          >
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div
            class="flex h-24 cursor-pointer flex-col justify-between rounded-xl border border-gray-100 bg-gray-50 p-4"
            @click="openTree"
          >
            <VbenIcon
              icon="mdi:source-branch"
              class="text-[18px] text-[#10b981]"
            />
            <div>
              <div class="text-[12px] text-[#1f2937]">知识树</div>
              <div class="text-[10px] text-[#9ca3af]">结构化学习</div>
            </div>
          </div>
          <div
            class="flex h-24 cursor-pointer flex-col justify-between rounded-xl border border-gray-100 bg-gray-50 p-4"
            @click="startRandomQuiz"
          >
            <VbenIcon
              icon="mdi:shuffle-variant"
              class="text-[18px] text-[#3b82f6]"
            />
            <div>
              <div class="text-[12px] text-[#1f2937]">随机练习</div>
              <div class="text-[10px] text-[#9ca3af]">碎片化巩固</div>
            </div>
          </div>
        </div>
      </div>

      <div class="border-t border-gray-100 pt-6">
        <div
          class="flex cursor-pointer items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-4"
          @click="
            goto({ path: '/knowledge', query: { action: 'addQ' } } as any)
          "
        >
          <div class="flex items-center gap-3">
            <div
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#6b7280] shadow-sm"
            >
              <VbenIcon icon="mdi:pencil-outline" class="text-[14px]" />
            </div>
            <span class="text-[12px] text-[#4b5563]">手动录入题目</span>
          </div>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[12px] text-[#d1d5db]"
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

    <BottomTabBar active="home" />
  </div>
</template>
