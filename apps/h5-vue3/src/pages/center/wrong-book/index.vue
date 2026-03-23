<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElInput, ElOption, ElSelect } from 'element-plus';
import { storeToRefs } from 'pinia';

import ModernHeader from '../../../components/ModernHeader.vue';
import Pagination from '../../../components/Pagination.vue';
import VbenIcon from '../../../components/VbenIcon.vue';
import { useActivityDataStore } from '../../../stores/center';

const router = useRouter();

const activityDataStore = useActivityDataStore();
const { wrongQuestions } = storeToRefs(activityDataStore);

const searchQuery = ref('');
const sortBy = ref('dateDesc');
const currentPage = ref(1);
const pageSize = ref(10);

const filteredAndSortedList = computed(() => {
  const list = wrongQuestions.value.filter((item) =>
    item.question.includes(searchQuery.value),
  );

  if (sortBy.value === 'dateDesc') {
    list.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  } else if (sortBy.value === 'dateAsc') {
    list.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }
  return list;
});

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredAndSortedList.value.slice(start, end);
});

function handlePageChange(page: number): void {
  currentPage.value = page;
}

function handleSearch(): void {
  currentPage.value = 1;
}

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
  <div class="relative flex h-full flex-col bg-[#F2F2F7] font-sans">
    <!-- Top Background Decoration -->
    <div
      class="pointer-events-none absolute left-0 right-0 top-0 h-[200px] overflow-hidden"
    >
      <div
        class="absolute -left-1/4 -top-1/4 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-red-300/30 to-orange-300/30 blur-[60px]"
      ></div>
      <div
        class="absolute -right-1/4 top-0 h-[250px] w-[250px] rounded-full bg-gradient-to-bl from-rose-300/20 to-pink-300/20 blur-[50px]"
      ></div>
      <div
        class="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#F2F2F7] to-transparent"
      ></div>
    </div>

    <!-- Modern Header -->
    <ModernHeader title="错题本" @back="handleBack" />

    <div class="relative z-10 shrink-0 px-4 pt-1">
      <div class="mb-3 flex gap-2">
        <ElInput
          v-model="searchQuery"
          placeholder="搜索题目"
          class="flex-1 !rounded-[20px]"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <VbenIcon icon="mdi:magnify" class="text-[#9ca3af]" />
          </template>
        </ElInput>
        <ElSelect
          v-model="sortBy"
          class="w-[90px] !rounded-[20px]"
          @change="handleSearch"
        >
          <ElOption label="最新" value="dateDesc" />
          <ElOption label="最旧" value="dateAsc" />
        </ElSelect>
      </div>
    </div>

    <main class="pb-safe relative z-10 flex-1 overflow-y-auto px-4">
      <div class="space-y-3">
        <div
          v-for="item in paginatedList"
          :key="item.id"
          class="group relative overflow-hidden rounded-[16px] bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.03)] ring-1 ring-slate-100/80 transition-all active:scale-[0.98]"
        >
          <!-- 侧边装饰条 -->
          <div
            class="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-blue-400 to-indigo-500 opacity-80"
          ></div>

          <!-- 顶部：科目与日期 -->
          <div class="mb-2.5 flex items-center justify-between pl-1">
            <div class="flex items-center gap-1.5">
              <VbenIcon
                icon="solar:bookmark-circle-bold-duotone"
                class="text-[14px] text-indigo-500"
              />
              <span class="text-[12px] font-bold text-slate-600">{{
                item.subject
              }}</span>
            </div>
            <span class="text-[11px] font-medium text-slate-400">{{
              item.date
            }}</span>
          </div>

          <!-- 题干 -->
          <h4
            class="mb-3 line-clamp-2 pl-1 text-[14px] font-bold leading-relaxed text-slate-800"
          >
            {{ item.question }}
          </h4>

          <!-- 底部：错选项与操作按钮 -->
          <div class="mt-auto flex items-center justify-between pl-1 pt-1">
            <div
              class="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 ring-1 ring-slate-100/50"
            >
              <span class="text-[11px] font-medium text-slate-400">错选</span>
              <span
                class="flex h-5 items-center justify-center rounded-md bg-white px-2 text-[12px] font-bold text-red-500 shadow-sm ring-1 ring-red-100"
              >
                {{ item.wrongAnswer }}
              </span>
            </div>
            <button
              class="flex h-8 items-center justify-center gap-1.5 rounded-full bg-blue-600 px-4 text-[12px] font-bold text-white shadow-md shadow-blue-500/20 transition-all active:scale-95 active:bg-blue-700"
              @click="handleReview(item.id)"
            >
              <VbenIcon icon="solar:pen-new-round-bold" class="text-[13px]" />
              去复习
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="paginatedList.length === 0"
        class="flex flex-col items-center justify-center py-20"
      >
        <div
          class="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-300"
        >
          <VbenIcon icon="solar:ghost-smile-bold-duotone" class="text-[40px]" />
        </div>
        <span class="text-[14px] font-medium text-slate-400"
          >太棒了，暂无错题记录</span
        >
      </div>

      <div class="pb-8 pt-4">
        <Pagination
          v-if="filteredAndSortedList.length > 0"
          v-model:current-page="currentPage"
          :total="filteredAndSortedList.length"
          :page-size="pageSize"
          @change="handlePageChange"
        />
      </div>
    </main>
  </div>
</template>
