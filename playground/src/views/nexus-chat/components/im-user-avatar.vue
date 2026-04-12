<script lang="ts" setup>
import { computed } from 'vue';

/**
 * 通用头像组件：
 * - 有头像 URL 时渲染图片
 * - 无头像时回退到昵称首字母
 */
const props = withDefaults(
  defineProps<{
    alt?: string;
    avatar?: string;
    fallbackClass?: string;
    name?: string;
    wrapperClass?: string;
  }>(),
  {
    alt: 'Avatar',
    avatar: '',
    fallbackClass:
      'flex size-full items-center justify-center bg-white/10 text-[10px] font-semibold text-gray-200',
    name: '',
    wrapperClass: 'size-8 overflow-hidden rounded-full ring-1 ring-white/10',
  },
);

// 回退文案：取昵称首字母，保证列表中始终有可识别头像标识
const avatarText = computed(() => {
  const source = (props.name || '').trim();
  return source.slice(0, 1).toUpperCase() || '?';
});
</script>

<template>
  <div :class="props.wrapperClass">
    <img
      v-if="props.avatar"
      :src="props.avatar"
      :alt="props.alt"
      class="size-full object-cover"
    />
    <div v-else :class="props.fallbackClass">
      {{ avatarText }}
    </div>
  </div>
</template>
