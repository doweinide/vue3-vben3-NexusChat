<script setup lang="ts">
import { IconifyIcon as BaseIcon } from '@vben/icons';

type IconProps = {
  class?: string;
  icon: string;
};

const props = defineProps<IconProps>();
</script>

<template>
  <BaseIcon :icon="props.icon" :class="props.class" />
</template>
