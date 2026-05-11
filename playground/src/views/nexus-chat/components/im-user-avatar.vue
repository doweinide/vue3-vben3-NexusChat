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
    textLength?: number;
    wrapperClass?: string;
  }>(),
  {
    alt: 'Avatar',
    avatar: '',
    fallbackClass:
      'flex size-full items-center justify-center bg-white/10 text-[10px] font-semibold text-gray-200',
    name: '',
    textLength: 2,
    wrapperClass: 'size-8 overflow-hidden rounded-full ring-1 ring-white/10',
  },
);

const hasAvatar = computed(() => Boolean((props.avatar || '').trim()));

// 回退文案：默认取昵称前两个字，保证列表中始终有可识别头像标识
const avatarText = computed(() => {
  const source = (props.name || '').trim().replaceAll(/\s+/g, '');
  const text = [...source].slice(0, Math.max(1, props.textLength)).join('');
  return text || '?';
});
</script>

<template>
  <div :class="props.wrapperClass">
    <img
      v-if="hasAvatar"
      :src="props.avatar"
      :alt="props.alt"
      class="size-full object-cover"
    />
    <div v-else :class="props.fallbackClass">
      {{ avatarText }}
    </div>
  </div>
</template>
