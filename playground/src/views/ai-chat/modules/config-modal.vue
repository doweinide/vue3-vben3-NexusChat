<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm, z } from '#/adapter/form';

interface AiConfig {
  apiKey: string;
  endpoint: string;
  model: string;
  temperature: number;
}

const emit = defineEmits<{
  save: [AiConfig];
  saveRemote: [AiConfig];
}>();

const schema: VbenFormSchema[] = [
  {
    component: 'Input',
    componentProps: {
      type: 'password',
    },
    fieldName: 'apiKey',
    label: 'API Key',
    rules: z.string().min(1, '请输入 API Key'),
  },
  {
    component: 'Input',
    fieldName: 'endpoint',
    label: 'Endpoint',
    rules: z.string().url('请输入合法 URL'),
  },
  {
    component: 'Input',
    fieldName: 'model',
    label: 'Model',
    rules: z.string().min(1, '请输入模型名称'),
  },
  {
    component: 'InputNumber',
    componentProps: {
      min: 0,
      max: 2,
      step: 0.1,
      precision: 1,
      style: { width: '100%' },
    },
    fieldName: 'temperature',
    label: 'Temperature',
    rules: z.number().min(0).max(2),
  },
];

const [Form, formApi] = useVbenForm({
  layout: 'vertical',
  schema,
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const values = await formApi.getValues();
    emit('save', {
      apiKey: String(values.apiKey ?? '').trim(),
      endpoint: String(values.endpoint ?? '').trim(),
      model: String(values.model ?? '').trim(),
      temperature: Number(values.temperature ?? 0.7),
    });
    modalApi.close();
  },
  onOpenChange(isOpen) {
    if (!isOpen) {
      return;
    }
    const data = modalApi.getData<AiConfig>();
    formApi.setValues({
      apiKey: data?.apiKey ?? '',
      endpoint: data?.endpoint ?? '',
      model: data?.model ?? '',
      temperature: data?.temperature ?? 0.7,
    });
  },
});

async function emitSaveRemote() {
  const { valid } = await formApi.validate();
  if (!valid) {
    return;
  }
  const values = await formApi.getValues();
  emit('saveRemote', {
    apiKey: String(values.apiKey ?? '').trim(),
    endpoint: String(values.endpoint ?? '').trim(),
    model: String(values.model ?? '').trim(),
    temperature: Number(values.temperature ?? 0.7),
  });
}
</script>

<template>
  <Modal title="AI 配置" class="w-[92vw] max-w-[560px]">
    <Form class="mx-4" />
    <div class="mx-4 mb-3 mt-1 flex justify-end">
      <button
        type="button"
        class="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50"
        @click="emitSaveRemote"
      >
        远端保存
      </button>
    </div>
  </Modal>
</template>
