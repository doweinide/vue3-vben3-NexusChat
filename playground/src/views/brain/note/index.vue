<script setup lang="ts">
import { ref } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { storeToRefs } from 'pinia';

import { useBrainKnowledgeStore, useBrainNoteStore } from '#/store/brain';

import BrainTree from '../components/brain-tree.vue';

const brainKnowledgeStore = useBrainKnowledgeStore();
const brainNoteStore = useBrainNoteStore();
const { knowledgeTreeData } = storeToRefs(brainKnowledgeStore);
const { notes } = storeToRefs(brainNoteStore);

const currentEditingId = ref<null | number>(null);
const showTreeModal = ref(false);

const editableTitle = ref('');
const editableContent = ref('');
const editableTag = ref('未分类');
const editableQuestions = ref<{ id: number; title: string; type: string }[]>(
  [],
);

function openNote(id: number) {
  const note = notes.value.find((item) => item.id === id);
  if (!note) return;
  currentEditingId.value = note.id;
  editableTitle.value = note.title;
  editableContent.value = note.content;
  editableTag.value = note.tag;
  editableQuestions.value = note.questions.map((q) => ({
    id: q.id,
    title: q.title,
    type: q.type,
  }));
}

function createNote() {
  currentEditingId.value = null;
  editableTitle.value = '';
  editableContent.value = '';
  editableTag.value = '未分类';
  editableQuestions.value = [];
}

function saveNote() {
  if (!editableTitle.value.trim()) return;
  if (currentEditingId.value) {
    const updatedNotes = notes.value.map((note) =>
      note.id === currentEditingId.value
        ? {
            ...note,
            title: editableTitle.value,
            content: editableContent.value,
            tag: editableTag.value,
          }
        : note,
    );
    brainNoteStore.setNotes(updatedNotes);
  } else {
    const today = new Date().toISOString().split('T')[0] ?? '';
    const newNote = {
      id: Date.now(),
      title: editableTitle.value,
      date: today,
      count: editableQuestions.value.length,
      tag: editableTag.value,
      content: editableContent.value,
      questions: editableQuestions.value.map((q) => ({
        ...q,
        options: [],
      })),
    };
    brainNoteStore.setNotes([newNote, ...notes.value]);
    currentEditingId.value = newNote.id;
  }
}

function generateQuestions() {
  if (!editableContent.value.trim()) return;
  editableQuestions.value = [
    {
      id: Date.now(),
      title: `${editableTitle.value || '知识点'} 的核心概念是什么？`,
      type: '单选题',
    },
    {
      id: Date.now() + 1,
      title: `${editableTitle.value || '知识点'} 的应用场景有哪些？`,
      type: '多选题',
    },
  ];
}

function selectTagNode(node: { title: string }) {
  editableTag.value = node.title;
  showTreeModal.value = false;
}
</script>

<template>
  <div class="h-full p-4">
    <div class="grid h-full grid-cols-12 gap-4">
      <div
        class="col-span-4 flex flex-col overflow-hidden rounded-md border border-slate-200 bg-card"
      >
        <div
          class="flex items-center justify-between border-b border-slate-100 bg-slate-50 p-3"
        >
          <h3 class="font-bold text-slate-800">笔记列表</h3>
          <button
            class="rounded p-1.5 text-primary transition hover:bg-blue-50"
            @click="createNote"
          >
            <IconifyIcon icon="fa-solid:plus" />
          </button>
        </div>
        <div class="flex-1 overflow-y-auto p-2">
          <div
            v-for="note in notes"
            :key="note.id"
            class="group mb-1 cursor-pointer rounded-lg border border-transparent p-3 transition hover:border-slate-100 hover:bg-slate-50"
            @click="openNote(note.id)"
          >
            <h4
              class="mb-1 text-sm font-bold text-slate-800 transition group-hover:text-primary"
            >
              {{ note.title }}
            </h4>
            <div
              class="flex items-center justify-between text-xs text-slate-400"
            >
              <span>{{ note.date }}</span>
              <span class="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500">
                {{ note.tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div
        class="col-span-8 flex flex-col overflow-hidden rounded-md border border-slate-200 bg-card p-6"
      >
        <div
          v-if="!currentEditingId && !editableTitle"
          class="flex h-full flex-col items-center justify-center text-slate-400"
        >
          <IconifyIcon icon="lucide:pencil" class="mb-2 text-3xl opacity-50" />
          <p class="text-sm">选择或新建笔记</p>
        </div>
        <div v-else class="flex h-full flex-col">
          <input
            v-model="editableTitle"
            type="text"
            class="mb-4 w-full border-b border-transparent pb-2 text-2xl font-bold focus:border-slate-200 focus:outline-none"
            placeholder="笔记标题"
          />
          <div class="mb-4 flex gap-3 text-xs text-slate-500">
            <button
              class="rounded bg-slate-100 px-2 py-1"
              @click="showTreeModal = true"
            >
              <IconifyIcon icon="lucide:tag" class="mr-1" />
              {{ editableTag }}
            </button>
            <span>{{ new Date().toISOString().split('T')[0] }}</span>
          </div>
          <textarea
            v-model="editableContent"
            class="flex-1 resize-none text-sm leading-relaxed text-slate-700 focus:outline-none"
            placeholder="输入笔记内容..."
          ></textarea>
          <div class="mt-4 border-t border-slate-100 pt-4">
            <div class="mb-2 flex items-center justify-between">
              <h4 class="text-sm font-bold text-slate-700">关联题目</h4>
              <div class="flex gap-2">
                <button
                  class="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600 hover:bg-slate-200"
                  @click="generateQuestions"
                >
                  AI 生成
                </button>
                <button
                  class="rounded bg-primary px-3 py-1 text-xs text-white hover:bg-blue-600"
                  @click="saveNote"
                >
                  保存
                </button>
              </div>
            </div>
            <div class="max-h-32 space-y-2 overflow-y-auto text-xs">
              <div
                v-if="editableQuestions.length === 0"
                class="py-4 text-center text-slate-400"
              >
                暂无关联题目
              </div>
              <div
                v-for="question in editableQuestions"
                :key="question.id"
                class="flex items-center justify-between rounded border border-slate-100 bg-slate-50 p-2"
              >
                <span class="flex-1 truncate text-slate-700">
                  {{ question.title }}
                </span>
                <span
                  class="ml-2 rounded bg-blue-100 px-1 text-[10px] text-primary"
                >
                  {{ question.type }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="showTreeModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm"
    >
      <div
        class="flex max-h-[80vh] w-[500px] flex-col rounded-md border border-slate-100 bg-card"
      >
        <div
          class="flex items-center justify-between border-b border-slate-100 p-4"
        >
          <h3 class="font-bold text-slate-800">选择知识点</h3>
          <button
            class="text-slate-400 hover:text-slate-600"
            @click="showTreeModal = false"
          >
            <IconifyIcon icon="lucide:x" />
          </button>
        </div>
        <div class="flex-1 overflow-y-auto p-4">
          <BrainTree :nodes="knowledgeTreeData" @select="selectTagNode" />
        </div>
      </div>
    </div>
  </div>
</template>
