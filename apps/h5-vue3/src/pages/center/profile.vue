<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';

import VbenIcon from '../../components/VbenIcon.vue';
import { useProfileDataStore } from '../../stores/center';

const router = useRouter();

const profileDataStore = useProfileDataStore();
const { userStats } = storeToRefs(profileDataStore);

const activePopup = ref<'' | 'backup' | 'help' | 'messages' | 'settings'>('');
const isDarkMode = ref(false);
const isSoundOn = ref(true);
const aiProvider = ref('openai');
const aiKey = ref('');

function openSettings(): void {
  activePopup.value = 'settings';
}
function openMessages(): void {
  activePopup.value = 'messages';
}
function openBackup(): void {
  activePopup.value = 'backup';
}
function openHelp(): void {
  activePopup.value = 'help';
}

function openWrongBook(): void {
  router.push('/center/wrong-book');
}
function openFavorites(): void {
  router.push('/center/favorites');
}
function openStatistics(): void {
  router.push('/center/statistics');
}
function openHistory(): void {
  router.push('/center/history');
}

function handleClearCache(): void {
  ElMessage.success('缓存数据已清除');
}

function handleExport(): void {
  ElMessage.success('数据已导出');
}

function handleImport(): void {
  ElMessage.success('数据已导入');
}

function submitFeedback(): void {
  ElMessage.success('反馈已提交！');
}

function markAllRead(): void {
  ElMessage.success('已全部标为已读');
}

function testAIConnection(): void {
  ElMessage.success('测试连接成功');
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#F2F2F7] font-sans">
    <!-- Top Background Decoration -->
    <div class="absolute left-0 right-0 top-0 h-[280px] overflow-hidden">
      <div
        class="absolute -left-1/4 -top-1/4 h-[400px] w-[400px] rounded-full bg-gradient-to-br from-blue-300/40 to-purple-300/40 blur-[80px]"
      ></div>
      <div
        class="absolute -right-1/4 top-0 h-[300px] w-[300px] rounded-full bg-gradient-to-bl from-emerald-300/30 to-teal-300/30 blur-[60px]"
      ></div>
      <div
        class="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F2F2F7] to-transparent"
      ></div>
    </div>

    <header
      class="relative z-10 flex h-14 shrink-0 items-center justify-center pt-2"
    >
      <h1 class="text-[17px] font-[600] tracking-wide text-slate-800">
        我的中心
      </h1>
    </header>

    <main class="relative z-10 flex-1 overflow-y-auto px-4 pb-24 pt-2">
      <!-- Profile Hero Card -->
      <div
        class="mb-5 overflow-hidden rounded-[24px] bg-white/80 p-5 shadow-[0_2px_20px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <div class="flex items-center gap-4">
          <div
            class="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-blue-100 to-purple-100 p-1 shadow-sm"
          >
            <img
              src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=ffffff"
              alt="avatar"
              class="h-full w-full rounded-full border-2 border-white object-cover"
            />
            <div
              class="absolute bottom-0 right-0 h-4 w-4 rounded-full border-[2.5px] border-white bg-green-500"
            ></div>
          </div>
          <div class="flex-1 overflow-hidden">
            <h2 class="truncate text-[20px] font-[700] text-slate-800">
              智库探索者
            </h2>
            <div class="mt-1.5 flex items-center gap-2">
              <span class="text-[13px] font-medium text-slate-500"
                >ID: 8839201</span
              >
              <span
                class="rounded-md bg-gradient-to-r from-amber-400 to-orange-400 px-1.5 py-0.5 text-[10px] font-[800] tracking-wider text-white shadow-sm"
                >PRO</span
              >
            </div>
          </div>
          <button
            class="flex h-8 shrink-0 items-center justify-center rounded-full bg-blue-50 px-3.5 text-[13px] font-[600] text-blue-600 transition-colors active:bg-blue-100"
          >
            去签到
          </button>
        </div>

        <div class="mt-6 flex justify-between px-2">
          <div
            v-for="s in userStats"
            :key="s.label"
            class="flex flex-col items-center gap-1.5"
          >
            <span class="text-[22px] font-[800] text-slate-800">{{
              s.value
            }}</span>
            <span class="text-[12px] font-medium text-slate-500">{{
              s.label
            }}</span>
          </div>
        </div>
      </div>

      <!-- Quick Actions Grid -->
      <div
        class="mb-5 rounded-[24px] bg-white p-4 shadow-[0_2px_20px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
      >
        <div class="grid grid-cols-4 gap-2">
          <div
            class="flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl py-2 transition-transform active:scale-95"
            @click="openWrongBook"
          >
            <div
              class="flex h-[46px] w-[46px] items-center justify-center rounded-[16px] bg-orange-50 text-orange-500"
            >
              <VbenIcon icon="solar:book-bookmark-bold" class="text-[24px]" />
            </div>
            <span class="text-[12px] font-[600] text-slate-600">错题本</span>
          </div>
          <div
            class="flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl py-2 transition-transform active:scale-95"
            @click="openFavorites"
          >
            <div
              class="flex h-[46px] w-[46px] items-center justify-center rounded-[16px] bg-amber-50 text-amber-500"
            >
              <VbenIcon icon="solar:star-fall-bold" class="text-[24px]" />
            </div>
            <span class="text-[12px] font-[600] text-slate-600">收藏夹</span>
          </div>
          <div
            class="flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl py-2 transition-transform active:scale-95"
            @click="openStatistics"
          >
            <div
              class="flex h-[46px] w-[46px] items-center justify-center rounded-[16px] bg-blue-50 text-blue-500"
            >
              <VbenIcon icon="solar:chart-pie-bold" class="text-[24px]" />
            </div>
            <span class="text-[12px] font-[600] text-slate-600">数据分析</span>
          </div>
          <div
            class="flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl py-2 transition-transform active:scale-95"
            @click="openHistory"
          >
            <div
              class="flex h-[46px] w-[46px] items-center justify-center rounded-[16px] bg-purple-50 text-purple-500"
            >
              <VbenIcon icon="solar:history-bold" class="text-[24px]" />
            </div>
            <span class="text-[12px] font-[600] text-slate-600">做题记录</span>
          </div>
        </div>
      </div>

      <!-- Settings & Notification -->
      <div
        class="mb-5 overflow-hidden rounded-[24px] bg-white shadow-[0_2px_20px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
      >
        <div
          class="flex cursor-pointer items-center px-4 py-3.5 transition-colors active:bg-slate-50"
          @click="openSettings"
        >
          <div
            class="mr-3.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-slate-100 text-slate-500"
          >
            <VbenIcon icon="solar:settings-bold" class="text-[18px]" />
          </div>
          <span class="flex-1 text-[15px] font-[500] text-slate-800"
            >系统设置</span
          >
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[20px] text-slate-300"
          />
        </div>

        <div class="ml-14 h-[1px] bg-slate-100/60"></div>

        <div
          class="flex cursor-pointer items-center px-4 py-3.5 transition-colors active:bg-slate-50"
          @click="openMessages"
        >
          <div
            class="relative mr-3.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-blue-50 text-blue-500"
          >
            <VbenIcon icon="solar:bell-bing-bold" class="text-[18px]" />
            <span
              class="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-white bg-red-500"
            ></span>
          </div>
          <span class="flex-1 text-[15px] font-[500] text-slate-800"
            >消息中心</span
          >
          <div
            class="mr-2 flex items-center justify-center rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-[600] text-red-500"
          >
            2条新通知
          </div>
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[20px] text-slate-300"
          />
        </div>
      </div>

      <!-- Backup & Help -->
      <div
        class="mb-4 overflow-hidden rounded-[24px] bg-white shadow-[0_2px_20px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
      >
        <div
          class="flex cursor-pointer items-center px-4 py-3.5 transition-colors active:bg-slate-50"
          @click="openBackup"
        >
          <div
            class="mr-3.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-emerald-50 text-emerald-500"
          >
            <VbenIcon icon="solar:cloud-upload-bold" class="text-[18px]" />
          </div>
          <span class="flex-1 text-[15px] font-[500] text-slate-800"
            >数据备份与恢复</span
          >
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[20px] text-slate-300"
          />
        </div>

        <div class="ml-14 h-[1px] bg-slate-100/60"></div>

        <div
          class="flex cursor-pointer items-center px-4 py-3.5 transition-colors active:bg-slate-50"
          @click="openHelp"
        >
          <div
            class="mr-3.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-indigo-50 text-indigo-500"
          >
            <VbenIcon icon="solar:question-circle-bold" class="text-[18px]" />
          </div>
          <span class="flex-1 text-[15px] font-[500] text-slate-800"
            >帮助与反馈</span
          >
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[20px] text-slate-300"
          />
        </div>
      </div>
    </main>

    <!-- Settings Drawer -->
    <el-drawer
      :model-value="activePopup === 'settings'"
      direction="btt"
      size="65%"
      :with-header="false"
      class="custom-drawer !bg-transparent"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[28px] bg-[#F2F2F7] shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
      >
        <!-- Handle -->
        <div class="flex w-full items-center justify-center pb-1 pt-3">
          <div class="h-1.5 w-12 rounded-full bg-slate-300"></div>
        </div>
        <div class="flex shrink-0 items-center justify-between px-5 pb-3 pt-2">
          <h3 class="text-[18px] font-[700] tracking-wide text-slate-800">
            系统设置
          </h3>
          <div
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-200/60 text-slate-500 transition-colors active:bg-slate-300/60"
            @click="activePopup = ''"
          >
            <VbenIcon icon="mdi:close" class="text-[16px]" />
          </div>
        </div>

        <div class="flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-2">
          <!-- AI Config -->
          <div
            class="rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
          >
            <div class="mb-4 flex items-center gap-3">
              <div
                class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-500"
              >
                <VbenIcon icon="solar:robot-bold" class="text-[20px]" />
              </div>
              <div>
                <div class="text-[15px] font-[600] text-slate-800">
                  AI 服务配置
                </div>
              </div>
            </div>

            <div class="space-y-4">
              <div>
                <label
                  class="mb-1.5 block text-[13px] font-[500] text-slate-500"
                  >服务商</label
                >
                <el-select
                  v-model="aiProvider"
                  class="custom-select w-full"
                  effect="light"
                >
                  <el-option label="OpenAI (推荐)" value="openai" />
                  <el-option label="Azure OpenAI" value="azure" />
                  <el-option label="Claude 3" value="anthropic" />
                  <el-option label="Local 模型" value="local" />
                </el-select>
              </div>
              <div>
                <label
                  class="mb-1.5 block text-[13px] font-[500] text-slate-500"
                  >API Key</label
                >
                <div class="flex gap-2">
                  <el-input
                    v-model="aiKey"
                    type="password"
                    show-password
                    placeholder="输入 sk-..."
                    class="flex-1"
                  />
                  <el-button
                    type="primary"
                    plain
                    class="!rounded-[10px] !border-blue-100 !bg-blue-50 font-[600] !text-blue-600"
                    @click="testAIConnection"
                    >测试</el-button
                  >
                </div>
              </div>
            </div>
          </div>

          <!-- Switches -->
          <div
            class="overflow-hidden rounded-[20px] bg-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
          >
            <div class="flex items-center justify-between px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500"
                >
                  <VbenIcon icon="solar:moon-bold" class="text-[16px]" />
                </div>
                <span class="text-[15px] font-[500] text-slate-800"
                  >深色模式</span
                >
              </div>
              <el-switch
                v-model="isDarkMode"
                style="--el-switch-on-color: #4f46e5"
              />
            </div>
            <div class="ml-14 h-[1px] bg-slate-100/60"></div>
            <div class="flex items-center justify-between px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500"
                >
                  <VbenIcon icon="solar:music-note-bold" class="text-[16px]" />
                </div>
                <span class="text-[15px] font-[500] text-slate-800"
                  >操作音效</span
                >
              </div>
              <el-switch
                v-model="isSoundOn"
                style="--el-switch-on-color: #10b981"
              />
            </div>
          </div>

          <!-- Clear Cache -->
          <div class="pt-2">
            <button
              class="flex h-12 w-full items-center justify-center rounded-[16px] bg-white text-[15px] font-[600] text-red-500 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] transition-transform active:scale-[0.98] active:bg-slate-50"
              @click="handleClearCache"
            >
              清除本地缓存
            </button>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- Messages Drawer -->
    <el-drawer
      :model-value="activePopup === 'messages'"
      direction="btt"
      size="75%"
      :with-header="false"
      class="custom-drawer !bg-transparent"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[28px] bg-[#F2F2F7] shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
      >
        <div class="flex w-full items-center justify-center pb-1 pt-3">
          <div class="h-1.5 w-12 rounded-full bg-slate-300"></div>
        </div>
        <div class="flex shrink-0 items-center justify-between px-5 pb-3 pt-2">
          <h3 class="text-[18px] font-[700] tracking-wide text-slate-800">
            消息通知
          </h3>
          <div class="flex items-center gap-3">
            <span
              class="cursor-pointer rounded-full bg-blue-50 px-2.5 py-1 text-[12px] font-[600] text-blue-600 transition-colors active:bg-blue-100"
              @click="markAllRead"
            >
              全部已读
            </span>
            <div
              class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-200/60 text-slate-500 transition-colors active:bg-slate-300/60"
              @click="activePopup = ''"
            >
              <VbenIcon icon="mdi:close" class="text-[16px]" />
            </div>
          </div>
        </div>

        <div class="flex-1 space-y-3 overflow-y-auto px-4 pb-8 pt-2">
          <div
            class="relative rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-blue-100/50"
          >
            <div class="mb-2 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <VbenIcon
                  icon="solar:bell-bing-bold"
                  class="text-[16px] text-blue-500"
                />
                <span class="text-[14px] font-[700] text-slate-800"
                  >系统通知</span
                >
              </div>
              <span class="text-[11px] font-medium text-slate-400"
                >10分钟前</span
              >
            </div>
            <p class="text-[13px] leading-relaxed text-slate-500">
              欢迎使用智库
              AI，您的新手指引已准备好。快去创建你的第一份专属笔记题库吧！
            </p>
            <div
              class="absolute right-4 top-4 h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
            ></div>
          </div>

          <div
            class="rounded-[20px] bg-white p-4 opacity-80 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
          >
            <div class="mb-2 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <VbenIcon
                  icon="solar:calendar-bold"
                  class="text-[16px] text-slate-400"
                />
                <span class="text-[14px] font-[700] text-slate-800"
                  >做题提醒</span
                >
              </div>
              <span class="text-[11px] font-medium text-slate-400">昨天</span>
            </div>
            <p class="text-[13px] leading-relaxed text-slate-500">
              您昨天还未完成每日复习计划，知识树可能会遗忘哦，请及时补卡。
            </p>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- Backup Drawer -->
    <el-drawer
      :model-value="activePopup === 'backup'"
      direction="btt"
      size="55%"
      :with-header="false"
      class="custom-drawer !bg-transparent"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[28px] bg-[#F2F2F7] shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
      >
        <div class="flex w-full items-center justify-center pb-1 pt-3">
          <div class="h-1.5 w-12 rounded-full bg-slate-300"></div>
        </div>
        <div class="flex shrink-0 items-center justify-between px-5 pb-3 pt-2">
          <h3 class="text-[18px] font-[700] tracking-wide text-slate-800">
            数据安全
          </h3>
          <div
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-200/60 text-slate-500 transition-colors active:bg-slate-300/60"
            @click="activePopup = ''"
          >
            <VbenIcon icon="mdi:close" class="text-[16px]" />
          </div>
        </div>

        <div class="flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-2">
          <div
            class="group cursor-pointer rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] transition-all active:scale-[0.98] active:bg-blue-50/50"
            @click="handleExport"
          >
            <div class="flex items-center gap-4">
              <div
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-blue-50 text-blue-500 group-active:bg-white"
              >
                <VbenIcon icon="solar:export-bold" class="text-[24px]" />
              </div>
              <div>
                <h4 class="text-[16px] font-[700] text-slate-800">
                  导出数据备份
                </h4>
                <p class="mt-0.5 text-[12px] font-[400] text-slate-500">
                  将您的题库与笔记生成 JSON 文件
                </p>
              </div>
            </div>
          </div>

          <div
            class="group cursor-pointer rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03] transition-all active:scale-[0.98] active:bg-emerald-50/50"
            @click="handleImport"
          >
            <div class="flex items-center gap-4">
              <div
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-emerald-50 text-emerald-500 group-active:bg-white"
              >
                <VbenIcon icon="solar:import-bold" class="text-[24px]" />
              </div>
              <div>
                <h4 class="text-[16px] font-[700] text-slate-800">
                  导入数据恢复
                </h4>
                <p class="mt-0.5 text-[12px] font-[400] text-slate-500">
                  从本地 JSON 备份中恢复学习进度
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- Help Drawer -->
    <el-drawer
      :model-value="activePopup === 'help'"
      direction="btt"
      size="85%"
      :with-header="false"
      class="custom-drawer !bg-transparent"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[28px] bg-[#F2F2F7] shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
      >
        <div class="flex w-full items-center justify-center pb-1 pt-3">
          <div class="h-1.5 w-12 rounded-full bg-slate-300"></div>
        </div>
        <div class="flex shrink-0 items-center justify-between px-5 pb-3 pt-2">
          <h3 class="text-[18px] font-[700] tracking-wide text-slate-800">
            帮助与反馈
          </h3>
          <div
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-200/60 text-slate-500 transition-colors active:bg-slate-300/60"
            @click="activePopup = ''"
          >
            <VbenIcon icon="mdi:close" class="text-[16px]" />
          </div>
        </div>

        <div class="flex-1 overflow-y-auto px-4 pb-8 pt-2">
          <div class="space-y-4">
            <div
              class="rounded-[20px] bg-white p-2 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
            >
              <el-collapse class="!border-none" accordion>
                <el-collapse-item
                  title="如何创建笔记生成题目？"
                  name="1"
                  class="mb-2 rounded-[14px] border-none bg-slate-50/50 px-4"
                >
                  <p class="py-2 text-[13px] leading-relaxed text-slate-500">
                    在首页点击“新建笔记”，输入内容后点击右上角“生成题目”，AI
                    将自动分析并生成相关习题。
                  </p>
                </el-collapse-item>
                <el-collapse-item
                  title="如何管理知识树？"
                  name="2"
                  class="rounded-[14px] border-none bg-slate-50/50 px-4"
                >
                  <p class="py-2 text-[13px] leading-relaxed text-slate-500">
                    在首页点击“知识体系”旁边的“管理”，进入管理页面后可以新增、编辑、删除知识节点，支持直接拖拽排序。
                  </p>
                </el-collapse-item>
              </el-collapse>
            </div>

            <div
              class="rounded-[20px] bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] ring-1 ring-black/[0.03]"
            >
              <h4
                class="mb-3 flex items-center gap-2 text-[15px] font-[700] text-slate-800"
              >
                <VbenIcon icon="solar:pen-bold" class="text-blue-500" />
                意见反馈
              </h4>
              <el-input
                type="textarea"
                placeholder="请输入您遇到的问题或宝贵建议..."
                :rows="4"
                class="mb-4 !rounded-[12px]"
              />
              <button
                class="h-11 w-full rounded-[14px] bg-blue-500 text-[15px] font-[600] text-white transition-transform active:scale-[0.98] active:bg-blue-600"
                @click="submitFeedback"
              >
                发送反馈
              </button>
            </div>
          </div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>
