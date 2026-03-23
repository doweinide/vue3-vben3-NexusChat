<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { ElMessage } from 'element-plus';

import ModernHeader from '../../components/ModernHeader.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import { useReviewDataStore } from '../../stores/knowledge';

const router = useRouter();
const route = useRoute();

const isEdit = computed(() => !!route.query.id);
const pageTitle = computed(() => (isEdit.value ? '编辑题目' : '新增题目'));
const jsonPlaceholder =
  '支持对象或数组，如 [{"type":"单选题","content":"题干","options":["A","B"],"answer":"A"}]';
const activePopup = ref<'' | 'ai' | 'json'>('');
const fileInput = ref<HTMLInputElement | null>(null);
const jsonImportText = ref('');
const aiTopic = ref((route.query.title as string) || 'Vue3 响应式');
const aiCount = ref(3);
const aiGenerating = ref(false);
const importedDrafts = ref<
  Array<{
    analysis: string;
    answer: string[];
    content: string;
    options: string[];
    type: string;
  }>
>([]);

const reviewDataStore = useReviewDataStore();
const editData = isEdit.value
  ? reviewDataStore.getQuestionById(route.query.id as string)
  : null;

const form = reactive({
  id: route.query.id || '',
  type: editData?.type || '单选题',
  content: editData?.content || '',
  options: editData?.options
    ? editData.options.map((opt, idx) => ({
        label: String.fromCodePoint(65 + idx),
        value: opt,
      }))
    : [
        { label: 'A', value: '' },
        { label: 'B', value: '' },
      ],
  answer: editData?.answer || [],
  analysis: editData?.analysis || '',
});

const questionTypes = ['单选题', '多选题', '判断题'];

function back(): void {
  router.back();
}

function addOption(): void {
  const nextLabel = String.fromCodePoint(65 + form.options.length);
  form.options.push({ label: nextLabel, value: '' });
}

function removeOption(index: number): void {
  if (form.options.length <= 2) {
    ElMessage.warning('至少保留两个选项');
    return;
  }
  form.options.splice(index, 1);
  // 重置 label
  form.options.forEach((opt, idx) => {
    opt.label = String.fromCodePoint(65 + idx);
  });
}

function setFormByDraft(draft: {
  analysis: string;
  answer: string[];
  content: string;
  options: string[];
  type: string;
}): void {
  form.type = draft.type;
  form.content = draft.content;
  form.analysis = draft.analysis;
  let options = ['正确', '错误'];
  if (draft.type !== '判断题') {
    options =
      draft.options.length >= 2 ? [...draft.options] : [...draft.options, ''];
  }
  form.options = options.map((value, index) => ({
    label: String.fromCodePoint(65 + index),
    value,
  }));
  if (draft.type === '单选题' || draft.type === '判断题') {
    form.answer = draft.answer.length > 0 ? [draft.answer[0]!] : [];
  } else {
    form.answer = [...draft.answer];
  }
}

function normalizeQuestionType(input: unknown): string {
  const value = String(input ?? '').trim();
  if (value.includes('判断')) return '判断题';
  if (value.includes('多')) return '多选题';
  return '单选题';
}

function normalizeQuestionDraft(raw: unknown) {
  const source = raw as Record<string, unknown>;
  const content = String(source.content ?? source.title ?? '').trim();
  if (!content) return null;
  const type = normalizeQuestionType(source.type);
  const rawOptions = Array.isArray(source.options)
    ? source.options.map((item) => String(item).trim()).filter(Boolean)
    : [];
  let options = ['正确', '错误'];
  if (type !== '判断题') {
    options = rawOptions.length >= 2 ? rawOptions : ['选项 A', '选项 B'];
  }
  const rawAnswer = source.answer;
  let answers: string[] = [];
  if (Array.isArray(rawAnswer)) {
    answers = rawAnswer.map((item) => String(item).trim()).filter(Boolean);
  } else if (rawAnswer !== undefined && rawAnswer !== null) {
    answers = [String(rawAnswer).trim()];
  }
  answers =
    type === '判断题'
      ? answers.map((ans) => {
          if (ans === 'true' || ans === '1') return '正确';
          if (ans === 'false' || ans === '0') return '错误';
          return ans.includes('错') ? '错误' : '正确';
        })
      : answers.map((ans) => {
          if (options.includes(ans)) {
            return String.fromCodePoint(65 + options.indexOf(ans));
          }
          return ans.toUpperCase();
        });
  return {
    type,
    content,
    options,
    answer: answers,
    analysis: String(source.analysis ?? source.explain ?? '').trim(),
  };
}

function applyImportedDrafts(
  drafts: Array<{
    analysis: string;
    answer: string[];
    content: string;
    options: string[];
    type: string;
  }>,
) {
  if (drafts.length === 0) {
    ElMessage.warning('未解析到可用题目');
    return;
  }
  importedDrafts.value = drafts;
  setFormByDraft(drafts[0]!);
  ElMessage.success(`已导入 ${drafts.length} 题，已加载第 1 题`);
}

function importFromJsonText(text: string) {
  try {
    const parsed = JSON.parse(text) as unknown;
    const list = (Array.isArray(parsed) ? parsed : [parsed])
      .map((item) => normalizeQuestionDraft(item))
      .filter(Boolean) as Array<{
      analysis: string;
      answer: string[];
      content: string;
      options: string[];
      type: string;
    }>;
    applyImportedDrafts(list);
    return true;
  } catch {
    ElMessage.error('JSON 解析失败，请检查格式');
    return false;
  }
}

function openFileImport(): void {
  fileInput.value?.click();
}

function handleFileChange(event: Event): void {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  file
    .text()
    .then((text) => {
      const ok = importFromJsonText(text);
      if (ok) jsonImportText.value = text;
      if (fileInput.value) fileInput.value.value = '';
    })
    .catch(() => {
      ElMessage.error('读取文件失败');
      if (fileInput.value) fileInput.value.value = '';
    });
}

function confirmJsonImport(): void {
  if (!jsonImportText.value.trim()) {
    ElMessage.warning('请输入 JSON 内容');
    return;
  }
  const ok = importFromJsonText(jsonImportText.value);
  if (ok) activePopup.value = '';
}

function applyDraft(index: number): void {
  const draft = importedDrafts.value[index];
  if (!draft) return;
  setFormByDraft(draft);
  ElMessage.success(`已加载第 ${index + 1} 题`);
}

function generateByAI(): void {
  if (!aiTopic.value.trim()) {
    ElMessage.warning('请输入 AI 生成主题');
    return;
  }
  const count = Math.min(10, Math.max(1, aiCount.value));
  aiGenerating.value = true;
  setTimeout(() => {
    const generated = Array.from({ length: count }, (_, idx) => ({
      type: getGeneratedType(idx),
      content: `${aiTopic.value} - AI 生成题目 ${idx + 1}`,
      options: getGeneratedOptions(idx),
      answer: getGeneratedAnswer(idx),
      analysis: `围绕「${aiTopic.value}」自动生成的解析要点。`,
    }));
    applyImportedDrafts(generated);
    aiGenerating.value = false;
    activePopup.value = '';
  }, 800);
}

function getGeneratedType(idx: number): string {
  if (idx % 3 === 0) return '多选题';
  if (idx % 2 === 0) return '判断题';
  return '单选题';
}

function getGeneratedOptions(idx: number): string[] {
  if (idx % 2 === 0) return ['正确', '错误'];
  return ['选项 A', '选项 B', '选项 C', '选项 D'];
}

function getGeneratedAnswer(idx: number): string[] {
  if (idx % 3 === 0) return ['A', 'C'];
  if (idx % 2 === 0) return ['正确'];
  return ['B'];
}

function save(): void {
  if (!form.content) {
    ElMessage.warning('请输入题目内容');
    return;
  }
  if (form.type !== '判断题' && form.options.some((opt) => !opt.value)) {
    ElMessage.warning('请输入完整的选项内容');
    return;
  }
  if (form.answer.length === 0) {
    ElMessage.warning('请设置正确答案');
    return;
  }

  ElMessage.success('保存成功');
  router.back();
}

function toggleAnswer(label: string): void {
  if (form.type === '单选题' || form.type === '判断题') {
    form.answer = [label];
  } else {
    const index = form.answer.indexOf(label);
    if (index === -1) {
      form.answer.push(label);
    } else {
      form.answer.splice(index, 1);
    }
  }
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
    <ModernHeader :title="pageTitle" @back="back">
      <template #right>
        <div
          class="flex h-8 cursor-pointer items-center justify-center rounded-full bg-blue-500/90 px-3 text-[13px] font-[600] text-white shadow-sm ring-1 ring-black/[0.03] backdrop-blur-md transition-colors active:bg-blue-600"
          @click="save"
        >
          保存
        </div>
      </template>
    </ModernHeader>

    <main class="relative z-10 flex-1 overflow-y-auto p-4 pb-12">
      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        class="hidden"
        @change="handleFileChange"
      />
      <div class="space-y-4">
        <!-- Quick Generate Section -->
        <div
          class="rounded-[24px] bg-white/80 p-5 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
        >
          <div class="mb-3 flex items-center gap-2">
            <VbenIcon
              icon="solar:bolt-circle-bold-duotone"
              class="text-[18px] text-amber-500"
            />
            <span class="text-[15px] font-[700] text-slate-800">快捷生成</span>
          </div>
          <div class="grid grid-cols-3 gap-2.5">
            <button
              class="flex flex-col items-center justify-center gap-1.5 rounded-[16px] border border-slate-100 bg-white py-3 shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-transform active:scale-[0.96]"
              @click="openFileImport"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-500"
              >
                <VbenIcon
                  icon="solar:file-download-bold-duotone"
                  class="text-[18px]"
                />
              </div>
              <span class="text-[12px] font-[600] text-slate-600"
                >导入文件</span
              >
            </button>
            <button
              class="flex flex-col items-center justify-center gap-1.5 rounded-[16px] border border-slate-100 bg-white py-3 shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-transform active:scale-[0.96]"
              @click="activePopup = 'json'"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-500"
              >
                <VbenIcon
                  icon="solar:code-circle-bold-duotone"
                  class="text-[18px]"
                />
              </div>
              <span class="text-[12px] font-[600] text-slate-600"
                >粘贴 JSON</span
              >
            </button>
            <button
              class="flex flex-col items-center justify-center gap-1.5 rounded-[16px] border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 py-3 shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-transform active:scale-[0.96]"
              @click="activePopup = 'ai'"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm"
              >
                <VbenIcon icon="solar:magic-stick-3-bold" class="text-[18px]" />
              </div>
              <span class="text-[12px] font-[600] text-emerald-700"
                >AI 生成</span
              >
            </button>
          </div>

          <!-- Drafts List -->
          <div
            v-if="importedDrafts.length > 1"
            class="mt-4 overflow-hidden rounded-[16px] bg-slate-50 ring-1 ring-slate-100/80"
          >
            <div
              class="flex items-center justify-between bg-slate-100/50 px-3 py-2"
            >
              <span class="text-[12px] font-[600] text-slate-500"
                >已导入 {{ importedDrafts.length }} 道草稿题</span
              >
            </div>
            <div class="max-h-32 space-y-1.5 overflow-y-auto p-2">
              <div
                v-for="(item, idx) in importedDrafts"
                :key="`${item.content}-${idx}`"
                class="flex items-center justify-between rounded-[12px] bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.02]"
              >
                <div
                  class="truncate pr-3 text-[13px] font-medium text-slate-700"
                >
                  <span class="mr-1 text-slate-400">{{ idx + 1 }}.</span
                  >{{ item.content }}
                </div>
                <button
                  class="shrink-0 rounded-[8px] bg-blue-50 px-2.5 py-1 text-[11px] font-[600] text-blue-600 transition-colors active:bg-blue-100"
                  @click="applyDraft(idx)"
                >
                  应用
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Question Type -->
        <div
          class="rounded-[24px] bg-white/80 p-5 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
        >
          <div class="mb-3 text-[15px] font-[700] text-slate-800">选择题型</div>
          <div class="flex gap-2.5">
            <div
              v-for="t in questionTypes"
              :key="t"
              class="flex-1 cursor-pointer rounded-[14px] py-2.5 text-center text-[14px] font-[600] transition-all"
              :class="
                form.type === t
                  ? 'bg-blue-500 text-white shadow-[0_2px_10px_rgba(59,130,246,0.3)]'
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
              "
              @click="
                () => {
                  form.type = t;
                  form.answer = [];
                }
              "
            >
              {{ t }}
            </div>
          </div>
        </div>

        <!-- Question Content -->
        <div
          class="rounded-[24px] bg-white/80 p-5 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
        >
          <div class="mb-3 text-[15px] font-[700] text-slate-800">题目描述</div>
          <div class="rounded-[16px] bg-slate-50 p-1">
            <el-input
              v-model="form.content"
              type="textarea"
              placeholder="请输入题目描述..."
              :autosize="{ minRows: 4 }"
              class="custom-edit-content-input"
            />
          </div>
        </div>

        <!-- Options Section -->
        <div
          v-if="form.type !== '判断题'"
          class="rounded-[24px] bg-white/80 p-5 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
        >
          <div class="mb-4 flex items-center justify-between">
            <div class="text-[15px] font-[700] text-slate-800">选项设置</div>
            <div
              class="flex cursor-pointer items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[12px] font-[600] text-blue-600 transition-colors active:bg-blue-100"
              @click="addOption"
            >
              <VbenIcon icon="solar:add-circle-bold" class="text-[14px]" />
              添加选项
            </div>
          </div>
          <div class="space-y-3">
            <div
              v-for="(opt, index) in form.options"
              :key="index"
              class="flex items-center gap-3"
            >
              <!-- Option Label / Answer Toggle -->
              <div
                class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-[15px] font-[700] transition-all"
                :class="
                  form.answer.includes(opt.label)
                    ? 'bg-emerald-500 text-white shadow-[0_2px_10px_rgba(16,185,129,0.3)]'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                "
                @click="toggleAnswer(opt.label)"
              >
                {{ opt.label }}
              </div>
              <!-- Option Input -->
              <div class="flex-1 rounded-[14px] bg-slate-50 px-3 py-1">
                <el-input
                  v-model="opt.value"
                  placeholder="请输入选项内容"
                  class="custom-option-input"
                />
              </div>
              <!-- Delete Button -->
              <div
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-red-50 hover:text-red-500"
                @click="removeOption(index)"
              >
                <VbenIcon
                  icon="solar:trash-bin-trash-bold"
                  class="text-[18px]"
                />
              </div>
            </div>
          </div>
          <div
            class="mt-4 flex items-center gap-1.5 rounded-[10px] bg-emerald-50/50 p-2 text-[12px] font-medium text-emerald-500"
          >
            <VbenIcon
              icon="solar:info-circle-bold-duotone"
              class="text-[14px]"
            />
            点击左侧字母块可将其设为正确答案
          </div>
        </div>

        <!-- True/False Section -->
        <div
          v-else
          class="rounded-[24px] bg-white/80 p-5 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
        >
          <div class="mb-4 text-[15px] font-[700] text-slate-800">正确答案</div>
          <div class="flex gap-4">
            <div
              class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[16px] py-3.5 text-[15px] font-[700] transition-all"
              :class="
                form.answer.includes('正确')
                  ? 'bg-emerald-500 text-white shadow-[0_2px_15px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
              "
              @click="form.answer = ['正确']"
            >
              <VbenIcon icon="solar:check-circle-bold" class="text-[20px]" />
              正确
            </div>
            <div
              class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[16px] py-3.5 text-[15px] font-[700] transition-all"
              :class="
                form.answer.includes('错误')
                  ? 'bg-red-500 text-white shadow-[0_2px_15px_rgba(239,68,68,0.3)]'
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
              "
              @click="form.answer = ['错误']"
            >
              <VbenIcon icon="solar:close-circle-bold" class="text-[20px]" />
              错误
            </div>
          </div>
        </div>

        <!-- Analysis Section -->
        <div
          class="rounded-[24px] bg-white/80 p-5 shadow-[0_2px_15px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
        >
          <div class="mb-3 text-[15px] font-[700] text-slate-800">答案解析</div>
          <div class="rounded-[16px] bg-slate-50 p-1">
            <el-input
              v-model="form.analysis"
              type="textarea"
              placeholder="请输入答案解析..."
              :autosize="{ minRows: 4 }"
              class="custom-edit-content-input"
            />
          </div>
        </div>
      </div>
    </main>

    <!-- JSON Import Drawer -->
    <el-drawer
      :model-value="activePopup === 'json'"
      direction="btt"
      size="70%"
      :with-header="false"
      class="custom-drawer !bg-transparent"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[28px] bg-[#F2F2F7] shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
      >
        <div class="flex w-full items-center justify-center pb-1 pt-3">
          <div class="h-1.5 w-12 rounded-full bg-slate-300"></div>
        </div>
        <div class="flex shrink-0 items-center justify-between px-5 pb-3 pt-2">
          <h3 class="text-[18px] font-[700] tracking-wide text-slate-800">
            粘贴 JSON 导入
          </h3>
          <div
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-200/60 text-slate-500 transition-colors active:bg-slate-300/60"
            @click="activePopup = ''"
          >
            <VbenIcon icon="mdi:close" class="text-[16px]" />
          </div>
        </div>
        <div class="flex-1 overflow-y-auto px-4 pb-4">
          <div
            class="rounded-[20px] bg-white p-2 shadow-sm ring-1 ring-black/[0.03]"
          >
            <el-input
              v-model="jsonImportText"
              type="textarea"
              :autosize="{ minRows: 12 }"
              :placeholder="jsonPlaceholder"
              class="custom-edit-content-input"
            />
          </div>
        </div>
        <div
          class="pb-safe flex items-center gap-3 bg-white px-5 py-4 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]"
        >
          <button
            class="flex-1 rounded-[16px] bg-slate-100 py-3 text-[15px] font-[600] text-slate-600 transition-colors active:bg-slate-200"
            @click="activePopup = ''"
          >
            取消
          </button>
          <button
            class="flex-1 rounded-[16px] bg-blue-500 py-3 text-[15px] font-[600] text-white shadow-[0_2px_10px_rgba(59,130,246,0.3)] transition-colors active:bg-blue-600"
            @click="confirmJsonImport"
          >
            导入并应用
          </button>
        </div>
      </div>
    </el-drawer>

    <!-- AI Generate Drawer -->
    <el-drawer
      :model-value="activePopup === 'ai'"
      direction="btt"
      size="60%"
      :with-header="false"
      class="custom-drawer !bg-transparent"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[28px] bg-[#F2F2F7] shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
      >
        <div class="flex w-full items-center justify-center pb-1 pt-3">
          <div class="h-1.5 w-12 rounded-full bg-slate-300"></div>
        </div>
        <div class="flex shrink-0 items-center justify-between px-5 pb-3 pt-2">
          <h3
            class="flex items-center gap-2 text-[18px] font-[700] tracking-wide text-slate-800"
          >
            <VbenIcon
              icon="solar:magic-stick-3-bold"
              class="text-[22px] text-emerald-500"
            />
            AI 生成题目
          </h3>
          <div
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-200/60 text-slate-500 transition-colors active:bg-slate-300/60"
            @click="activePopup = ''"
          >
            <VbenIcon icon="mdi:close" class="text-[16px]" />
          </div>
        </div>
        <div class="flex-1 space-y-4 overflow-y-auto px-4 pb-4">
          <div
            class="rounded-[20px] bg-white p-5 shadow-sm ring-1 ring-black/[0.03]"
          >
            <div class="mb-4">
              <div class="mb-2 text-[14px] font-[600] text-slate-700">
                生成主题
              </div>
              <el-input
                v-model="aiTopic"
                placeholder="例如：Vue3 响应式、JS 原型链、CSS 布局"
                class="custom-drawer-input"
              />
            </div>
            <div>
              <div class="mb-2 text-[14px] font-[600] text-slate-700">
                生成数量 (1-10)
              </div>
              <el-input-number
                v-model="aiCount"
                :min="1"
                :max="10"
                :step="1"
                class="custom-number-input !w-full"
              />
            </div>
          </div>
        </div>
        <div
          class="pb-safe flex items-center gap-3 bg-white px-5 py-4 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]"
        >
          <button
            class="flex-1 rounded-[16px] bg-slate-100 py-3 text-[15px] font-[600] text-slate-600 transition-colors active:bg-slate-200"
            @click="activePopup = ''"
          >
            取消
          </button>
          <button
            class="flex flex-1 items-center justify-center gap-2 rounded-[16px] bg-gradient-to-r from-emerald-400 to-teal-500 py-3 text-[15px] font-[600] text-white shadow-[0_2px_10px_rgba(16,185,129,0.3)] transition-all active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100"
            :disabled="aiGenerating"
            @click="generateByAI"
          >
            <VbenIcon
              v-if="aiGenerating"
              icon="line-md:loading-twotone-loop"
              class="text-[20px]"
            />
            {{ aiGenerating ? '生成中...' : '开始生成' }}
          </button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
/* Textarea Override for Edit Form */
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

/* Option Input Override */
:deep(.custom-option-input .el-input__wrapper) {
  padding: 0;
  background-color: transparent !important;
  box-shadow: none !important;
}

:deep(.custom-option-input .el-input__inner) {
  font-size: 15px;
  font-weight: 500;
  color: #334155;
}

:deep(.custom-option-input .el-input__inner::placeholder) {
  color: #94a3b8;
}

/* Drawer Input Override */
:deep(.custom-drawer-input .el-input__wrapper) {
  padding: 8px 16px;
  background-color: #f8fafc !important;
  border-radius: 12px !important;
  box-shadow: none !important;
}

:deep(.custom-drawer-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #10b981 !important;
}

/* Number Input Override */
:deep(.custom-number-input .el-input__wrapper) {
  background-color: #f8fafc !important;
  border-radius: 12px !important;
  box-shadow: none !important;
}
</style>
