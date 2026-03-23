<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { storeToRefs } from 'pinia';

import KnowledgeTreeModal from '../../components/KnowledgeTreeModal.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import { useHomeDataStore } from '../../stores/home';
import { useTreeDataStore } from '../../stores/knowledge';

const router = useRouter();
const homeDataStore = useHomeDataStore();
const { stats, lastPractice, quickActions } = storeToRefs(homeDataStore);
const treeDataStore = useTreeDataStore();
const { tree: knowledgeTree } = storeToRefs(treeDataStore);

const showTreeModal = ref(false);

// Greeting based on time
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return '夜深了，注意休息';
  if (hour < 12) return '早上好，学习者';
  if (hour < 14) return '中午好';
  if (hour < 19) return '下午好，继续加油';
  return '晚上好，学习者';
});

function goto(path: RouteLocationRaw): void {
  router.push(path);
}

function openTree(): void {
  showTreeModal.value = true;
}

function closeTree(): void {
  showTreeModal.value = false;
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#f8fafc] font-sans">
    <!-- Header with Gradient & Abstract Shapes -->
    <header
      class="relative overflow-hidden bg-gradient-to-br from-[#2563eb] to-[#4f46e5] px-5 pb-8 pt-8 text-white"
    >
      <!-- Decorative circles -->
      <div
        class="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl"
      ></div>
      <div
        class="absolute -bottom-10 -left-10 h-24 w-24 rounded-full bg-white/10 blur-xl"
      ></div>

      <div class="relative z-10 flex items-center justify-between">
        <div>
          <div class="mb-1 flex items-center gap-1.5">
            <VbenIcon
              icon="solar:stars-minimalistic-bold"
              class="text-[14px] text-yellow-300"
            />
            <span class="text-[12px] font-medium text-blue-100">{{
              greeting
            }}</span>
          </div>
          <h1
            class="text-[22px] font-[800] tracking-tight text-white drop-shadow-sm"
          >
            智库 AI
          </h1>
        </div>
        <div
          class="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-transform active:scale-95"
          @click="goto('/center')"
        >
          <VbenIcon icon="mdi:bell-outline" class="text-[18px] text-white" />
          <!-- Red dot indicator -->
          <span
            class="absolute right-2 top-2 h-1.5 w-1.5 rounded-full border border-[#3b82f6] bg-red-500"
          ></span>
        </div>
      </div>
    </header>

    <main class="relative -mt-4 flex-1 space-y-5 overflow-y-auto px-4 pb-20">
      <!-- Section 1: AI Quick Actions (Glassmorphism Cards) -->
      <div class="grid grid-cols-4 gap-2">
        <div
          v-for="(action, index) in quickActions"
          :key="index"
          class="group relative flex cursor-pointer flex-col items-center overflow-hidden rounded-[18px] border border-slate-100 bg-white p-3 shadow-[0_2px_15px_-4px_rgba(0,0,0,0.05)] transition-all active:scale-[0.96]"
          @click="goto(action.path)"
        >
          <!-- Subtle background tint -->
          <div
            class="absolute -right-2 -top-2 h-12 w-12 rounded-full opacity-20 blur-xl"
            :class="action.bg.replace('bg-', 'bg-').replace('50', '400')"
          ></div>

          <div
            class="mb-2 flex h-11 w-11 items-center justify-center rounded-[12px]"
            :class="[action.bg, action.color]"
          >
            <VbenIcon :icon="action.icon" class="text-[22px]" />
          </div>
          <div class="text-center">
            <div class="text-[12px] font-[700] text-slate-800">
              {{ action.title }}
            </div>
          </div>
        </div>
      </div>

      <!-- Section 2: Learning Stats -->
      <div
        class="rounded-[24px] border border-slate-100 bg-white p-5 shadow-[0_2px_15px_-4px_rgba(0,0,0,0.04)]"
      >
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-[16px] font-[800] text-slate-800">学习概览</h3>
          <span
            class="flex cursor-pointer items-center text-[12px] font-[600] text-blue-500"
            @click="goto('/center/statistics')"
          >
            查看详情 <VbenIcon icon="mdi:chevron-right" class="text-[16px]" />
          </span>
        </div>
        <div class="grid grid-cols-4 divide-x divide-slate-100/80">
          <div
            class="flex cursor-pointer flex-col items-center justify-center px-1 transition-opacity active:opacity-70"
            @click="goto('/center/wrong-book')"
          >
            <div class="text-[20px] font-[800] leading-none text-orange-500">
              {{ stats.pendingReview }}
            </div>
            <div class="mt-2 text-[11px] font-[600] text-slate-500">待复习</div>
          </div>
          <div class="flex flex-col items-center justify-center px-1">
            <div class="text-[20px] font-[800] leading-none text-blue-500">
              {{ stats.masteryRate }}<span class="text-[12px]">%</span>
            </div>
            <div class="mt-2 text-[11px] font-[600] text-slate-500">掌握率</div>
          </div>
          <div class="flex flex-col items-center justify-center px-1">
            <div class="text-[20px] font-[800] leading-none text-emerald-500">
              {{ stats.learnedToday }}
            </div>
            <div class="mt-2 text-[11px] font-[600] text-slate-500">
              今日新学
            </div>
          </div>
          <div class="flex flex-col items-center justify-center px-1">
            <div class="text-[20px] font-[800] leading-none text-purple-500">
              {{ stats.streakDays }}
            </div>
            <div class="mt-2 text-[11px] font-[600] text-slate-500">
              连续打卡
            </div>
          </div>
        </div>
      </div>

      <!-- Section 3: Recent Practice -->
      <div>
        <div class="mb-3 flex items-center justify-between px-1">
          <h3 class="text-[16px] font-[800] text-slate-800">继续学习</h3>
        </div>

        <div
          class="group relative cursor-pointer overflow-hidden rounded-[24px] bg-slate-800 p-5 shadow-lg transition-transform active:scale-[0.98]"
          @click="goto('/quiz')"
        >
          <!-- Modern tech pattern background -->
          <div
            class="absolute inset-0 opacity-10"
            style="
              background-image: radial-gradient(#fff 1px, transparent 1px);
              background-size: 16px 16px;
            "
          ></div>
          <!-- Glow effect -->
          <div
            class="absolute -right-10 top-0 h-32 w-32 rounded-full bg-blue-500/30 blur-2xl"
          ></div>

          <div class="relative z-10 flex items-center justify-between">
            <div class="flex-1 pr-4">
              <div class="mb-3 flex items-center gap-2.5">
                <span
                  class="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md"
                  >进行中</span
                >
                <span class="text-[11px] text-slate-300"
                  >{{ lastPractice.time }} 更新</span
                >
              </div>
              <h3
                class="mb-3.5 text-[18px] font-[800] leading-tight tracking-wide text-white"
              >
                {{ lastPractice.title }}
              </h3>

              <!-- Progress bar -->
              <div
                class="mb-2 h-2 w-full overflow-hidden rounded-full bg-slate-600/80"
              >
                <div
                  class="h-full rounded-full bg-gradient-to-r from-blue-400 to-emerald-400 transition-all duration-1000 ease-out"
                  :style="{
                    width: `${(lastPractice.completed / lastPractice.total) * 100}%`,
                  }"
                ></div>
              </div>
              <div
                class="flex items-center justify-between text-[11px] font-medium text-slate-300"
              >
                <span
                  >进度 {{ lastPractice.completed }}/{{
                    lastPractice.total
                  }}</span
                >
                <span
                  >正确率
                  <strong class="text-white"
                    >{{ lastPractice.accuracy }}%</strong
                  ></span
                >
              </div>
            </div>

            <div
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-slate-800 shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-transform group-active:scale-90"
            >
              <VbenIcon icon="solar:play-bold" class="ml-0.5 text-[24px]" />
            </div>
          </div>
        </div>
      </div>

      <!-- Section 4: Knowledge System -->
      <div>
        <div class="mb-3 flex items-center justify-between px-1">
          <h3 class="text-[16px] font-[800] text-slate-800">知识网络</h3>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div
            class="flex cursor-pointer items-center gap-3 rounded-[20px] border border-slate-100 bg-white p-3 shadow-[0_2px_15px_-4px_rgba(0,0,0,0.04)] transition-colors active:bg-slate-50"
            @click="openTree"
          >
            <div
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-blue-50 text-blue-500"
            >
              <VbenIcon
                icon="solar:branching-paths-up-bold-duotone"
                class="text-[24px]"
              />
            </div>
            <div class="overflow-hidden">
              <div class="truncate text-[14px] font-[800] text-slate-800">
                体系管理
              </div>
              <div class="mt-1 truncate text-[11px] font-[500] text-slate-400">
                结构化知识树
              </div>
            </div>
          </div>

          <div
            class="flex cursor-pointer items-center gap-3 rounded-[20px] border border-slate-100 bg-white p-3 shadow-[0_2px_15px_-4px_rgba(0,0,0,0.04)] transition-colors active:bg-slate-50"
            @click="goto('/quiz?mode=random')"
          >
            <div
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-emerald-50 text-emerald-500"
            >
              <VbenIcon icon="solar:shuffle-bold-duotone" class="text-[24px]" />
            </div>
            <div class="overflow-hidden">
              <div class="truncate text-[14px] font-[800] text-slate-800">
                随机抽查
              </div>
              <div class="mt-1 truncate text-[11px] font-[500] text-slate-400">
                打破记忆错觉
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 5: Daily Recommendation / Challenge -->
      <div>
        <div class="mb-3 flex items-center justify-between px-1">
          <h3 class="text-[16px] font-[800] text-slate-800">每日挑战</h3>
        </div>

        <div
          class="flex cursor-pointer items-center justify-between rounded-[20px] border border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50 p-4 shadow-[0_2px_15px_-4px_rgba(245,158,11,0.15)] transition-transform active:scale-[0.98]"
          @click="goto('/quiz?mode=challenge')"
        >
          <div class="flex items-center gap-3">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-[14px] bg-orange-500 text-white shadow-sm"
            >
              <VbenIcon icon="solar:cup-star-bold" class="text-[24px]" />
            </div>
            <div>
              <div class="text-[15px] font-[800] text-slate-800">
                攻克易错题
              </div>
              <div class="mt-0.5 text-[12px] font-[500] text-orange-600">
                根据遗忘曲线为您智能推荐
              </div>
            </div>
          </div>
          <VbenIcon
            icon="solar:alt-arrow-right-linear"
            class="text-[20px] text-orange-400"
          />
        </div>
      </div>

      <!-- Manual Input Action -->
      <div class="pb-6 pt-2">
        <div
          class="flex cursor-pointer items-center justify-center gap-2 rounded-[18px] border border-slate-100 bg-white py-3.5 text-slate-500 shadow-sm transition-colors active:bg-slate-50"
          @click="goto({ path: '/knowledge', query: { action: 'addQ' } })"
        >
          <VbenIcon icon="solar:pen-new-square-linear" class="text-[18px]" />
          <span class="text-[14px] font-[600]">手动录入题目</span>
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
