<script setup lang="ts">
import { computed, ref } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { storeToRefs } from 'pinia';

import { useBrainKnowledgeStore } from '#/store/brain';

import BrainTree from '../components/brain-tree.vue';

const brainKnowledgeStore = useBrainKnowledgeStore();
const { knowledgeTreeData } = storeToRefs(brainKnowledgeStore);
const { findNodeById } = brainKnowledgeStore;

type QuestionItem = {
  difficulty: string;
  options?: string[];
  title: string;
  type: string;
};

const selectedNodeId = ref<null | number>(null);
const searchKeyword = ref('');
const showAddQuestion = ref(false);
const showBatchImport = ref(false);
const newQuestionTitle = ref('');
const newQuestionType = ref('单选题');
const newQuestionOptions = ref(['', '', '', '']);
const batchImportValue = ref('');
const questionsByNode = ref<Record<number, QuestionItem[]>>({});

const selectedNode = computed(() =>
  selectedNodeId.value ? findNodeById(selectedNodeId.value) : null,
);

const questions = computed<QuestionItem[]>(() => {
  if (!selectedNode.value) return [];
  const base: QuestionItem[] = [
    {
      title: `关于 ${selectedNode.value.title} 的基础概念题`,
      type: '单选题',
      difficulty: '简单',
    },
    {
      title: `${selectedNode.value.title} 的高级应用场景`,
      type: '多选题',
      difficulty: '困难',
    },
    {
      title: `${selectedNode.value.title} 代码填空`,
      type: '填空题',
      difficulty: '中等',
    },
  ];
  const extra = questionsByNode.value[selectedNode.value.id] ?? [];
  return [...extra, ...base];
});

function selectNode(id: number) {
  selectedNodeId.value = id;
}

function handleSelectNode(node: { id: number }) {
  selectNode(node.id);
}

function addQuestion() {
  if (!selectedNode.value || !newQuestionTitle.value.trim()) return;
  const item: QuestionItem = {
    title: newQuestionTitle.value.trim(),
    type: newQuestionType.value,
    difficulty: '中等',
    options: newQuestionOptions.value.filter((opt) => opt.trim()),
  };
  const list = questionsByNode.value[selectedNode.value.id] ?? [];
  questionsByNode.value = {
    ...questionsByNode.value,
    [selectedNode.value.id]: [item, ...list],
  };
  newQuestionTitle.value = '';
  newQuestionType.value = '单选题';
  newQuestionOptions.value = ['', '', '', ''];
  showAddQuestion.value = false;
}

function importBatch() {
  if (!selectedNode.value) return;
  try {
    const parsed = JSON.parse(batchImportValue.value);
    if (!Array.isArray(parsed)) return;
    const items = parsed
      .filter((item) => item && item.title)
      .map((item) => ({
        title: String(item.title),
        type: String(item.type ?? '单选题'),
        difficulty: String(item.difficulty ?? '中等'),
        options: Array.isArray(item.options) ? item.options.map(String) : [],
      }));
    const list = questionsByNode.value[selectedNode.value.id] ?? [];
    questionsByNode.value = {
      ...questionsByNode.value,
      [selectedNode.value.id]: [...items, ...list],
    };
    batchImportValue.value = '';
    showBatchImport.value = false;
  } catch {
    batchImportValue.value = '';
  }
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
                @click="showAddQuestion = true"
              >
                <IconifyIcon icon="lucide:plus" />
              </button>
              <button
                class="rounded-md p-2 text-slate-600 transition hover:bg-slate-200"
                @click="showBatchImport = true"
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
          <BrainTree
            :nodes="knowledgeTreeData"
            :selected-id="selectedNodeId"
            mode="manage"
            @select="handleSelectNode"
            @update:nodes="brainKnowledgeStore.setKnowledgeTreeData($event)"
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

    <div
      v-if="showBatchImport"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
    >
      <div
        class="flex max-h-[90vh] w-[520px] flex-col rounded-xl border border-slate-100 bg-white shadow-xl"
      >
        <div
          class="flex items-center justify-between border-b border-slate-100 p-4"
        >
          <h3 class="font-bold">批量导入</h3>
          <button @click="showBatchImport = false">
            <IconifyIcon icon="lucide:x" />
          </button>
        </div>
        <div class="flex-1 p-4">
          <textarea
            v-model="batchImportValue"
            class="h-64 w-full rounded-md border border-slate-200 p-3 font-mono text-xs focus:border-primary focus:outline-none"
            placeholder="Paste JSON here..."
          ></textarea>
        </div>
        <div class="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button
            class="px-4 py-2 text-sm text-slate-600"
            @click="showBatchImport = false"
          >
            取消
          </button>
          <button
            class="rounded-md bg-primary px-4 py-2 text-sm text-white"
            @click="importBatch"
          >
            导入
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<style>
/* 隐藏滚动条 */
::-webkit-scrollbar {
  display: none;
}
</style>
