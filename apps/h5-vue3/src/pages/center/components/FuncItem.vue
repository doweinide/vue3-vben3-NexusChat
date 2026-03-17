<script setup lang="ts">
import VbenIcon from '../../../components/VbenIcon.vue';

const props = withDefaults(
  defineProps<{
    color?: string;
    icon: string;
    label: string;
  }>(),
  { color: '#3b82f6' },
);
</script>

<template>
  <div class="flex cursor-pointer flex-col items-center">
    <div
      class="mb-2 flex h-10 w-10 items-center justify-center rounded-xl text-[#ffffff]"
      :style="{ backgroundColor: props.color }"
    >
      <VbenIcon :icon="props.icon" class="text-[16px]" />
    </div>
    <span class="text-[12px] text-[#6b7280]">{{ props.label }}</span>
  </div>
</template>
