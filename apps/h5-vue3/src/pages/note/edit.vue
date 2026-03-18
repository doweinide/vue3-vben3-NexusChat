<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { ElMessage, ElMessageBox } from 'element-plus';

import VbenIcon from '../../components/VbenIcon.vue';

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

// TODO: 转移到 store
const tree = ref([
  {
    id: 1,
    title: '前端基础',
    children: [
      { id: 11, title: 'HTML5', children: [] },
      { id: 12, title: 'CSS3', children: [] },
    ],
  },
  {
    id: 2,
    title: 'JavaScript',
    children: [
      { id: 21, title: 'ES6+', children: [] },
      { id: 22, title: '原型与继承', children: [] },
    ],
  },
]);

const questionsExpanded = ref(true);

// TODO: 转移到 store
const questions = ref([
  { id: 1, type: '单选', content: 'Vue3 中实现响应式的核心 API 是什么？' },
  { id: 2, type: '多选', content: '以下哪些是 ES6 的新特性？' },
]);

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
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 shrink-0 items-center justify-between border-b border-gray-100 bg-[#ffffff] px-4 shadow-sm"
    >
      <VbenIcon
        icon="mdi:arrow-left"
        class="cursor-pointer text-[24px] text-[#4b5563]"
        @click="back"
      />
      <h1 class="text-[18px] font-[700] text-[#1f2937]">
        {{ isEdit ? '编辑笔记' : '新建笔记' }}
      </h1>
      <span
        class="cursor-pointer text-[15px] font-[500] text-[#1890ff]"
        @click="saveNote"
      >
        保存
      </span>
    </header>

    <main class="flex flex-1 flex-col space-y-4 overflow-y-auto p-4 pb-8">
      <div
        class="rounded-[12px] border border-gray-100 bg-[#ffffff] p-2 shadow-sm"
      >
        <el-input
          v-model="editTitle"
          placeholder="请输入笔记标题"
          class="custom-el-input border-none !bg-transparent"
        />
      </div>

      <div
        class="flex items-center justify-between rounded-[12px] border border-gray-100 bg-[#ffffff] p-3 shadow-sm"
      >
        <span class="text-[14px] text-[#1f2937]">关联知识点</span>
        <el-tree-select
          v-model="editTagId"
          :data="tree"
          :props="{ label: 'title', value: 'id' }"
          placeholder="请选择"
          filterable
          class="w-[180px]"
        />
      </div>

      <div
        class="flex min-h-[200px] flex-col rounded-[12px] border border-gray-100 bg-[#ffffff] p-2 shadow-sm"
      >
        <el-input
          v-model="editContent"
          type="textarea"
          class="custom-el-textarea flex-1"
          placeholder="在此输入笔记内容..."
          :autosize="{ minRows: 8 }"
        />
      </div>

      <!-- 关联题目区域 -->
      <div
        class="overflow-hidden rounded-[16px] border border-gray-100 bg-[#ffffff] shadow-sm"
      >
        <div
          class="flex cursor-pointer items-center justify-between p-4 transition-colors active:bg-gray-50"
          @click="toggleQuestions"
        >
          <div class="flex items-center gap-2">
            <VbenIcon
              icon="mdi:format-list-checks"
              class="text-[20px] text-[#3b82f6]"
            />
            <h3 class="text-[16px] font-[700] text-[#1f2937]">
              关联题目 ({{ questions.length }})
            </h3>
          </div>
          <VbenIcon
            icon="mdi:chevron-down"
            class="text-[24px] text-[#9ca3af] transition-transform duration-300"
            :class="questionsExpanded ? 'rotate-180' : ''"
          />
        </div>

        <div v-show="questionsExpanded" class="border-t border-gray-50 p-4">
          <div class="mb-4 space-y-3">
            <div
              v-for="(q, idx) in questions"
              :key="q.id"
              class="flex gap-3 rounded-[12px] bg-gray-50 p-3"
            >
              <span class="shrink-0 text-[14px] font-[700] text-[#3b82f6]"
                >{{ idx + 1 }}.</span
              >
              <div>
                <span
                  class="mr-2 rounded bg-[#e0f2fe] px-1.5 py-0.5 align-middle text-[10px] text-[#3b82f6]"
                  >{{ q.type }}</span
                >
                <span class="text-[13px] text-[#374151]">{{ q.content }}</span>
              </div>
            </div>

            <div
              v-if="questions.length === 0"
              class="py-4 text-center text-[13px] text-[#9ca3af]"
            >
              暂无关联题目，快去生成吧
            </div>
          </div>

          <div class="flex gap-3">
            <button
              class="flex flex-1 items-center justify-center gap-2 rounded-[12px] border border-gray-200 bg-[#ffffff] py-2 text-[13px] font-[500] text-[#4b5563] shadow-sm transition-colors active:bg-gray-50"
              @click="manualAddQuestion"
            >
              <VbenIcon icon="mdi:pencil-outline" class="text-[16px]" />
              手动添加
            </button>
            <button
              class="flex flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#1890ff] py-2 text-[13px] font-[500] text-[#ffffff] shadow-sm transition-colors active:bg-blue-600"
              @click="aiGenerateQuestion"
            >
              <VbenIcon
                icon="solar:magic-stick-2-outline"
                class="text-[16px]"
              />
              AI 生成
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
