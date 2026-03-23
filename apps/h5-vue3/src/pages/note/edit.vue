<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';

import ModernHeader from '../../components/ModernHeader.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import { useTreeDataStore } from '../../stores/knowledge';
import { useNoteDataStore } from '../../stores/note';

const router = useRouter();
const route = useRoute();

const isEdit = computed(() => !!route.query.id);

const editTitle = ref('');
const editContent = ref('');
const editTagId = ref<number | string>('');

// 记录初始值用于判断是否修改
const initialTitle = ref('');
const initialContent = ref('');
const initialTagId = ref<number | string>('');

const treeDataStore = useTreeDataStore();
const { tree } = storeToRefs(treeDataStore);

const noteDataStore = useNoteDataStore();
const { editQuestions: questions } = storeToRefs(noteDataStore);

const questionsExpanded = ref(true);

if (isEdit.value) {
  // mock load data
  editTitle.value = 'Vue3 响应式原理笔记';
  editContent.value = 'Vue3 使用 Proxy 来实现响应式...';
  editTagId.value = 11;

  initialTitle.value = editTitle.value;
  initialContent.value = editContent.value;
  initialTagId.value = editTagId.value;
}

const isDirty = computed(() => {
  return (
    editTitle.value !== initialTitle.value ||
    editContent.value !== initialContent.value ||
    editTagId.value !== initialTagId.value
  );
});

function back(): void {
  if (isDirty.value) {
    ElMessageBox.confirm('退出后未保存的内容将丢失，是否继续？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        router.back();
      })
      .catch(() => {});
  } else {
    router.back();
  }
}

function saveNote(): void {
  if (!editTitle.value.trim()) {
    ElMessage.warning('请输入笔记标题');
    return;
  }
  ElMessage.success('保存成功');

  initialTitle.value = editTitle.value;
  initialContent.value = editContent.value;
  initialTagId.value = editTagId.value;

  router.back();
}

function toggleQuestions(): void {
  questionsExpanded.value = !questionsExpanded.value;
}

function manualAddQuestion(): void {
  ElMessage.info('功能开发中');
}

function aiGenerateQuestion(): void {
  ElMessage.success('AI 已开始分析笔记并生成题目...');
  setTimeout(() => {
    questions.value.push({
      id: Date.now(),
      type: '单选',
      content: '这是由 AI 自动生成的新题目？',
    });
    ElMessage.success('题目生成完成！');
  }, 1000);
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#F2F2F7] font-sans">
    <!-- Top Background Decoration -->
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
    <ModernHeader :title="isEdit ? '编辑笔记' : '新建笔记'" @back="back">
      <template #right>
        <div
          class="flex h-8 cursor-pointer items-center justify-center rounded-full bg-blue-500/90 px-3 text-[13px] font-[600] text-white shadow-sm ring-1 ring-black/[0.03] backdrop-blur-md transition-colors active:bg-blue-600"
          @click="saveNote"
        >
          保存
        </div>
      </template>
    </ModernHeader>

    <main
      class="relative z-10 flex flex-1 flex-col space-y-4 overflow-y-auto p-4 pb-8"
    >
      <!-- Title Input -->
      <div
        class="overflow-hidden rounded-[20px] bg-white/80 p-1 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <el-input
          v-model="editTitle"
          placeholder="请输入笔记标题"
          class="custom-edit-title-input"
        />
      </div>

      <!-- Tag Select -->
      <div
        class="flex items-center justify-between rounded-[20px] bg-white/80 p-4 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <div class="flex items-center gap-2">
          <div
            class="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-500"
          >
            <VbenIcon
              icon="solar:branching-paths-up-bold-duotone"
              class="text-[16px]"
            />
          </div>
          <span class="text-[15px] font-[600] text-slate-700">关联知识点</span>
        </div>
        <el-tree-select
          v-model="editTagId"
          :data="tree"
          :props="{ label: 'title', value: 'id' }"
          placeholder="请选择"
          filterable
          class="custom-tree-select w-[160px]"
        />
      </div>

      <!-- Content Textarea -->
      <div
        class="flex min-h-[240px] flex-col overflow-hidden rounded-[24px] bg-white/80 p-2 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <el-input
          v-model="editContent"
          type="textarea"
          class="custom-edit-content-input flex-1"
          placeholder="在此输入笔记内容..."
          :autosize="{ minRows: 10 }"
        />
      </div>

      <!-- Questions Section -->
      <div
        class="overflow-hidden rounded-[24px] bg-white/80 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <div
          class="flex cursor-pointer items-center justify-between p-4 transition-colors active:bg-slate-50/50"
          @click="toggleQuestions"
        >
          <div class="flex items-center gap-2.5">
            <div
              class="flex h-8 w-8 items-center justify-center rounded-[10px] bg-indigo-50 text-indigo-500"
            >
              <VbenIcon
                icon="solar:clipboard-list-bold-duotone"
                class="text-[18px]"
              />
            </div>
            <h3 class="text-[16px] font-[700] text-slate-800">
              关联题目
              <span
                class="ml-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[13px] font-[600] text-indigo-500"
                >{{ questions.length }}</span
              >
            </h3>
          </div>
          <VbenIcon
            icon="solar:alt-arrow-down-outline"
            class="text-[20px] text-slate-400 transition-transform duration-300"
            :class="questionsExpanded ? 'rotate-180' : ''"
          />
        </div>

        <div
          v-show="questionsExpanded"
          class="border-t border-slate-100/60 p-4"
        >
          <div class="mb-5 space-y-3">
            <div
              v-for="(q, idx) in questions"
              :key="q.id"
              class="flex items-start gap-3 rounded-[16px] bg-slate-50/50 p-3 ring-1 ring-slate-100/80"
            >
              <span
                class="mt-0.5 shrink-0 text-[14px] font-[800] text-indigo-500"
                >{{ idx + 1 }}.</span
              >
              <div class="flex-1 leading-relaxed">
                <span
                  class="mr-2 rounded-[6px] bg-indigo-100/50 px-1.5 py-0.5 align-text-bottom text-[10px] font-[600] text-indigo-600"
                  >{{ q.type }}</span
                >
                <span class="text-[14px] text-slate-700">{{ q.content }}</span>
              </div>
            </div>

            <div
              v-if="questions.length === 0"
              class="flex flex-col items-center justify-center py-6 text-slate-400"
            >
              <VbenIcon
                icon="solar:box-minimalistic-line-duotone"
                class="mb-2 text-[32px] opacity-50"
              />
              <span class="text-[13px]">暂无关联题目，快去生成吧</span>
            </div>
          </div>

          <div class="flex gap-3">
            <button
              class="flex flex-1 items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white py-2.5 text-[14px] font-[600] text-slate-600 shadow-sm transition-transform active:scale-[0.98] active:bg-slate-50"
              @click="manualAddQuestion"
            >
              <VbenIcon
                icon="solar:pen-new-square-bold-duotone"
                class="text-[18px]"
              />
              手动添加
            </button>
            <button
              class="flex flex-1 items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-blue-500 to-indigo-500 py-2.5 text-[14px] font-[600] text-white shadow-[0_2px_15px_rgba(79,70,229,0.3)] transition-transform active:scale-[0.98] active:opacity-90"
              @click="aiGenerateQuestion"
            >
              <VbenIcon icon="solar:magic-stick-3-bold" class="text-[18px]" />
              AI 生成
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Title Input Override */
:deep(.custom-edit-title-input .el-input__wrapper) {
  padding: 8px 12px;
  background-color: transparent !important;
  box-shadow: none !important;
}

:deep(.custom-edit-title-input .el-input__inner) {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

:deep(.custom-edit-title-input .el-input__inner::placeholder) {
  font-weight: 500;
  color: #94a3b8;
}

/* Tree Select Override */
:deep(.custom-tree-select .el-input__wrapper) {
  background-color: #f8fafc !important;
  border-radius: 10px;
  box-shadow: none !important;
}

:deep(.custom-tree-select .el-input__inner) {
  font-weight: 600;
  color: #334155;
  text-align: right;
}

/* Content Textarea Override */
:deep(.custom-edit-content-input .el-textarea__inner) {
  padding: 12px;
  font-size: 15px;
  line-height: 1.6;
  color: #334155;
  resize: none;
  background-color: transparent !important;
  box-shadow: none !important;
}

:deep(.custom-edit-content-input .el-textarea__inner::placeholder) {
  color: #94a3b8;
}
</style>
