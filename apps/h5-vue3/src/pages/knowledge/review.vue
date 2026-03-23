<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { storeToRefs } from 'pinia';

import ModernHeader from '../../components/ModernHeader.vue';
import Pagination from '../../components/Pagination.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import { useReviewDataStore } from '../../stores/knowledge';

const router = useRouter();
const route = useRoute();

const title = (route.query.title as string) || '题目列表';
const keyword = ref('');
const currentPage = ref(1);
const pageSize = ref(10);

const reviewDataStore = useReviewDataStore();
const { allQuestions } = storeToRefs(reviewDataStore);

const filteredQuestions = computed(() => {
  if (!keyword.value) return allQuestions.value;
  return allQuestions.value.filter((q) =>
    q.content.toLowerCase().includes(keyword.value.toLowerCase()),
  );
});

const displayQuestions = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredQuestions.value.slice(start, end);
});

const total = computed(() => filteredQuestions.value.length);

function back(): void {
  router.back();
}

function toEdit(id: number): void {
  router.push(`/knowledge/edit?id=${id}`);
}

function onPageChange(page: number, size: number): void {
  currentPage.value = page;
  pageSize.value = size;
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#F2F2F7] font-sans">
    <!-- Top Background Decoration -->
    <div
      class="pointer-events-none absolute left-0 right-0 top-0 h-[200px] overflow-hidden"
    >
      <div
        class="absolute -left-1/4 -top-1/4 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-blue-300/30 to-purple-300/30 blur-[60px]"
      ></div>
      <div
        class="absolute -right-1/4 top-0 h-[250px] w-[250px] rounded-full bg-gradient-to-bl from-emerald-300/20 to-teal-300/20 blur-[50px]"
      ></div>
      <div
        class="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#F2F2F7] to-transparent"
      ></div>
    </div>

    <!-- Modern Header -->
    <ModernHeader :title="title" @back="back">
      <template #right>
        <div
          class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-500/90 text-white shadow-sm ring-1 ring-black/[0.03] backdrop-blur-md transition-transform active:scale-95"
          @click="router.push('/knowledge/edit')"
        >
          <VbenIcon icon="solar:add-circle-bold" class="text-[20px]" />
        </div>
      </template>
    </ModernHeader>

    <div class="relative z-10 px-4 py-3">
      <div class="relative">
        <div
          class="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-4"
        >
          <VbenIcon
            icon="solar:magnifer-linear"
            class="text-[18px] text-slate-400"
          />
        </div>
        <el-input
          v-model="keyword"
          placeholder="搜索题目内容..."
          clearable
          class="custom-search-input !h-12 w-full"
        />
      </div>
    </div>

    <main class="relative z-10 flex-1 overflow-y-auto px-4 pb-4">
      <div v-if="displayQuestions.length > 0" class="space-y-3">
        <div
          v-for="(q, index) in displayQuestions"
          :key="q.id"
          class="group cursor-pointer overflow-hidden rounded-[20px] bg-white p-4 shadow-[0_2px_15px_rgb(0,0,0,0.03)] ring-1 ring-black/[0.02] transition-all active:scale-[0.98] active:bg-slate-50/50"
          @click="toEdit(q.id)"
        >
          <div class="mb-3 flex items-start gap-3">
            <span
              class="mt-0.5 shrink-0 rounded-[6px] bg-blue-50/80 px-2 py-0.5 text-[11px] font-[600] text-blue-600"
            >
              {{ q.type }}
            </span>
            <h3
              class="line-clamp-2 text-[15px] font-[600] leading-relaxed tracking-tight text-slate-800"
            >
              {{ (currentPage - 1) * pageSize + index + 1 }}. {{ q.content }}
            </h3>
          </div>

          <div class="flex items-center justify-between pt-1">
            <div class="flex gap-4">
              <span
                class="flex items-center gap-1.5 text-[12px] font-medium text-emerald-500"
              >
                <VbenIcon
                  icon="solar:target-bold-duotone"
                  class="text-[14px]"
                />
                正确率 {{ q.accuracy }}%
              </span>
              <span
                class="flex items-center gap-1.5 text-[12px] font-medium text-blue-500"
              >
                <VbenIcon
                  icon="solar:pen-new-square-bold-duotone"
                  class="text-[14px]"
                />
                {{ q.count }} 次
              </span>
            </div>
            <span
              class="flex items-center gap-1.5 text-[11px] font-medium text-slate-400"
            >
              <VbenIcon
                icon="solar:clock-circle-bold-duotone"
                class="text-[14px]"
              />
              {{ q.lastTime }}
            </span>
          </div>
        </div>
      </div>
      <div
        v-else
        class="flex h-full flex-col items-center justify-center pb-20 text-slate-400"
      >
        <VbenIcon
          icon="solar:clipboard-remove-linear"
          class="mb-3 text-[48px] opacity-50"
        />
        <span class="text-[14px] font-medium">暂无匹配题目</span>
      </div>
    </main>

    <div
      class="pb-safe relative z-10 shrink-0 border-t border-slate-100/60 bg-white/60 backdrop-blur-xl"
    >
      <Pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        @change="onPageChange"
        class="py-2"
      />
    </div>
  </div>
</template>

<style scoped>
/* 自定义搜索输入框样式 */
:deep(.custom-search-input .el-input__wrapper) {
  padding-left: 40px;
  background-color: rgb(255 255 255 / 80%) !important;
  border-radius: 16px !important;
  box-shadow: 0 2px 10px rgb(0 0 0 / 2%) !important;
  backdrop-filter: blur(12px);
}

:deep(.custom-search-input .el-input__wrapper.is-focus) {
  box-shadow:
    0 0 0 1px #3b82f6,
    0 2px 10px rgb(0 0 0 / 2%) !important;
}

:deep(.custom-search-input .el-input__inner) {
  font-weight: 500;
  color: #1e293b;
}

:deep(.custom-search-input .el-input__inner::placeholder) {
  color: #94a3b8;
}
</style>
