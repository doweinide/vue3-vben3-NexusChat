<script setup lang="ts">
import VbenIcon from './VbenIcon.vue';

const props = withDefaults(
  defineProps<{
    showBack?: boolean;
    title?: string;
  }>(),
  {
    title: '',
    showBack: true,
  },
);

const emit = defineEmits<{
  (e: 'back'): void;
}>();

// const router = useRouter();

function handleBack() {
  if (props.showBack === false) return;
  emit('back');
  // 如果没有父组件处理，默认调用 router.back() 或 router.push('/')
  // 这里为了通用性，最好由父组件自己处理，或者我们提供一个默认行为
  // 考虑到各个页面目前的 back 行为有些不同（有些回退，有些 push('/')），我们先让父组件处理
}
</script>

<template>
  <header
    class="relative z-10 flex h-14 shrink-0 items-center justify-between px-4 pt-2"
  >
    <!-- Left: Back Button or custom left content -->
    <div class="flex items-center gap-3">
      <slot name="left">
        <div
          v-if="showBack !== false"
          class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/60 text-slate-600 shadow-sm ring-1 ring-black/[0.03] backdrop-blur-md transition-colors active:bg-white/80"
          @click="handleBack"
        >
          <VbenIcon icon="solar:alt-arrow-left-outline" class="text-[18px]" />
        </div>
      </slot>
    </div>

    <!-- Center: Title -->
    <slot name="center">
      <h1
        v-if="title"
        class="absolute left-1/2 -translate-x-1/2 text-[18px] font-[700] tracking-wide text-slate-800"
      >
        {{ title }}
      </h1>
    </slot>

    <!-- Right: Custom actions -->
    <div class="flex items-center gap-3">
      <slot name="right"></slot>
    </div>
  </header>
</template>
