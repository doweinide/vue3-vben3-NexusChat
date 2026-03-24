<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { storeToRefs } from 'pinia';

import {
  delete_knowledge_node_id,
  get_questions,
  post_knowledge_node,
  post_questions,
  post_web_knowledge_questions_batch,
} from '#/api/auto-api';
import { postKnowledgeNodeBatchMove } from '#/api/brain/knowledge';
import { useBrainKnowledgeStore } from '#/store/brain';

import BrainTree from '../components/brain-tree.vue';
import QuestionBatchImportModal from './modules/question-batch-import-modal.vue';
import TreeBatchImportModal from './modules/tree-batch-import-modal.vue';

const brainKnowledgeStore = useBrainKnowledgeStore();
const { knowledgeTreeData } = storeToRefs(brainKnowledgeStore);
const { findNodeById } = brainKnowledgeStore;

type QuestionItem = {
  difficulty: string;
  id?: string;
  options?: string[];
  title: string;
  type: string;
};

const selectedNodeId = ref<null | string>(null);
const searchKeyword = ref('');
const showAddQuestion = ref(false);
const newQuestionTitle = ref('');
const newQuestionType = ref('单选题');
const newQuestionOptions = ref(['', '', '', '']);
const nodeQuestions = ref<QuestionItem[]>([]);
const treeLoading = ref(false);
const showNodeEditor = ref(false);
const editingNodeParentId = ref<null | string>(null);
const editingNodeTitle = ref('');
const showDeleteNodeConfirm = ref(false);
const deletingNode = ref<null | { id: string; title: string }>(null);
const questionBatchImportModalRef =
  ref<InstanceType<typeof QuestionBatchImportModal>>();
const treeBatchImportModalRef =
  ref<InstanceType<typeof TreeBatchImportModal>>();

const selectedNode = computed(() =>
  selectedNodeId.value ? findNodeById(selectedNodeId.value) : null,
);

const questions = computed<QuestionItem[]>(() => {
  if (!selectedNode.value) return [];
  return nodeQuestions.value;
});

const filteredTreeData = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase();
  if (!keyword) {
    return knowledgeTreeData.value;
  }
  const filterNodes = (nodes: any[]): any[] =>
    nodes
      .map((node) => {
        const children = Array.isArray(node.children)
          ? filterNodes(node.children)
          : [];
        const matched = String(node.title).toLowerCase().includes(keyword);
        if (matched || children.length > 0) {
          return {
            ...node,
            children,
          };
        }
        return null;
      })
      .filter(Boolean);
  return filterNodes(knowledgeTreeData.value);
});

function selectNode(id: number | string) {
  selectedNodeId.value = String(id);
}

function handleSelectNode(node: { id: number | string }) {
  selectNode(node.id);
  void loadNodeQuestions(String(node.id));
}

async function addQuestion() {
  if (!selectedNode.value || !newQuestionTitle.value.trim()) return;
  await post_questions({
    body: {
      nodeId: String(selectedNode.value.id),
      title: newQuestionTitle.value.trim(),
      type: mapQuestionType(newQuestionType.value),
      difficulty: 'medium',
      options: newQuestionOptions.value.filter((opt) => opt.trim()),
      answer: 'A',
      analysis: '',
    },
  });
  await loadNodeQuestions(String(selectedNode.value.id));
  newQuestionTitle.value = '';
  newQuestionType.value = '单选题';
  newQuestionOptions.value = ['', '', '', ''];
  showAddQuestion.value = false;
}

async function importQuestionBatch(rawInput: string) {
  if (!selectedNode.value) return;
  try {
    const parsed = JSON.parse(rawInput);
    if (!Array.isArray(parsed)) return;
    const questions = parsed
      .filter((item) => item && item.title)
      .map((item) => ({
        title: String(item.title),
        type: mapQuestionType(String(item.type ?? '单选题')),
        difficulty: mapDifficulty(String(item.difficulty ?? '中等')),
        options: Array.isArray(item.options) ? item.options.map(String) : [],
        answer: Array.isArray(item.answer)
          ? item.answer.map(String)
          : String(item.answer ?? 'A'),
        analysis: String(item.analysis ?? ''),
      }));
    await post_web_knowledge_questions_batch({
      body: {
        nodeId: String(selectedNode.value.id),
        questions,
      },
    });
    await loadNodeQuestions(String(selectedNode.value.id));
  } catch {}
}

function openTreeBatchImportModal() {
  treeBatchImportModalRef.value?.open();
}

function openQuestionBatchImportModal() {
  questionBatchImportModalRef.value?.open();
}

async function loadNodeQuestions(nodeId: string) {
  const response = await get_questions({
    params: {
      nodeId,
      page: 1,
      limit: 100,
    },
  });
  nodeQuestions.value = (response.items ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    type: mapQuestionTypeLabel(item.type),
    difficulty: mapDifficultyLabel(item.difficulty),
    options: item.options ?? [],
  }));
}

onMounted(async () => {
  await refreshKnowledgeTree();
});

async function refreshKnowledgeTree() {
  treeLoading.value = true;
  try {
    await brainKnowledgeStore.fetchKnowledgeTree();
  } finally {
    treeLoading.value = false;
  }
}

async function handleAddNode(node: { id: number | string; title: string }) {
  editingNodeParentId.value = String(node.id);
  editingNodeTitle.value = `${node.title}-子节点`;
  showNodeEditor.value = true;
}

async function handleAddRootNode() {
  editingNodeParentId.value = null;
  editingNodeTitle.value = '新建知识体系';
  showNodeEditor.value = true;
}

async function submitNodeEditor() {
  const title = editingNodeTitle.value.trim();
  if (!title) {
    return;
  }
  const created = await post_knowledge_node({
    body: {
      title,
      parentId: editingNodeParentId.value ?? undefined,
      sortOrder: 0,
    },
  });
  showNodeEditor.value = false;
  editingNodeTitle.value = '';
  editingNodeParentId.value = null;
  await refreshKnowledgeTree();
  selectedNodeId.value = String(created.id);
  nodeQuestions.value = [];
}

async function handleRemoveNode(node: { id: number | string; title: string }) {
  deletingNode.value = { id: String(node.id), title: node.title };
  showDeleteNodeConfirm.value = true;
}

async function confirmRemoveNode() {
  if (!deletingNode.value) {
    return;
  }
  await delete_knowledge_node_id({ id: deletingNode.value.id });
  if (String(selectedNodeId.value) === deletingNode.value.id) {
    selectedNodeId.value = null;
    nodeQuestions.value = [];
  }
  showDeleteNodeConfirm.value = false;
  deletingNode.value = null;
  await refreshKnowledgeTree();
}

async function handleTreeStructureUpdate(nodes: any[]) {
  if (searchKeyword.value.trim()) {
    await refreshKnowledgeTree();
    return;
  }
  const items = flattenTreeForBatchMove(nodes, null);
  if (items.length === 0) {
    return;
  }
  await postKnowledgeNodeBatchMove({ items });
  await refreshKnowledgeTree();
}

function flattenTreeForBatchMove(nodes: any[], parentId: null | string) {
  const items: Array<{
    id: string;
    parentId?: null | string;
    sortOrder: number;
  }> = [];
  nodes.forEach((node, index) => {
    items.push({
      id: String(node.id),
      parentId,
      sortOrder: index,
    });
    if (Array.isArray(node.children) && node.children.length > 0) {
      items.push(...flattenTreeForBatchMove(node.children, String(node.id)));
    }
  });
  return items;
}

async function importTreeBatch(
  input: Array<{
    children?: any[];
    title: string;
  }>,
) {
  if (!Array.isArray(input) || input.length === 0) {
    return;
  }
  for (const [index, draft] of input.entries()) {
    await createKnowledgeNodeRecursive(draft, null, index);
  }
  await refreshKnowledgeTree();
}

async function createKnowledgeNodeRecursive(
  node: {
    children?: any[];
    title: string;
  },
  parentId: null | string,
  sortOrder: number,
) {
  const created = await post_knowledge_node({
    body: {
      title: node.title,
      parentId: parentId ?? undefined,
      sortOrder,
    },
  });
  if (Array.isArray(node.children) && node.children.length > 0) {
    for (let index = 0; index < node.children.length; index += 1) {
      await createKnowledgeNodeRecursive(
        node.children[index]!,
        String(created.id),
        index,
      );
    }
  }
}

function mapQuestionType(
  type: string,
): 'blank' | 'judge' | 'multiple' | 'single' {
  if (type.includes('多选') || type === 'multiple') return 'multiple';
  if (type.includes('判断') || type === 'judge') return 'judge';
  if (type.includes('填空') || type === 'blank') return 'blank';
  return 'single';
}

function mapQuestionTypeLabel(type: string) {
  if (type === 'multiple') return '多选题';
  if (type === 'judge') return '判断题';
  if (type === 'blank') return '填空题';
  return '单选题';
}

function mapDifficultyLabel(difficulty: string) {
  if (difficulty === 'easy') return '简单';
  if (difficulty === 'hard') return '困难';
  return '中等';
}

function mapDifficulty(difficulty: string): 'easy' | 'hard' | 'medium' {
  if (difficulty.includes('简') || difficulty === 'easy') return 'easy';
  if (difficulty.includes('难') || difficulty === 'hard') return 'hard';
  return 'medium';
}
</script>

<template>
  <div class="h-full min-h-0 p-3">
    <div class="grid h-full min-h-0 grid-cols-12 gap-3">
      <div
        class="col-span-4 flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-card shadow-sm"
      >
        <div
          class="flex flex-col gap-2 border-b border-slate-100 bg-slate-50 p-3"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-slate-800">知识体系</h3>
              <span
                class="rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-500"
              >
                {{ knowledgeTreeData.length }} 组
              </span>
            </div>
            <div class="flex gap-1">
              <button
                class="rounded-md p-2 text-slate-600 transition hover:bg-slate-200"
                @click="handleAddRootNode"
              >
                <IconifyIcon icon="lucide:plus" />
              </button>
              <button
                class="rounded-md p-2 text-slate-600 transition hover:bg-slate-200"
                @click="openTreeBatchImportModal"
              >
                <IconifyIcon icon="lucide:upload" />
              </button>
            </div>
          </div>
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索知识点..."
            class="w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-primary focus:outline-none"
          />
        </div>
        <div class="h-[700px] min-h-0 overflow-y-auto p-2">
          <div
            v-if="treeLoading"
            class="px-2 py-6 text-center text-xs text-slate-400"
          >
            知识树加载中...
          </div>
          <BrainTree
            v-else
            :nodes="filteredTreeData"
            :selected-id="selectedNodeId"
            mode="manage"
            @add="handleAddNode"
            @remove="handleRemoveNode"
            @select="handleSelectNode"
            @update:nodes="handleTreeStructureUpdate"
          />
        </div>
      </div>
      <div
        class="col-span-8 flex h-full min-h-0 flex-col rounded-xl border border-slate-200/80 bg-card p-4 shadow-sm"
      >
        <div
          v-if="!selectedNode"
          class="flex h-full flex-col items-center justify-center text-slate-400"
        >
          <IconifyIcon
            icon="fa-solid:diagram-project"
            class="mb-2 text-3xl opacity-50"
          />
          <p class="text-sm">选择左侧节点查看详情</p>
        </div>
        <div v-else class="flex h-full min-h-0 flex-col">
          <header
            class="mb-3 flex items-start justify-between border-b border-slate-100 pb-3"
          >
            <div>
              <h2 class="text-lg font-bold text-slate-800">
                {{ selectedNode.title }}
              </h2>
              <div class="mt-1 flex gap-3 text-xs text-slate-500">
                <span class="rounded bg-slate-100 px-1.5 py-0.5"
                  >ID: {{ selectedNode.id }}</span
                >
                <span class="rounded bg-blue-50 px-1.5 py-0.5 text-primary">
                  节点题目 {{ selectedNode.total ?? 0 }}
                </span>
                <span
                  class="rounded bg-indigo-50 px-1.5 py-0.5 text-indigo-500"
                >
                  当前展示 {{ questions.length }}
                </span>
              </div>
            </div>
            <div class="flex gap-2">
              <button
                class="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600"
                @click="showAddQuestion = true"
              >
                <span
                  class="flex h-4 w-4 items-center justify-center rounded bg-white/20 text-[10px]"
                >
                  <IconifyIcon icon="lucide:square-pen" />
                </span>
                录入
              </button>
              <button
                class="inline-flex items-center gap-1.5 rounded-md border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 transition hover:bg-blue-100"
                @click="openQuestionBatchImportModal"
              >
                <span
                  class="flex h-4 w-4 items-center justify-center rounded bg-blue-100 text-[10px]"
                >
                  <IconifyIcon icon="lucide:upload" />
                </span>
                批量导题
              </button>
              <button
                class="inline-flex items-center gap-1.5 rounded-md border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100"
                @click="showAddQuestion = true"
              >
                <span
                  class="flex h-4 w-4 items-center justify-center rounded bg-indigo-100 text-[10px]"
                >
                  <IconifyIcon icon="lucide:sparkles" />
                </span>
                AI
              </button>
            </div>
          </header>
          <div class="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
            <div
              v-for="(item, index) in questions"
              :key="item.title"
              class="rounded-lg border border-slate-100 bg-white p-3 transition hover:border-slate-200 hover:shadow-sm"
            >
              <div class="mb-2 flex items-start justify-between gap-2">
                <div class="flex min-w-0 items-start gap-2">
                  <span
                    class="mt-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
                  >
                    #{{ index + 1 }}
                  </span>
                  <h4 class="truncate text-sm font-medium text-slate-800">
                    {{ item.title }}
                  </h4>
                </div>
                <span
                  class="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500"
                  >{{ item.difficulty }}</span
                >
              </div>
              <div class="flex items-center justify-between gap-2">
                <span
                  class="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] text-primary"
                  >{{ item.type }}</span
                >
                <span class="text-[10px] text-slate-400">
                  选项 {{ item.options?.length ?? 0 }} 个
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="showNodeEditor"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
    >
      <div
        class="flex w-[420px] flex-col rounded-xl border border-slate-100 bg-white shadow-xl"
      >
        <div
          class="flex items-center justify-between border-b border-slate-100 p-4"
        >
          <h3 class="font-bold">新增知识节点</h3>
          <button @click="showNodeEditor = false">
            <IconifyIcon icon="lucide:x" />
          </button>
        </div>
        <div class="space-y-3 p-4">
          <input
            v-model="editingNodeTitle"
            type="text"
            class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none"
            placeholder="请输入节点名称"
          />
        </div>
        <div class="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button
            class="px-4 py-2 text-sm text-slate-600"
            @click="showNodeEditor = false"
          >
            取消
          </button>
          <button
            class="rounded-md bg-primary px-4 py-2 text-sm text-white"
            @click="submitNodeEditor"
          >
            保存
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="showDeleteNodeConfirm"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
    >
      <div
        class="flex w-[420px] flex-col rounded-xl border border-slate-100 bg-white shadow-xl"
      >
        <div class="border-b border-slate-100 p-4">
          <h3 class="font-bold">删除知识节点</h3>
        </div>
        <div class="p-4 text-sm text-slate-600">
          确认删除知识节点「{{ deletingNode?.title ?? '' }}」吗？
        </div>
        <div class="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button
            class="px-4 py-2 text-sm text-slate-600"
            @click="showDeleteNodeConfirm = false"
          >
            取消
          </button>
          <button
            class="rounded-md bg-red-500 px-4 py-2 text-sm text-white"
            @click="confirmRemoveNode"
          >
            删除
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="showAddQuestion"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
    >
      <div
        class="flex max-h-[90vh] w-[620px] flex-col rounded-xl border border-slate-100 bg-white shadow-xl"
      >
        <div
          class="flex items-center justify-between border-b border-slate-100 p-4"
        >
          <h3 class="font-bold">录入题目</h3>
          <button @click="showAddQuestion = false">
            <IconifyIcon icon="lucide:x" />
          </button>
        </div>
        <div class="flex-1 space-y-4 overflow-y-auto p-5">
          <textarea
            v-model="newQuestionTitle"
            class="w-full rounded-md border border-slate-200 p-3 text-sm focus:border-primary focus:outline-none"
            placeholder="题目内容..."
            rows="3"
          ></textarea>
          <div class="grid grid-cols-2 gap-4">
            <select
              v-model="newQuestionType"
              class="rounded-md border border-slate-200 p-2 text-sm focus:border-primary focus:outline-none"
            >
              <option value="单选题">单选题</option>
              <option value="多选题">多选题</option>
            </select>
            <select
              class="rounded-md border border-slate-200 p-2 text-sm focus:border-primary focus:outline-none"
            >
              <option value="easy">简单</option>
              <option value="medium">中等</option>
            </select>
          </div>
          <div class="space-y-2">
            <input
              v-for="(_, idx) in newQuestionOptions"
              :key="idx"
              v-model="newQuestionOptions[idx]"
              class="w-full rounded border border-slate-200 p-2 text-sm focus:border-primary focus:outline-none"
              :placeholder="`选项 ${String.fromCharCode(65 + idx)}`"
            />
          </div>
        </div>
        <div class="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button
            class="px-4 py-2 text-sm text-slate-600"
            @click="showAddQuestion = false"
          >
            取消
          </button>
          <button
            class="rounded-md bg-primary px-4 py-2 text-sm text-white"
            @click="addQuestion"
          >
            保存
          </button>
        </div>
      </div>
    </div>

    <TreeBatchImportModal
      ref="treeBatchImportModalRef"
      @submit="importTreeBatch"
    />
    <QuestionBatchImportModal
      ref="questionBatchImportModalRef"
      @submit="importQuestionBatch"
    />
  </div>
</template>
<style>
/* 隐藏滚动条 */
::-webkit-scrollbar {
  display: none;
}
</style>
