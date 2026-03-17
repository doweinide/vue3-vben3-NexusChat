<script setup lang="ts">
import { useRouter } from 'vue-router';

import VbenIcon from './VbenIcon.vue';

type TabKey = 'center' | 'home' | 'knowledge' | 'note';

const props = withDefaults(
  defineProps<{
    active?: TabKey;
  }>(),
  { active: 'home' },
);

const router = useRouter();

function goto(path: string): void {
  router.push(path);
}
</script>

<template>
  <nav
    class="absolute bottom-0 flex w-full border-t border-gray-100 bg-white/90 pb-2 backdrop-blur-md"
  >
    <div
      class="flex flex-1 cursor-pointer flex-col items-center justify-center"
      :class="props.active === 'home' ? 'text-[#1890ff]' : 'text-[#9ca3af]'"
      @click="goto('/')"
    >
      <div class="mb-1 flex h-8 w-12 items-center justify-center rounded-2xl">
        <VbenIcon icon="mdi:home-outline" class="text-[18px]" />
      </div>
      <span class="text-[10px]">首页</span>
    </div>

    <div
      class="flex flex-1 cursor-pointer flex-col items-center justify-center"
      :class="
        props.active === 'knowledge' ? 'text-[#1890ff]' : 'text-[#9ca3af]'
      "
      @click="goto('/knowledge')"
    >
      <div class="mb-1 flex h-8 w-12 items-center justify-center rounded-2xl">
        <VbenIcon icon="mdi:source-branch" class="text-[18px]" />
      </div>
      <span class="text-[10px]">知识</span>
    </div>

    <div class="relative -top-6">
      <div
        class="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-4 border-white shadow-lg"
        :class="props.active === 'home' ? 'bg-[#1890ff]' : 'bg-[#1890ff]'"
        @click="goto('/quiz')"
      >
        <VbenIcon icon="mdi:play" class="text-[22px] text-white" />
      </div>
    </div>

    <div
      class="flex flex-1 cursor-pointer flex-col items-center justify-center"
      :class="props.active === 'note' ? 'text-[#1890ff]' : 'text-[#9ca3af]'"
      @click="goto('/note')"
    >
      <div class="mb-1 flex h-8 w-12 items-center justify-center rounded-2xl">
        <VbenIcon icon="mdi:book-outline" class="text-[18px]" />
      </div>
      <span class="text-[10px]">笔记</span>
    </div>

    <div
      class="flex flex-1 cursor-pointer flex-col items-center justify-center"
      :class="props.active === 'center' ? 'text-[#1890ff]' : 'text-[#9ca3af]'"
      @click="goto('/center')"
    >
      <div class="mb-1 flex h-8 w-12 items-center justify-center rounded-2xl">
        <VbenIcon icon="mdi:account-circle-outline" class="text-[18px]" />
      </div>
      <span class="text-[10px]">我的</span>
    </div>
  </nav>
</template>
