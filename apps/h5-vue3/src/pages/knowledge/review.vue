<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import Pagination from '../../components/Pagination.vue';
import VbenIcon from '../../components/VbenIcon.vue';

const router = useRouter();
const route = useRoute();

const title = (route.query.title as string) || '题目列表';
const keyword = ref('');
const currentPage = ref(1);
const pageSize = ref(10);

// TODO: 转移到 store
const allQuestions = ref([
  {
    id: 1,
    type: '单选题',
    content: 'Vue3 中响应式系统的核心是基于什么实现的？',
    accuracy: 85,
    count: 12,
    lastTime: '2023-10-24 10:00',
  },
  {
    id: 2,
    type: '多选题',
    content: '以下哪些是 HTML5 新增的标签？',
    accuracy: 60,
    count: 8,
    lastTime: '2023-10-23 15:30',
  },
  {
    id: 3,
    type: '判断题',
    content: 'CSS3 中的 flexbox 布局可以轻松实现垂直居中。',
    accuracy: 92,
    count: 20,
    lastTime: '2023-10-22 09:15',
  },
  {
    id: 4,
    type: '单选题',
    content: 'JavaScript 中判断数据类型最准确的方法是？',
    accuracy: 75,
    count: 5,
    lastTime: '2023-10-21 14:20',
  },
]);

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
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 shrink-0 items-center justify-between border-b border-gray-100 bg-[#ffffff] px-4 shadow-sm"
    >
      <div class="flex items-center gap-3">
        <VbenIcon
          icon="mdi:arrow-left"
          class="cursor-pointer text-[24px] text-[#4b5563]"
          @click="back"
        />
        <h1 class="text-[18px] font-[700] text-[#1f2937]">{{ title }}</h1>
      </div>
      <div
        class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-50 text-[#1890ff] active:bg-blue-50"
        @click="router.push('/knowledge/edit')"
      >
        <VbenIcon icon="mdi:plus" class="text-[20px]" />
      </div>
    </header>

    <div class="px-4 py-3">
      <el-input
        v-model="keyword"
        placeholder="搜索题目内容..."
        clearable
        class="custom-el-input !bg-[#ffffff]"
      >
        <template #prefix>
          <VbenIcon icon="mdi:magnify" class="text-[16px] text-[#9ca3af]" />
        </template>
      </el-input>
    </div>

    <main class="flex-1 overflow-y-auto px-4 pb-4">
      <div v-if="displayQuestions.length > 0" class="space-y-3">
        <div
          v-for="(q, index) in displayQuestions"
          :key="q.id"
          class="rounded-[16px] border border-gray-100 bg-[#ffffff] p-4 shadow-sm transition-transform active:scale-[0.99]"
          @click="toEdit(q.id)"
        >
          <div class="mb-2 flex items-start gap-2">
            <span
              class="shrink-0 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] text-[#1890ff]"
              >{{ q.type }}</span
            >
            <h3 class="line-clamp-2 text-[14px] font-[500] text-[#1f2937]">
              {{ (currentPage - 1) * pageSize + index + 1 }}. {{ q.content }}
            </h3>
          </div>

          <div
            class="flex items-center justify-between border-t border-gray-50 pt-2 text-[11px] text-[#9ca3af]"
          >
            <div class="flex gap-3">
              <span class="flex items-center gap-1">
                <VbenIcon icon="mdi:target" class="text-[14px]" />
                正确率 {{ q.accuracy }}%
              </span>
              <span class="flex items-center gap-1">
                <VbenIcon icon="mdi:pencil-box-outline" class="text-[14px]" />
                {{ q.count }} 次
              </span>
            </div>
            <span class="flex items-center gap-1">
              <VbenIcon icon="mdi:clock-outline" class="text-[14px]" />
              {{ q.lastTime }}
            </span>
          </div>
        </div>
      </div>
      <div v-else class="flex h-full items-center justify-center">
        <div class="flex flex-col items-center gap-2 text-[#9ca3af]">
          <VbenIcon icon="mdi:clipboard-text-off-outline" class="text-[48px]" />
          <span class="text-[14px]">暂无题目</span>
        </div>
      </div>
    </main>

    <div class="shrink-0 bg-[#f9fafb]">
      <Pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        @change="onPageChange"
      />
    </div>
  </div>
</template>
