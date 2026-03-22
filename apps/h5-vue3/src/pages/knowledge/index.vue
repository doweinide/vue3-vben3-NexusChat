<script setup lang="ts">
import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElMessage, ElMessageBox } from 'element-plus';

import KnowledgeTree from '../../components/KnowledgeTree.vue';
import VbenIcon from '../../components/VbenIcon.vue';

const router = useRouter();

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
  {
    id: 3,
    title: 'Vue.js',
    noteCount: 10,
    questionCount: 40,
    children: [
      { id: 31, title: '响应式原理', children: [] },
      { id: 32, title: '组件通信', children: [] },
    ],
  },
]);

const fileInput = ref<HTMLInputElement | null>(null);

function back(): void {
  router.push('/');
}

function onView(node: KnowledgeTreeNode): void {
  router.push({
    path: '/knowledge/review',
    query: { id: node.id, title: node.title },
  });
}

function onImportJSON(): void {
  fileInput.value?.click();
}

function handleFileChange(event: Event): void {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  file
    .text()
    .then((text) => {
      try {
        const json = JSON.parse(text);
        if (Array.isArray(json)) {
          tree.value = json;
          ElMessage.success('导入成功');
        } else {
          ElMessage.error('JSON 格式错误：必须是数组');
        }
      } catch {
        ElMessage.error('JSON 解析失败');
      }
      // 重置 input，允许重复导入同名文件
      if (fileInput.value) fileInput.value.value = '';
    })
    .catch(() => {
      ElMessage.error('读取文件失败');
      if (fileInput.value) fileInput.value.value = '';
    });
}

function onAddRoot(): void {
  ElMessageBox.prompt('请输入根节点名称', '新增根节点', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /\S+/,
    inputErrorMessage: '名称不能为空',
  })
    .then(({ value }) => {
      tree.value.push({
        id: Date.now(),
        title: value,
        children: [],
      });
      ElMessage.success('添加成功');
    })
    .catch(() => {
      // cancel
    });
}

function onAddChild(node: KnowledgeTreeNode): void {
  ElMessageBox.prompt(`在“${node.title}”下新增子节点`, '新增子节点', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /\S+/,
    inputErrorMessage: '名称不能为空',
  })
    .then(({ value }) => {
      if (!node.children) {
        node.children = [];
      }
      node.children.push({
        id: Date.now(),
        title: value,
        children: [],
      });
      ElMessage.success('添加成功');
    })
    .catch(() => {
      // cancel
    });
}

function onRemove(node: KnowledgeTreeNode): void {
  ElMessageBox.confirm(`确定要删除“${node.title}”及其子节点吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const removeNode = (
        list: KnowledgeTreeNode[],
        id: number | string,
      ): boolean => {
        const index = list.findIndex((n) => n.id === id);
        if (index !== -1) {
          list.splice(index, 1);
          return true;
        }
        for (const item of list) {
          if (item.children && removeNode(item.children, id)) {
            return true;
          }
        }
        return false;
      };
      removeNode(tree.value, node.id);
      ElMessage.success('删除成功');
    })
    .catch(() => {
      // cancel
    });
}

function findNodeById(
  list: KnowledgeTreeNode[],
  id: number | string,
): KnowledgeTreeNode | null {
  for (const node of list) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function extractNodeById(
  list: KnowledgeTreeNode[],
  id: number | string,
): null | { node: KnowledgeTreeNode; sourceIndex: number } {
  const index = list.findIndex((item) => item.id === id);
  if (index !== -1) {
    const [node] = list.splice(index, 1);
    if (!node) return null;
    return { node, sourceIndex: index };
  }
  for (const item of list) {
    if (!item.children?.length) continue;
    const extracted = extractNodeById(item.children, id);
    if (extracted) return extracted;
  }
  return null;
}

function containsNode(
  node: KnowledgeTreeNode,
  targetId: number | string,
): boolean {
  if (node.id === targetId) return true;
  if (!node.children?.length) return false;
  return node.children.some((child) => containsNode(child, targetId));
}

function insertNodeToParent(
  parentId: null | number | string,
  targetIndex: number,
  node: KnowledgeTreeNode,
): boolean {
  if (parentId === null) {
    const safeIndex = Math.max(0, Math.min(targetIndex, tree.value.length));
    tree.value.splice(safeIndex, 0, node);
    return true;
  }
  const parentNode = findNodeById(tree.value, parentId);
  if (!parentNode) return false;
  const children = parentNode.children ?? [];
  const safeIndex = Math.max(0, Math.min(targetIndex, children.length));
  children.splice(safeIndex, 0, node);
  parentNode.children = children;
  return true;
}

function onMove(payload: {
  dragId: number | string;
  sourceIndex: number;
  sourceParentId: null | number | string;
  targetIndex: number;
  targetParentId: null | number | string;
}): void {
  if (payload.dragId === payload.targetParentId) return;
  const dragNode = findNodeById(tree.value, payload.dragId);
  if (!dragNode) return;

  // 【修复】禁止将节点拖入到它自己的子节点中，这会导致循环引用
  if (
    payload.targetParentId !== null &&
    containsNode(dragNode, payload.targetParentId)
  ) {
    ElMessage.warning('不能将节点拖入自己的子节点');
    return;
  }

  const extracted = extractNodeById(tree.value, payload.dragId);
  if (!extracted) return;

  let targetIndex = payload.targetIndex;

  // 如果是在同一个父节点下拖拽，并且原位置在目标位置前面，抽出节点后，目标索引需要减一
  if (
    payload.sourceParentId === payload.targetParentId &&
    extracted.sourceIndex < payload.targetIndex
  ) {
    targetIndex -= 1;
  }

  const inserted = insertNodeToParent(
    payload.targetParentId,
    targetIndex,
    extracted.node,
  );

  if (!inserted) {
    insertNodeToParent(
      payload.sourceParentId,
      extracted.sourceIndex,
      extracted.node,
    );
  }
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-center border-b border-gray-100 bg-[#ffffff] shadow-sm"
    >
      <VbenIcon
        icon="mdi:arrow-left"
        class="absolute left-4 cursor-pointer text-[24px] text-[#4b5563]"
        @click="back"
      />
      <h1 class="text-[18px] font-[700] text-[#1f2937]">知识树管理</h1>
      <VbenIcon
        icon="mdi:download"
        class="absolute right-4 cursor-pointer text-[24px] text-[#4b5563]"
      />
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div class="mb-6 flex gap-3">
        <button
          class="flex flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#3b82f6] bg-[#ffffff] py-2.5 text-[14px] font-[500] text-[#3b82f6] shadow-sm transition-colors active:bg-blue-50"
          @click="onImportJSON"
        >
          <VbenIcon icon="mdi:file-import-outline" class="text-[18px]" />
          导入 JSON
        </button>
        <button
          class="flex flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#3b82f6] bg-[#ffffff] py-2.5 text-[14px] font-[500] text-[#3b82f6] shadow-sm transition-colors active:bg-blue-50"
          @click="onAddRoot"
        >
          <VbenIcon icon="mdi:plus" class="text-[18px]" />
          新增根节点
        </button>
      </div>

      <div class="rounded-[20px] bg-[#ffffff] p-4 shadow-sm">
        <div class="mb-3 flex items-center gap-2 text-[12px] text-[#9ca3af]">
          <VbenIcon icon="mdi:drag" class="text-[14px]" />
          长按拖动可排序、可拖入其他节点作为子级（FLIP 动画）
        </div>
        <KnowledgeTree
          :nodes="tree"
          mode="manage"
          @add="onAddChild"
          @remove="onRemove"
          @move="onMove"
        >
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
          <template #actions="{ node, mode }">
            <div v-if="mode === 'manage'" class="flex items-center gap-1">
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#9ca3af] hover:bg-gray-50 active:scale-90"
                @click.stop="onAddChild(node)"
              >
                <VbenIcon icon="mdi:plus" class="text-[20px]" />
              </button>
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#3b82f6] hover:bg-gray-50 active:scale-90"
                @click.stop="onView(node)"
              >
                <VbenIcon icon="mdi:format-list-checks" class="text-[18px]" />
              </button>
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#ef4444] hover:bg-gray-50 active:scale-90"
                @click.stop="onRemove(node)"
              >
                <VbenIcon icon="mdi:trash-can-outline" class="text-[18px]" />
              </button>
            </div>
          </template>
        </KnowledgeTree>
      </div>
    </main>

    <input
      ref="fileInput"
      type="file"
      accept=".json"
      class="hidden"
      @change="handleFileChange"
    />
  </div>
</template>
