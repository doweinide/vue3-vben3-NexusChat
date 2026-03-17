<script setup lang="ts">
import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import BottomTabBar from '../../components/BottomTabBar.vue';
import KnowledgeTree from '../../components/KnowledgeTree.vue';
import KnowledgeTreeModal from '../../components/KnowledgeTreeModal.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import NoteItem from './components/NoteItem.vue';

const router = useRouter();
const route = useRoute();

const viewType = ref<'list' | 'tree'>('list');
const showEdit = ref(false);
const showTreeSelect = ref(false);
const editTitle = ref('');
const editContent = ref('');
const editTag = ref('未分类');
const editTagId = ref<number | string>('');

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

function onTreeSelectChange(val: any): void {
  // el-tree-select 选中后处理
  const findNode = (nodes: any[], id: any): any => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNode(node.children, id);
        if (found) return found;
      }
    }
    return null;
  };
  const node = findNode(tree.value, val);
  if (node) {
    editTag.value = node.title;
  }
}

function onTreeSelect(node: KnowledgeTreeNode): void {
  // 原组件遗留的方法，可能列表模式还会用到
  editTag.value = node.title;
  showTreeSelect.value = false;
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
  const existingNote = notes.value.find((n) => n.title === editTitle.value);

  if (existingNote) {
    // 更新现有笔记
    Object.assign(existingNote, {
      content: editContent.value,
      tag: editTag.value,
    });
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
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm"
    >
      <div class="flex items-center gap-3">
        <VbenIcon
          icon="mdi:arrow-left"
          class="cursor-pointer text-[20px] text-[#4b5563]"
          @click="back"
        />
        <h1 class="text-[18px] font-bold text-[#1f2937]">我的笔记</h1>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex rounded-[10px] bg-gray-100 p-0.5">
          <div
            class="cursor-pointer rounded-[8px] px-2 py-1.5 transition-all"
            :class="
              viewType === 'tree'
                ? 'bg-white text-[#1890ff] shadow-sm'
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
                ? 'bg-white text-[#1890ff] shadow-sm'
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
        class="rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm"
      >
        <KnowledgeTree :nodes="tree" mode="select" @select="onTreeSelect" />
      </div>
      <div v-else class="space-y-4">
        <div class="mb-2">
          <el-input
            placeholder="搜索笔记标题..."
            class="custom-el-input !bg-white"
            clearable
          >
            <template #prefix>
              <VbenIcon icon="mdi:magnify" class="text-[16px] text-gray-400" />
            </template>
          </el-input>
        </div>
        <NoteItem
          v-for="n in notes"
          :key="n.id"
          :note="n"
          class="rounded-[16px] border border-gray-100 bg-white shadow-sm transition-transform active:scale-[0.99]"
          @open="openEdit(n.id)"
        />
      </div>
    </main>

    <el-drawer
      v-model="showEdit"
      direction="btt"
      size="90%"
      :with-header="false"
      class="custom-drawer"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-white"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[18px] font-bold text-[#1f2937]">
            {{ editTitle ? '编辑笔记' : '新建笔记' }}
          </h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="showEdit = false"
          />
        </div>
        <div
          class="flex flex-1 flex-col space-y-4 overflow-y-auto bg-white p-4"
        >
          <div class="rounded-[12px] bg-gray-50 p-1">
            <el-input
              v-model="editTitle"
              placeholder="请输入笔记标题"
              class="custom-el-input"
            />
          </div>

          <div
            class="flex items-center justify-between rounded-[12px] border border-gray-100 bg-gray-50 p-3 shadow-sm"
          >
            <span class="text-[14px] text-[#1f2937]">关联知识点</span>
            <el-tree-select
              v-model="editTagId"
              :data="tree"
              :props="{ label: 'title', value: 'id' }"
              placeholder="请选择"
              filterable
              class="w-[180px]"
              @change="onTreeSelectChange"
            />
          </div>

          <div class="flex flex-1 flex-col rounded-[12px] bg-gray-50 p-1">
            <el-input
              v-model="editContent"
              type="textarea"
              class="custom-el-textarea flex-1"
              placeholder="在此输入笔记内容..."
              :autosize="{ minRows: 10 }"
            />
          </div>

          <div class="mt-auto shrink-0 pt-4">
            <el-button
              type="primary"
              class="!h-12 w-full !rounded-full !text-[16px]"
              @click="saveNote"
            >
              保存
            </el-button>
          </div>
        </div>
      </div>
    </el-drawer>
    <el-drawer
      v-model="showTreeSelect"
      direction="btt"
      size="90%"
      :with-header="false"
      class="custom-drawer"
    >
      <KnowledgeTreeModal
        v-model="showTreeSelect"
        :nodes="tree"
        mode="select"
        title="选择关联知识点"
        @select="onTreeSelect"
      />

      <BottomTabBar active="note" />
    </el-drawer>
  </div>
</template>
