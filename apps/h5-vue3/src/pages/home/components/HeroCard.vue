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
    class="relative mb-6 overflow-hidden rounded-2xl bg-[#1890ff] p-5 text-white transition active:scale-[0.98]"
  >
    <div class="mb-4 flex items-start justify-between">
      <div>
        <h2 class="text-[16px]">{{ props.title }}</h2>
        <p class="text-[12px] text-[#e0f2fe]">{{ props.subtitle }}</p>
      </div>
      <div class="rounded-lg bg-white/20 p-2">
        <VbenIcon icon="solar:magic-stick-2-outline" class="text-[18px]" />
      </div>
    </div>
    <div class="flex gap-3">
      <button
        class="flex-1 rounded-xl bg-white px-3 py-2 text-[12px] text-[#1890ff]"
        @click="onPrimary"
      >
        {{ props.primaryText }}
      </button>
      <button
        class="rounded-xl bg-black/20 px-4 py-2 text-[12px]"
        @click="onSecondary"
      >
        我的笔记
      </button>
    </div>
  </div>
</template>
