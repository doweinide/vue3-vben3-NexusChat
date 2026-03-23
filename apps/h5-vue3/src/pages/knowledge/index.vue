<script setup lang="ts">
import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';

import KnowledgeTree from '../../components/KnowledgeTree.vue';
import ModernHeader from '../../components/ModernHeader.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import { useTreeDataStore } from '../../stores/knowledge';

const router = useRouter();

const treeDataStore = useTreeDataStore();
const { tree } = storeToRefs(treeDataStore);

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
          treeDataStore.setTree(json);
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
  <div class="relative flex h-full flex-col bg-[#F2F2F7] font-sans">
    <!-- Top Background Decoration (Consistent with profile/note pages) -->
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
    <ModernHeader title="知识树管理" @back="back">
      <template #right>
        <div
          class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/60 text-slate-600 shadow-sm ring-1 ring-black/[0.03] backdrop-blur-md transition-colors active:bg-white/80"
        >
          <VbenIcon
            icon="solar:download-bold-duotone"
            class="text-[18px] text-blue-500"
          />
        </div>
      </template>
    </ModernHeader>

    <main class="relative z-10 flex-1 overflow-y-auto px-4 pb-24 pt-4">
      <!-- Action Buttons -->
      <div class="mb-5 flex gap-3">
        <button
          class="flex flex-1 items-center justify-center gap-2 rounded-[16px] bg-white p-3 text-[14px] font-[600] text-slate-700 shadow-[0_2px_15px_rgb(0,0,0,0.03)] ring-1 ring-black/[0.02] transition-transform active:scale-[0.98] active:bg-slate-50"
          @click="onImportJSON"
        >
          <div
            class="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-500"
          >
            <VbenIcon icon="solar:import-bold-duotone" class="text-[16px]" />
          </div>
          导入 JSON
        </button>
        <button
          class="flex flex-1 items-center justify-center gap-2 rounded-[16px] bg-blue-500 p-3 text-[14px] font-[600] text-white shadow-[0_2px_15px_rgba(59,130,246,0.3)] transition-transform active:scale-[0.98] active:bg-blue-600"
          @click="onAddRoot"
        >
          <VbenIcon icon="solar:add-circle-bold" class="text-[18px]" />
          新增根节点
        </button>
      </div>

      <!-- Tree Card -->
      <div
        class="overflow-hidden rounded-[24px] bg-white/80 p-5 shadow-[0_2px_20px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <div
          class="mb-4 flex items-center gap-2 text-[12px] font-medium text-slate-400"
        >
          <VbenIcon
            icon="solar:info-circle-bold-duotone"
            class="text-[16px] text-blue-400"
          />
          长按拖动可排序、可拖入其他节点作为子级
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

          <template #actions="{ node, mode }">
            <div v-if="mode === 'manage'" class="flex items-center gap-1.5">
              <button
                class="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100/80 text-slate-500 transition-colors hover:bg-slate-200 active:scale-90"
                @click.stop="onAddChild(node)"
              >
                <VbenIcon icon="solar:add-circle-bold" class="text-[16px]" />
              </button>
              <button
                class="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50/80 text-blue-500 transition-colors hover:bg-blue-100 active:scale-90"
                @click.stop="onView(node)"
              >
                <VbenIcon icon="solar:eye-bold" class="text-[16px]" />
              </button>
              <button
                class="flex h-7 w-7 items-center justify-center rounded-full bg-red-50/80 text-red-500 transition-colors hover:bg-red-100 active:scale-90"
                @click.stop="onRemove(node)"
              >
                <VbenIcon
                  icon="solar:trash-bin-trash-bold"
                  class="text-[16px]"
                />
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
