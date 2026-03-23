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
    class="pb-safe absolute bottom-0 z-50 flex w-full border-t border-slate-100/60 bg-white/80 pt-1 shadow-[0_-10px_30px_rgb(0,0,0,0.02)] backdrop-blur-xl"
  >
    <!-- Home Tab -->
    <div
      class="group flex flex-1 cursor-pointer flex-col items-center justify-center pb-1 pt-2"
      @click="goto('/')"
    >
      <div
        class="ease-[cubic-bezier(0.34,1.56,0.64,1)] mb-1 flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300"
        :class="
          props.active === 'home'
            ? 'scale-110 bg-blue-100/80 text-blue-600 shadow-[0_2px_8px_rgba(59,130,246,0.2)] ring-1 ring-blue-200/50'
            : 'scale-100 bg-transparent text-slate-400 group-hover:bg-slate-100/50 group-hover:text-slate-500'
        "
      >
        <VbenIcon
          :icon="
            props.active === 'home'
              ? 'solar:home-smile-bold-duotone'
              : 'solar:home-smile-linear'
          "
          class="text-[22px] transition-transform duration-300"
        />
      </div>
      <span
        class="text-[10px] font-[600] transition-all duration-300"
        :class="
          props.active === 'home'
            ? 'text-blue-600 opacity-100'
            : 'text-slate-400 opacity-70 group-hover:opacity-100'
        "
        >首页</span
      >
    </div>

    <!-- Knowledge Tab -->
    <div
      class="group flex flex-1 cursor-pointer flex-col items-center justify-center pb-1 pt-2"
      @click="goto('/knowledge')"
    >
      <div
        class="ease-[cubic-bezier(0.34,1.56,0.64,1)] mb-1 flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300"
        :class="
          props.active === 'knowledge'
            ? 'scale-110 bg-blue-100/80 text-blue-600 shadow-[0_2px_8px_rgba(59,130,246,0.2)] ring-1 ring-blue-200/50'
            : 'scale-100 bg-transparent text-slate-400 group-hover:bg-slate-100/50 group-hover:text-slate-500'
        "
      >
        <VbenIcon
          :icon="
            props.active === 'knowledge'
              ? 'solar:branching-paths-up-bold-duotone'
              : 'solar:branching-paths-up-linear'
          "
          class="text-[22px] transition-transform duration-300"
        />
      </div>
      <span
        class="text-[10px] font-[600] transition-all duration-300"
        :class="
          props.active === 'knowledge'
            ? 'text-blue-600 opacity-100'
            : 'text-slate-400 opacity-70 group-hover:opacity-100'
        "
        >知识</span
      >
    </div>

    <!-- Quiz Center Button -->
    <div class="relative -top-5 flex w-16 shrink-0 flex-col items-center">
      <div
        class="ease-[cubic-bezier(0.34,1.56,0.64,1)] group flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full border-[4px] border-[#F2F2F7] bg-gradient-to-tr from-blue-600 to-indigo-500 p-1 shadow-[0_8px_20px_rgba(59,130,246,0.35)] transition-all duration-300 hover:scale-105 active:scale-95"
        @click="goto('/quiz')"
      >
        <VbenIcon
          icon="solar:play-bold"
          class="ml-1 text-[24px] text-white transition-transform duration-300 group-hover:scale-110"
        />
      </div>
    </div>

    <!-- Note Tab -->
    <div
      class="group flex flex-1 cursor-pointer flex-col items-center justify-center pb-1 pt-2"
      @click="goto('/note')"
    >
      <div
        class="ease-[cubic-bezier(0.34,1.56,0.64,1)] mb-1 flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300"
        :class="
          props.active === 'note'
            ? 'scale-110 bg-blue-100/80 text-blue-600 shadow-[0_2px_8px_rgba(59,130,246,0.2)] ring-1 ring-blue-200/50'
            : 'scale-100 bg-transparent text-slate-400 group-hover:bg-slate-100/50 group-hover:text-slate-500'
        "
      >
        <VbenIcon
          :icon="
            props.active === 'note'
              ? 'solar:notebook-bold-duotone'
              : 'solar:notebook-linear'
          "
          class="text-[22px] transition-transform duration-300"
        />
      </div>
      <span
        class="text-[10px] font-[600] transition-all duration-300"
        :class="
          props.active === 'note'
            ? 'text-blue-600 opacity-100'
            : 'text-slate-400 opacity-70 group-hover:opacity-100'
        "
        >笔记</span
      >
    </div>

    <!-- Center Tab -->
    <div
      class="group flex flex-1 cursor-pointer flex-col items-center justify-center pb-1 pt-2"
      @click="goto('/center')"
    >
      <div
        class="ease-[cubic-bezier(0.34,1.56,0.64,1)] mb-1 flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300"
        :class="
          props.active === 'center'
            ? 'scale-110 bg-blue-100/80 text-blue-600 shadow-[0_2px_8px_rgba(59,130,246,0.2)] ring-1 ring-blue-200/50'
            : 'scale-100 bg-transparent text-slate-400 group-hover:bg-slate-100/50 group-hover:text-slate-500'
        "
      >
        <VbenIcon
          :icon="
            props.active === 'center'
              ? 'solar:user-circle-bold-duotone'
              : 'solar:user-circle-linear'
          "
          class="text-[22px] transition-transform duration-300"
        />
      </div>
      <span
        class="text-[10px] font-[600] transition-all duration-300"
        :class="
          props.active === 'center'
            ? 'text-blue-600 opacity-100'
            : 'text-slate-400 opacity-70 group-hover:opacity-100'
        "
        >我的</span
      >
    </div>
  </nav>
</template>
