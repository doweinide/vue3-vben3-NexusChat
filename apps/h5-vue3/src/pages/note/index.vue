<script setup lang="ts">
import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { storeToRefs } from 'pinia';

import KnowledgeTree from '../../components/KnowledgeTree.vue';
import ModernHeader from '../../components/ModernHeader.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import { useTreeDataStore } from '../../stores/knowledge';
import { useNoteDataStore } from '../../stores/note';
import NoteItem from './components/NoteItem.vue';

const router = useRouter();
const route = useRoute();

const viewType = ref<'list' | 'tree'>('list');

const noteDataStore = useNoteDataStore();
const { notes } = storeToRefs(noteDataStore);

const treeDataStore = useTreeDataStore();
const { tree } = storeToRefs(treeDataStore);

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
  <div class="relative flex h-full flex-col bg-[#F2F2F7] font-sans">
    <!-- Top Background Decoration (Similar to profile page for consistency) -->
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
    <ModernHeader title="我的笔记" @back="back">
      <template #right>
        <!-- View Toggle Switch -->
        <div
          class="flex rounded-full bg-slate-200/50 p-1 shadow-inner backdrop-blur-md"
        >
          <div
            class="flex h-7 w-8 cursor-pointer items-center justify-center rounded-full transition-all"
            :class="
              viewType === 'tree'
                ? 'bg-white text-blue-600 shadow-[0_2px_8px_rgb(0,0,0,0.08)]'
                : 'text-slate-500 hover:text-slate-700'
            "
            @click="toggleView('tree')"
          >
            <VbenIcon
              icon="solar:folder-with-files-bold-duotone"
              class="text-[16px]"
            />
          </div>
          <div
            class="flex h-7 w-8 cursor-pointer items-center justify-center rounded-full transition-all"
            :class="
              viewType === 'list'
                ? 'bg-white text-blue-600 shadow-[0_2px_8px_rgb(0,0,0,0.08)]'
                : 'text-slate-500 hover:text-slate-700'
            "
            @click="toggleView('list')"
          >
            <VbenIcon icon="solar:list-bold-duotone" class="text-[16px]" />
          </div>
        </div>
        <!-- Add Button -->
        <div
          class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-blue-500 text-white shadow-[0_2px_10px_rgba(59,130,246,0.3)] transition-transform active:scale-95"
          @click="openCreate"
        >
          <VbenIcon icon="solar:add-circle-bold" class="text-[22px]" />
        </div>
      </template>
    </ModernHeader>

    <main class="relative z-10 flex-1 overflow-y-auto px-4 pb-24 pt-4">
      <!-- Tree View -->
      <div
        v-if="viewType === 'tree'"
        class="overflow-hidden rounded-[24px] bg-white/80 p-5 shadow-[0_2px_20px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <KnowledgeTree :nodes="tree" mode="display" @click-item="onTreeSelect">
          <template #subtitle="{ node }">
            <div
              class="mt-1.5 flex items-center gap-3 text-[12px] font-medium text-slate-400"
            >
              <span class="flex items-center gap-1">
                <VbenIcon
                  icon="solar:document-text-bold-duotone"
                  class="text-[14px] text-blue-400"
                />
                {{ node.noteCount || 0 }} 笔记
              </span>
              <span class="h-3 w-[1px] bg-slate-200"></span>
              <span class="flex items-center gap-1">
                <VbenIcon
                  icon="solar:clipboard-check-bold-duotone"
                  class="text-[14px] text-emerald-400"
                />
                {{ node.questionCount || 0 }} 题目
              </span>
            </div>
          </template>
        </KnowledgeTree>
      </div>

      <!-- List View -->
      <div v-else class="space-y-4">
        <!-- Search Bar -->
        <div class="relative mb-4">
          <div
            class="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-4"
          >
            <VbenIcon
              icon="solar:magnifer-linear"
              class="text-[18px] text-slate-400"
            />
          </div>
          <el-input
            placeholder="搜索笔记标题..."
            class="custom-search-input !h-12 w-full"
            clearable
          />
        </div>

        <!-- Note Items -->
        <div class="grid gap-3">
          <NoteItem
            v-for="n in notes"
            :key="n.id"
            :note="n"
            class="cursor-pointer overflow-hidden rounded-[20px] bg-white p-4 shadow-[0_2px_15px_rgb(0,0,0,0.03)] ring-1 ring-black/[0.02] transition-all active:scale-[0.98] active:bg-slate-50/50"
            @open="openEdit(n.id)"
          />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* 自定义搜索输入框样式，覆盖 Element Plus 默认样式以匹配 Apple 风格 */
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
