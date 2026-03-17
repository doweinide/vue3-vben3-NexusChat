<script setup lang="ts">
import VbenIcon from '../../../components/VbenIcon.vue';

const props = withDefaults(
  defineProps<{
    primaryText?: string;
    subtitle?: string;
    title: string;
  }>(),
  { subtitle: '', primaryText: '操作' },
);

const emit = defineEmits<{
  (e: 'primary'): void;
  (e: 'secondary'): void;
}>();

function onPrimary(): void {
  emit('primary');
}

function onSecondary(): void {
  emit('secondary');
}
</script>

<template>
  <div
    class="relative mb-6 overflow-hidden rounded-[16px] bg-[#1890ff] p-5 text-[#ffffff] transition active:scale-[0.98]"
  >
    <div class="mb-4 flex items-start justify-between">
      <div>
        <h2 class="text-[18px] font-[700]">{{ props.title }}</h2>
        <p class="mt-1 text-[12px] text-[#e0f2fe]">{{ props.subtitle }}</p>
      </div>
      <div class="rounded-[8px] bg-[#ffffff]/20 p-2">
        <VbenIcon icon="solar:magic-stick-2-outline" class="text-[18px]" />
      </div>
    </div>
    <div class="flex gap-3">
      <button
        class="flex-1 rounded-[12px] bg-[#ffffff] px-3 py-2 text-[13px] font-[500] text-[#1890ff]"
        @click="onPrimary"
      >
        {{ props.primaryText }}
      </button>
      <button
        class="rounded-[12px] bg-[#000000]/20 px-4 py-2 text-[13px] font-[500] text-[#ffffff]"
        @click="onSecondary"
      >
        我的笔记
      </button>
    </div>
  </div>
</template>
