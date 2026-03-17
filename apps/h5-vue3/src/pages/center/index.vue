<script setup lang="ts">
import { ref } from 'vue';

import BottomTabBar from '../../components/BottomTabBar.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import FuncItem from './components/FuncItem.vue';

// TODO: 转移到 store
const userStats = ref([
  { label: '坚持天数', value: '12' },
  { label: '累计错题', value: '24' },
  { label: '正确率', value: '85%' },
  { label: '掌握知识', value: '102' },
]);

const showSettings = ref(false);
const showMessages = ref(false);
const showBackup = ref(false);
const showHelp = ref(false);

function openSettings(): void {
  showSettings.value = true;
}
function openMessages(): void {
  showMessages.value = true;
}
function openBackup(): void {
  showBackup.value = true;
}
function openHelp(): void {
  showHelp.value = true;
}
function closeAll(): void {
  showSettings.value = false;
  showMessages.value = false;
  showBackup.value = false;
  showHelp.value = false;
}
</script>

<template>
  <div class="relative flex h-full flex-col">
    <header
      class="flex h-12 items-center justify-center border-b border-gray-200"
    >
      <h1 class="text-[16px] text-[#1f2937]">我的中心</h1>
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div
        class="relative mb-4 overflow-hidden rounded-2xl bg-[#3b82f6] p-6 text-white"
      >
        <div class="mb-6 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div
              class="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/30 bg-white/20 text-white"
            >
              <VbenIcon icon="mdi:account" class="text-[20px]" />
            </div>
            <div>
              <div class="text-[16px]">用户名称</div>
              <div class="rounded bg-white/10 px-2 py-0.5 text-[12px]">
                ID: 8839201
              </div>
            </div>
          </div>
          <div
            class="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[12px]"
          >
            已签到
          </div>
        </div>
        <div class="flex justify-between">
          <div
            v-for="s in userStats"
            :key="s.label"
            class="flex flex-col items-center"
          >
            <span class="text-[16px]">{{ s.value }}</span>
            <span class="text-[10px] text-[#bfdbfe]">{{ s.label }}</span>
          </div>
        </div>
      </div>

      <div
        class="mb-3 grid grid-cols-4 gap-2 rounded-xl border border-gray-100 bg-white p-5"
      >
        <FuncItem
          color="#ef4444"
          icon="mdi:book-open-page-variant"
          label="错题本"
          @click="openMessages"
        />
        <FuncItem color="#f59e0b" icon="mdi:star-outline" label="收藏夹" />
        <FuncItem color="#3b82f6" icon="mdi:chart-pie" label="数据统计" />
        <FuncItem color="#8b5cf6" icon="mdi:history" label="做题记录" />
      </div>

      <div
        class="mb-3 overflow-hidden rounded-xl border border-gray-100 bg-white"
      >
        <div
          class="flex cursor-pointer items-center border-b border-gray-50 p-4"
          @click="openSettings"
        >
          <VbenIcon
            icon="mdi:cog-outline"
            class="mr-3 text-[16px] text-[#4b5563]"
          />
          <span class="flex-1 text-[14px] text-[#1f2937]">设置</span>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[12px] text-[#d1d5db]"
          />
        </div>
        <div
          class="flex cursor-pointer items-center border-b border-gray-50 p-4"
          @click="openMessages"
        >
          <VbenIcon
            icon="mdi:bell-outline"
            class="mr-3 text-[16px] text-[#f59e0b]"
          />
          <span class="flex-1 text-[14px] text-[#1f2937]">消息通知</span>
          <span
            class="mr-2 rounded-full bg-[#ef4444] px-2 py-0.5 text-[10px] text-white"
            >2条未读</span
          >
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[12px] text-[#d1d5db]"
          />
        </div>
      </div>

      <div
        class="mb-3 overflow-hidden rounded-xl border border-gray-100 bg-white"
      >
        <div
          class="flex cursor-pointer items-center border-b border-gray-50 p-4"
          @click="openBackup"
        >
          <VbenIcon
            icon="mdi:cloud-upload-outline"
            class="mr-3 text-[16px] text-[#3b82f6]"
          />
          <span class="flex-1 text-[14px] text-[#1f2937]">数据备份与恢复</span>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[12px] text-[#d1d5db]"
          />
        </div>
        <div class="flex cursor-pointer items-center p-4" @click="openHelp">
          <VbenIcon
            icon="mdi:help-circle-outline"
            class="mr-3 text-[16px] text-[#10b981]"
          />
          <span class="flex-1 text-[14px] text-[#1f2937]">帮助与反馈</span>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[12px] text-[#d1d5db]"
          />
        </div>
      </div>
    </main>

    <div
      v-if="showSettings || showMessages || showBackup || showHelp"
      class="fixed inset-0 z-50 flex items-end bg-black/40"
      @click.self="closeAll"
    >
      <div class="flex h-[60%] w-full flex-col rounded-t-2xl bg-white">
        <div
          class="flex items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[14px] text-[#1f2937]">弹窗</h3>
          <span
            class="cursor-pointer text-[20px] text-[#9ca3af]"
            @click="closeAll"
            >×</span
          >
        </div>
        <div class="flex-1 overflow-y-auto p-4 text-[12px] text-[#374151]">
          内容区域
        </div>
      </div>
    </div>

    <BottomTabBar active="center" />
  </div>
</template>
