<script setup lang="ts">
import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import BottomTabBar from '../../components/BottomTabBar.vue';
import KnowledgeTree from '../../components/KnowledgeTree.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import NoteItem from './components/NoteItem.vue';

const router = useRouter();
const route = useRoute();

const viewType = ref<'list' | 'tree'>('list');
const showEdit = ref(false);
const editTitle = ref('');
const editContent = ref('');
const editTag = ref('未分类');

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
const tree = ref([
  { id: 1, title: '前端基础', children: [{ id: 11, title: 'HTML5' }] },
]);

function onTreeSelect(node: KnowledgeTreeNode): void {
  // 选中树节点后，简单记录到标签，模拟“选中分类”
  editTag.value = node.title;
}

function back(): void {
  router.push('/');
}

function toggleView(type: 'list' | 'tree'): void {
  viewType.value = type;
}

function openCreate(): void {
  editTitle.value = '';
  editContent.value = '';
  editTag.value = '未分类';
  showEdit.value = true;
}

function openEdit(id: number): void {
  const item = notes.value.find((n) => n.id === id);
  if (!item) return;
  editTitle.value = item.title;
  editContent.value = item.content;
  editTag.value = item.tag;
  showEdit.value = true;
}

function saveNote(): void {
  if (editTitle.value.trim().length === 0) return;
  if (notes.value.some((n) => n.title === editTitle.value)) {
    notes.value = notes.value.map((n) =>
      n.title === editTitle.value
        ? { ...n, content: editContent.value, tag: editTag.value }
        : n,
    );
  } else {
    notes.value.unshift({
      id: Date.now(),
      title: editTitle.value,
      content: editContent.value,
      date: '2026-03-17',
      tag: editTag.value,
      count: 0,
    });
  }
  showEdit.value = false;
}

if ((route.query?.action as string) === 'create') {
  openCreate();
}
</script>

<template>
  <div class="relative flex h-full flex-col">
    <header
      class="flex h-12 items-center justify-between border-b border-gray-200 px-4"
    >
      <div class="flex items-center gap-3">
        <VbenIcon
          icon="mdi:arrow-left"
          class="cursor-pointer text-[16px] text-[#4b5563]"
          @click="back"
        />
        <h1 class="text-[16px] text-[#1f2937]">我的笔记</h1>
      </div>
      <div class="flex items-center gap-2">
        <div class="flex rounded-lg bg-gray-100 p-0.5">
          <div
            class="cursor-pointer rounded-md p-1.5"
            :class="
              viewType === 'tree' ? 'bg-white text-[#1890ff]' : 'text-[#9ca3af]'
            "
            @click="toggleView('tree')"
          >
            <VbenIcon icon="mdi:folder-outline" class="text-[14px]" />
          </div>
          <div
            class="cursor-pointer rounded-md p-1.5"
            :class="
              viewType === 'list' ? 'bg-white text-[#1890ff]' : 'text-[#9ca3af]'
            "
            @click="toggleView('list')"
          >
            <VbenIcon icon="mdi:format-list-bulleted" class="text-[14px]" />
          </div>
        </div>
        <VbenIcon
          icon="mdi:plus"
          class="cursor-pointer text-[18px] text-[#4b5563]"
          @click="openCreate"
        />
      </div>
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div
        v-if="viewType === 'tree'"
        class="rounded-xl border border-gray-100 bg-white p-2"
      >
        <KnowledgeTree :nodes="tree" mode="select" @select="onTreeSelect" />
      </div>
      <div v-else class="space-y-3">
        <div class="mb-2">
          <input
            class="w-full rounded-lg border border-gray-200 p-2.5 text-[12px]"
            placeholder="搜索笔记标题..."
          />
        </div>
        <NoteItem
          v-for="n in notes"
          :key="n.id"
          :note="n"
          @open="openEdit(n.id)"
        />
      </div>
    </main>

    <div v-if="showEdit" class="fixed inset-0 z-50 flex items-end bg-black/40">
      <div class="flex h-[90%] w-full flex-col rounded-t-2xl bg-white">
        <div
          class="flex items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[14px] text-[#1f2937]">
            {{ editTitle ? '编辑笔记' : '新建笔记' }}
          </h3>
          <span
            class="cursor-pointer text-[20px] text-[#9ca3af]"
            @click="showEdit = false"
            >×</span
          >
        </div>
        <div class="flex flex-1 flex-col overflow-y-auto p-4">
          <input
            v-model="editTitle"
            class="w-full border-b border-gray-100 pb-2 text-[14px] focus:outline-none"
            placeholder="请输入笔记标题"
          />
          <div class="my-3">
            <div class="rounded-lg bg-gray-50 p-2 text-[12px] text-[#6b7280]">
              {{ editTag }}
            </div>
          </div>
          <textarea
            v-model="editContent"
            class="w-full flex-1 resize-none text-[12px] leading-relaxed text-[#374151] focus:outline-none"
            placeholder="在此输入笔记内容..."
          ></textarea>
          <div class="border-t border-gray-100 pt-4">
            <button
              class="w-full rounded-lg bg-[#1890ff] py-3 text-[12px] text-white"
              @click="saveNote"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>

    <BottomTabBar active="note" />
  </div>
</template>
