<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { ElMessage } from 'element-plus';

import VbenIcon from '../../components/VbenIcon.vue';

const router = useRouter();
const route = useRoute();

const isEdit = computed(() => !!route.query.id);
const pageTitle = computed(() => (isEdit.value ? '编辑题目' : '新增题目'));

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

function save(): void {
  if (!form.content) {
    ElMessage.warning('请输入题目内容');
    return;
  }
  if (form.options.some((opt) => !opt.value)) {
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
      <div class="space-y-4">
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
  </div>
</template>
