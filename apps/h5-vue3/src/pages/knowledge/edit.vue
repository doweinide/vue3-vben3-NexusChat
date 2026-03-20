<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { ElMessage } from 'element-plus';

import VbenIcon from '../../components/VbenIcon.vue';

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

// TODO: 转移到 store，如果是编辑模式，需要根据 id 获取题目详情
const form = reactive({
  id: route.query.id || '',
  type: '单选题',
  content: isEdit.value ? 'Vue3 中响应式系统的核心是基于什么实现的？' : '',
  options: isEdit.value
    ? [
        { label: 'A', value: 'Object.defineProperty' },
        { label: 'B', value: 'Proxy' },
        { label: 'C', value: 'Observer' },
        { label: 'D', value: 'Watcher' },
      ]
    : [
        { label: 'A', value: '' },
        { label: 'B', value: '' },
      ],
  answer: isEdit.value ? ['B'] : [],
  analysis: isEdit.value ? 'Vue3 使用 Proxy 来实现响应式数据拦截。' : '',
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
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 shrink-0 items-center justify-between border-b border-gray-100 bg-[#ffffff] px-4 shadow-sm"
    >
      <div class="flex items-center gap-3">
        <VbenIcon
          icon="mdi:arrow-left"
          class="cursor-pointer text-[24px] text-[#4b5563]"
          @click="back"
        />
        <h1 class="text-[18px] font-[700] text-[#1f2937]">{{ pageTitle }}</h1>
      </div>
      <div
        class="cursor-pointer text-[15px] font-[500] text-[#1890ff]"
        @click="save"
      >
        保存
      </div>
    </header>

    <main class="flex-1 overflow-y-auto p-4">
      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        class="hidden"
        @change="handleFileChange"
      />
      <div class="space-y-4">
        <div class="rounded-[16px] bg-[#ffffff] p-4 shadow-sm">
          <div class="mb-3 text-[14px] font-[500] text-[#374151]">快捷生成</div>
          <div class="grid grid-cols-3 gap-2">
            <button
              class="flex items-center justify-center gap-1.5 rounded-[10px] border border-blue-100 bg-blue-50 py-2 text-[12px] font-[500] text-[#2563eb] active:bg-blue-100"
              @click="openFileImport"
            >
              <VbenIcon icon="mdi:file-import-outline" class="text-[15px]" />
              JSON 文件
            </button>
            <button
              class="flex items-center justify-center gap-1.5 rounded-[10px] border border-indigo-100 bg-indigo-50 py-2 text-[12px] font-[500] text-[#4f46e5] active:bg-indigo-100"
              @click="activePopup = 'json'"
            >
              <VbenIcon icon="mdi:code-json" class="text-[15px]" />
              粘贴 JSON
            </button>
            <button
              class="flex items-center justify-center gap-1.5 rounded-[10px] border border-emerald-100 bg-emerald-50 py-2 text-[12px] font-[500] text-[#059669] active:bg-emerald-100"
              @click="activePopup = 'ai'"
            >
              <VbenIcon
                icon="solar:magic-stick-2-outline"
                class="text-[15px]"
              />
              AI 生成
            </button>
          </div>
          <div
            v-if="importedDrafts.length > 1"
            class="mt-3 rounded-[12px] bg-gray-50 p-2.5"
          >
            <div class="mb-2 text-[12px] font-[500] text-[#4b5563]">
              已导入草稿 {{ importedDrafts.length }} 题
            </div>
            <div class="max-h-24 space-y-1.5 overflow-y-auto">
              <div
                v-for="(item, idx) in importedDrafts"
                :key="`${item.content}-${idx}`"
                class="flex items-center justify-between rounded-[8px] bg-white px-2 py-1.5"
              >
                <div class="truncate pr-2 text-[12px] text-[#374151]">
                  {{ idx + 1 }}. {{ item.content }}
                </div>
                <button
                  class="shrink-0 rounded bg-blue-50 px-2 py-0.5 text-[11px] text-[#2563eb]"
                  @click="applyDraft(idx)"
                >
                  应用
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-[16px] bg-[#ffffff] p-4 shadow-sm">
          <div class="mb-2 text-[14px] font-[500] text-[#374151]">题型</div>
          <div class="flex gap-2">
            <div
              v-for="t in questionTypes"
              :key="t"
              class="cursor-pointer rounded-[8px] px-3 py-1.5 text-[13px] transition-colors"
              :class="
                form.type === t
                  ? 'bg-[#e6f7ff] font-[500] text-[#1890ff]'
                  : 'bg-gray-50 text-[#6b7280]'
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

        <div class="rounded-[16px] bg-[#ffffff] p-4 shadow-sm">
          <div class="mb-2 text-[14px] font-[500] text-[#374151]">题目内容</div>
          <el-input
            v-model="form.content"
            type="textarea"
            placeholder="请输入题目描述..."
            :autosize="{ minRows: 3 }"
            class="custom-el-textarea"
          />
        </div>

        <div
          v-if="form.type !== '判断题'"
          class="rounded-[16px] bg-[#ffffff] p-4 shadow-sm"
        >
          <div class="mb-3 flex items-center justify-between">
            <div class="text-[14px] font-[500] text-[#374151]">选项设置</div>
            <div
              class="flex cursor-pointer items-center gap-1 text-[13px] text-[#1890ff]"
              @click="addOption"
            >
              <VbenIcon icon="mdi:plus" class="text-[16px]" />
              添加选项
            </div>
          </div>
          <div class="space-y-3">
            <div
              v-for="(opt, index) in form.options"
              :key="index"
              class="flex items-center gap-3"
            >
              <div
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors"
                :class="
                  form.answer.includes(opt.label)
                    ? 'border-[#1890ff] bg-[#1890ff] text-[#ffffff]'
                    : 'border-gray-200 bg-gray-50 text-[#6b7280]'
                "
                @click="toggleAnswer(opt.label)"
              >
                {{ opt.label }}
              </div>
              <el-input
                v-model="opt.value"
                placeholder="请输入选项内容"
                class="custom-el-input flex-1"
              />
              <VbenIcon
                icon="mdi:close-circle-outline"
                class="cursor-pointer text-[20px] text-[#9ca3af] hover:text-[#ef4444]"
                @click="removeOption(index)"
              />
            </div>
          </div>
          <div class="mt-3 text-[12px] text-[#9ca3af]">
            * 点击选项字母可将其设为正确答案
          </div>
        </div>

        <div v-else class="rounded-[16px] bg-[#ffffff] p-4 shadow-sm">
          <div class="mb-3 text-[14px] font-[500] text-[#374151]">答案设置</div>
          <div class="flex gap-4">
            <div
              class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] border py-3 transition-colors"
              :class="
                form.answer.includes('正确')
                  ? 'border-[#10b981] bg-[#ecfdf5] text-[#10b981]'
                  : 'border-gray-100 bg-gray-50 text-[#6b7280]'
              "
              @click="form.answer = ['正确']"
            >
              <VbenIcon icon="mdi:check" class="text-[18px]" />
              正确
            </div>
            <div
              class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] border py-3 transition-colors"
              :class="
                form.answer.includes('错误')
                  ? 'border-[#ef4444] bg-[#fef2f2] text-[#ef4444]'
                  : 'border-gray-100 bg-gray-50 text-[#6b7280]'
              "
              @click="form.answer = ['错误']"
            >
              <VbenIcon icon="mdi:close" class="text-[18px]" />
              错误
            </div>
          </div>
        </div>

        <div class="rounded-[16px] bg-[#ffffff] p-4 shadow-sm">
          <div class="mb-2 text-[14px] font-[500] text-[#374151]">题目解析</div>
          <el-input
            v-model="form.analysis"
            type="textarea"
            placeholder="请输入答案解析..."
            :autosize="{ minRows: 3 }"
            class="custom-el-textarea"
          />
        </div>
      </div>
    </main>

    <el-drawer
      :model-value="activePopup === 'json'"
      direction="btt"
      size="65%"
      :with-header="false"
      class="custom-drawer"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-[#ffffff]"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[17px] font-[700] text-[#1f2937]">粘贴 JSON 导入</h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="activePopup = ''"
          />
        </div>
        <div class="flex-1 space-y-3 overflow-y-auto p-4">
          <el-input
            v-model="jsonImportText"
            type="textarea"
            :autosize="{ minRows: 8 }"
            :placeholder="jsonPlaceholder"
            class="custom-el-textarea"
          />
        </div>
        <div
          class="flex items-center justify-end gap-2 border-t border-gray-100 p-4"
        >
          <button
            class="rounded-[10px] border border-gray-200 px-4 py-2 text-[13px] text-[#6b7280]"
            @click="activePopup = ''"
          >
            取消
          </button>
          <button
            class="rounded-[10px] bg-[#1890ff] px-4 py-2 text-[13px] font-[500] text-white"
            @click="confirmJsonImport"
          >
            导入并应用
          </button>
        </div>
      </div>
    </el-drawer>

    <el-drawer
      :model-value="activePopup === 'ai'"
      direction="btt"
      size="58%"
      :with-header="false"
      class="custom-drawer"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-[#ffffff]"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[17px] font-[700] text-[#1f2937]">AI 生成题目</h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="activePopup = ''"
          />
        </div>
        <div class="flex-1 space-y-3 overflow-y-auto p-4">
          <div>
            <div class="mb-1 text-[13px] text-[#374151]">生成主题</div>
            <el-input
              v-model="aiTopic"
              placeholder="例如：Vue3 响应式、JS 原型链、CSS 布局"
              class="custom-el-input"
            />
          </div>
          <div>
            <div class="mb-1 text-[13px] text-[#374151]">生成数量</div>
            <el-input-number
              v-model="aiCount"
              :min="1"
              :max="10"
              :step="1"
              class="!w-full"
            />
          </div>
        </div>
        <div
          class="flex items-center justify-end gap-2 border-t border-gray-100 p-4"
        >
          <button
            class="rounded-[10px] border border-gray-200 px-4 py-2 text-[13px] text-[#6b7280]"
            @click="activePopup = ''"
          >
            取消
          </button>
          <button
            class="rounded-[10px] bg-[#1890ff] px-4 py-2 text-[13px] font-[500] text-white disabled:opacity-50"
            :disabled="aiGenerating"
            @click="generateByAI"
          >
            {{ aiGenerating ? '生成中...' : '开始生成' }}
          </button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>
