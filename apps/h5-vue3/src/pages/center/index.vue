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

const popupVisible = ref(false);
const popupTitle = ref('');
const popupContent = ref('');

function openPopup(title: string, content: string): void {
  popupTitle.value = title;
  popupContent.value = content;
  popupVisible.value = true;
}

function openSettings(): void {
  openPopup('设置', '设置内容区域...');
}
function openMessages(): void {
  openPopup('消息通知', '暂无新消息');
}
function openBackup(): void {
  openPopup('数据备份与恢复', '备份功能开发中...');
}
function openHelp(): void {
  openPopup('帮助与反馈', '请联系管理员...');
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-center border-b border-gray-100 bg-white shadow-sm"
    >
      <h1 class="text-[18px] font-bold text-[#1f2937]">我的中心</h1>
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div
        class="relative mb-6 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#3b82f6] to-[#2563eb] p-6 text-white shadow-lg shadow-blue-200"
      >
        <div class="mb-6 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div
              class="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/20 bg-white/20 text-white backdrop-blur-sm"
            >
              <VbenIcon icon="mdi:account" class="text-[32px]" />
            </div>
            <div>
              <div class="text-[20px] font-bold">用户名称</div>
              <div
                class="mt-1 inline-block rounded-full bg-white/10 px-3 py-0.5 text-[12px] backdrop-blur-md"
              >
                ID: 8839201
              </div>
            </div>
          </div>
          <div
            class="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[12px] backdrop-blur-md"
          >
            已签到
          </div>
        </div>
        <div class="flex justify-between px-2">
          <div
            v-for="s in userStats"
            :key="s.label"
            class="flex flex-col items-center gap-1"
          >
            <span class="text-[20px] font-bold leading-none">{{
              s.value
            }}</span>
            <span class="text-[12px] text-blue-100 opacity-80">{{
              s.label
            }}</span>
          </div>
        </div>
      </div>

      <div
        class="mb-4 grid grid-cols-4 gap-2 rounded-[20px] bg-white p-5 shadow-sm"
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
        class="mb-4 overflow-hidden rounded-[20px] border border-gray-100 bg-white shadow-sm"
      >
        <div
          class="flex cursor-pointer items-center border-b border-gray-50 p-4 transition-colors active:bg-gray-50"
          @click="openSettings"
        >
          <VbenIcon
            icon="mdi:cog-outline"
            class="mr-3 text-[20px] text-[#4b5563]"
          />
          <span class="flex-1 text-[15px] text-[#1f2937]">设置</span>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[18px] text-[#d1d5db]"
          />
        </div>
        <div
          class="flex cursor-pointer items-center border-b border-gray-50 p-4 transition-colors active:bg-gray-50"
          @click="openMessages"
        >
          <VbenIcon
            icon="mdi:bell-outline"
            class="mr-3 text-[20px] text-[#f59e0b]"
          />
          <span class="flex-1 text-[15px] text-[#1f2937]">消息通知</span>
          <span
            class="mr-2 rounded-full bg-[#ef4444] px-2.5 py-0.5 text-[11px] text-white"
            >2条未读</span
          >
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[18px] text-[#d1d5db]"
          />
        </div>
      </div>

      <div
        class="mb-4 overflow-hidden rounded-[20px] border border-gray-100 bg-white shadow-sm"
      >
        <div
          class="flex cursor-pointer items-center border-b border-gray-50 p-4 transition-colors active:bg-gray-50"
          @click="openBackup"
        >
          <VbenIcon
            icon="mdi:cloud-upload-outline"
            class="mr-3 text-[20px] text-[#3b82f6]"
          />
          <span class="flex-1 text-[15px] text-[#1f2937]">数据备份与恢复</span>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[18px] text-[#d1d5db]"
          />
        </div>
        <div
          class="flex cursor-pointer items-center p-4 transition-colors active:bg-gray-50"
          @click="openHelp"
        >
          <VbenIcon
            icon="mdi:help-circle-outline"
            class="mr-3 text-[20px] text-[#10b981]"
          />
          <span class="flex-1 text-[15px] text-[#1f2937]">帮助与反馈</span>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[18px] text-[#d1d5db]"
          />
        </div>
      </div>
    </main>

    <el-drawer
      v-model="popupVisible"
      direction="btt"
      size="60%"
      :with-header="false"
      class="custom-drawer"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-white"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[18px] font-bold text-[#1f2937]">{{ popupTitle }}</h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="popupVisible = false"
          />
        </div>
        <div
          class="flex-1 overflow-y-auto bg-white p-4 text-[14px] text-[#374151]"
        >
          {{ popupContent }}
        </div>
      </div>
    </el-drawer>

    <BottomTabBar active="center" />
  </div>
</template>
