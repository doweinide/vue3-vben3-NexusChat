<script setup lang="ts">
import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import KnowledgeTree from '../../components/KnowledgeTree.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import NoteItem from './components/NoteItem.vue';

const router = useRouter();
const route = useRoute();

const viewType = ref<'list' | 'tree'>('list');

// TODO: 转移到 store
const notes = ref([
  {
    id: 1,
    title: 'Vue3 响应式原理笔记',
    date: '2023-10-24',
    tag: 'Vue.js',
    content: 'Vue3 使用 Proxy 来实现响应式...',
    count: 2,
  },
  {
    id: 2,
    title: 'JS 原型链复习',
    date: '2023-10-22',
    tag: 'JavaScript',
    content: '原型链是 JS 继承的基础...',
    count: 0,
  },
]);

// TODO: 转移到 store
const tree = ref<KnowledgeTreeNode[]>([
  {
    id: 1,
    title: '前端基础',
    noteCount: 12,
    questionCount: 45,
    children: [
      { id: 11, title: 'HTML5', noteCount: 5, questionCount: 20, children: [] },
      { id: 12, title: 'CSS3', noteCount: 7, questionCount: 25, children: [] },
    ],
  },
  {
    id: 2,
    title: 'JavaScript',
    noteCount: 8,
    questionCount: 30,
    children: [
      {
        id: 21,
        title: 'ES6+',
        noteCount: 3,
        questionCount: 15,
        children: [],
      },
      {
        id: 22,
        title: '原型与继承',
        noteCount: 5,
        questionCount: 15,
        children: [],
      },
    ],
  },
]);

function onTreeSelect(node: KnowledgeTreeNode): void {
  // 原组件遗留的方法，可能列表模式还会用到
  // showTreeSelect.value = false;
  // eslint-disable-next-line no-console
  console.log('Selected node:', node);
}

function back(): void {
  router.push('/');
}

function toggleView(type: 'list' | 'tree'): void {
  viewType.value = type;
}

function openCreate(): void {
  router.push('/note/edit');
}

function openEdit(id: number): void {
  router.push(`/note/edit?id=${id}`);
}

if ((route.query?.action as string) === 'create') {
  openCreate();
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-between border-b border-gray-100 bg-[#ffffff] px-4 shadow-sm"
    >
      <div class="flex items-center gap-3">
        <VbenIcon
          icon="mdi:arrow-left"
          class="cursor-pointer text-[20px] text-[#4b5563]"
          @click="back"
        />
        <h1 class="text-[18px] font-[700] text-[#1f2937]">我的笔记</h1>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex rounded-[10px] bg-gray-100 p-0.5">
          <div
            class="cursor-pointer rounded-[8px] px-2 py-1.5 transition-all"
            :class="
              viewType === 'tree'
                ? 'bg-[#ffffff] text-[#1890ff] shadow-sm'
                : 'text-[#9ca3af]'
            "
            @click="toggleView('tree')"
          >
            <VbenIcon icon="mdi:folder-outline" class="text-[16px]" />
          </div>
          <div
            class="cursor-pointer rounded-[8px] px-2 py-1.5 transition-all"
            :class="
              viewType === 'list'
                ? 'bg-[#ffffff] text-[#1890ff] shadow-sm'
                : 'text-[#9ca3af]'
            "
            @click="toggleView('list')"
          >
            <VbenIcon icon="mdi:format-list-bulleted" class="text-[16px]" />
          </div>
        </div>
        <div
          class="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-[#4b5563] active:bg-gray-200"
          @click="openCreate"
        >
          <VbenIcon icon="mdi:plus" class="text-[20px]" />
        </div>
      </div>
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div
        v-if="viewType === 'tree'"
        class="rounded-[16px] border border-gray-100 bg-[#ffffff] p-4 shadow-sm"
      >
        <KnowledgeTree :nodes="tree" mode="display" @click-item="onTreeSelect">
          <template #subtitle="{ node }">
            <div
              class="mt-1 flex items-center gap-3 text-[12px] text-[#9ca3af]"
            >
              <span class="flex items-center gap-1">
                <VbenIcon icon="mdi:note-text-outline" class="text-[14px]" />
                {{ node.noteCount || 0 }} 笔记
              </span>
              <span class="h-3 w-[1px] bg-gray-200"></span>
              <span class="flex items-center gap-1">
                <VbenIcon icon="mdi:format-list-checks" class="text-[14px]" />
                {{ node.questionCount || 0 }} 题目
              </span>
            </div>
          </template>
        </KnowledgeTree>
      </div>
      <div v-else class="space-y-4">
        <div class="mb-2">
          <el-input
            placeholder="搜索笔记标题..."
            class="custom-el-input !bg-[#ffffff]"
            clearable
          >
            <template #prefix>
              <VbenIcon icon="mdi:magnify" class="text-[16px] text-[#9ca3af]" />
            </template>
          </el-input>
        </div>
        <NoteItem
          v-for="n in notes"
          :key="n.id"
          :note="n"
          class="rounded-[16px] border border-gray-100 bg-[#ffffff] shadow-sm transition-transform active:scale-[0.99]"
          @open="openEdit(n.id)"
        />
      </div>
    </main>
  </div>
</template>
