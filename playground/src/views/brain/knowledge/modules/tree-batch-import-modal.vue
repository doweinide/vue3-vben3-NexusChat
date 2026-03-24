<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Button } from 'ant-design-vue';

type TreeImportNode = {
  children?: TreeImportNode[];
  title: string;
};

const emit = defineEmits<{
  submit: [TreeImportNode[]];
}>();

const importValue = ref('');
const treeImportJsonExample = JSON.stringify(
  [
    {
      title: '前端基础',
      children: [{ title: 'HTML5' }, { title: 'CSS3' }],
    },
    {
      title: 'JavaScript',
      children: [{ title: 'ES6+' }, { title: '原型与继承' }],
    },
  ],
  null,
  2,
);
const treeImportTextExample = [
  '前端基础',
  '  HTML5',
  '  CSS3',
  'JavaScript',
  '  ES6+',
  '  原型与继承',
].join('\n');

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const parsed = parseTreeInput(importValue.value);
    if (parsed.length === 0) {
      return;
    }
    emit('submit', parsed);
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
  downloadExampleFile('knowledge-tree-example.json', treeImportJsonExample);
}

function downloadTextExample() {
  downloadExampleFile('knowledge-tree-example.txt', treeImportTextExample);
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

function parseTreeInput(input: string): TreeImportNode[] {
  try {
    const parsed = JSON.parse(input);
    if (Array.isArray(parsed)) {
      return normalizeTreeImportNodes(parsed);
    }
  } catch {}
  return parseTreeText(input);
}

function normalizeTreeImportNodes(list: any[]): TreeImportNode[] {
  const normalized = list.map((item): null | TreeImportNode => {
    const title = String(item?.title ?? '').trim();
    if (!title) return null;
    return {
      title,
      children: Array.isArray(item.children)
        ? normalizeTreeImportNodes(item.children)
        : [],
    };
  });
  return normalized.filter((item): item is TreeImportNode => item !== null);
}

function parseTreeText(text: string): TreeImportNode[] {
  const lines = text
    .split('\n')
    .map((line) => line.replaceAll('\r', ''))
    .filter((line) => line.trim().length > 0);
  const roots: TreeImportNode[] = [];
  const stack: Array<{ level: number; node: TreeImportNode }> = [];

  for (const rawLine of lines) {
    const indent = getIndentLevel(rawLine);
    const title = rawLine
      .trim()
      .replace(/^[-*•]\s*/, '')
      .trim();
    if (!title) continue;
    const node: TreeImportNode = { title, children: [] };
    while (stack.length > 0 && stack[stack.length - 1]!.level >= indent) {
      stack.pop();
    }
    if (stack.length === 0) {
      roots.push(node);
    } else {
      const parent = stack[stack.length - 1]!.node;
      if (!parent.children) parent.children = [];
      parent.children.push(node);
    }
    stack.push({ level: indent, node });
  }
  return roots;
}

function getIndentLevel(line: string) {
  const match = line.match(/^[\t ]*/)?.[0] ?? '';
  const spaces = match.replaceAll('\t', '  ').length;
  return Math.floor(spaces / 2);
}
</script>

<template>
  <Modal title="知识树批量导入">
    <div class="space-y-3 p-2">
      <div class="flex items-center gap-2">
        <Button size="small" @click="downloadJsonExample">
          下载 JSON 示例
        </Button>
        <Button size="small" @click="downloadTextExample">下载文本示例</Button>
      </div>
      <textarea
        v-model="importValue"
        class="h-64 w-full rounded-md border border-slate-200 p-3 font-mono text-xs focus:border-primary focus:outline-none"
        placeholder="支持 JSON 数组，或缩进文本层级粘贴"
      ></textarea>
    </div>
  </Modal>
</template>
