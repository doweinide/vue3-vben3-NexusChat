<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Button } from 'ant-design-vue';

const emit = defineEmits<{
  submit: [string];
}>();

const importValue = ref('');
const questionImportJsonExample = JSON.stringify(
  [
    {
      title: 'Vue3 响应式核心 API 是什么？',
      type: 'single',
      difficulty: 'easy',
      options: ['A. ref', 'B. watch', 'C. computed', 'D. emit'],
      answer: 'A',
      analysis: 'ref 是最基础的响应式 API。',
    },
    {
      title: '以下哪些属于 Vue 组件通信方式？',
      type: 'multiple',
      difficulty: 'medium',
      options: ['A. props', 'B. emit', 'C. provide/inject', 'D. v-if'],
      answer: ['A', 'B', 'C'],
      analysis: 'props/emit/provide-inject 都是通信方案。',
    },
  ],
  null,
  2,
);

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    emit('submit', importValue.value);
    importValue.value = '';
    modalApi.close();
  },
  onOpenChange(isOpen) {
    if (!isOpen) {
      importValue.value = '';
    }
  },
});

function open() {
  modalApi.open();
}

function downloadJsonExample() {
  downloadExampleFile('question-batch-example.json', questionImportJsonExample);
}

defineExpose({ open });

function downloadExampleFile(fileName: string, content: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <Modal title="题目批量导入">
    <div class="space-y-3 p-2">
      <div class="flex items-center gap-2">
        <Button size="small" @click="downloadJsonExample">下载示例</Button>
      </div>
      <textarea
        v-model="importValue"
        class="h-64 w-full rounded-md border border-slate-200 p-3 font-mono text-xs focus:border-primary focus:outline-none"
        placeholder="粘贴题目 JSON 数组"
      ></textarea>
    </div>
  </Modal>
</template>
