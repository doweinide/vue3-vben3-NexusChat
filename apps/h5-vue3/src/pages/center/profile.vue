<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { ElMessage } from 'element-plus';

import VbenIcon from '../../components/VbenIcon.vue';
import FuncItem from './components/FuncItem.vue';

const router = useRouter();

// TODO: 转移到 store
const userStats = ref([
  { label: '坚持天数', value: '12' },
  { label: '累计错题', value: '24' },
  { label: '正确率', value: '85%' },
  { label: '掌握知识', value: '102' },
]);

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
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-center border-b border-gray-100 bg-[#ffffff] shadow-sm"
    >
      <h1 class="text-[18px] font-[700] text-[#1f2937]">我的中心</h1>
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div
        class="relative mb-4 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#3b82f6] to-[#2563eb] p-6 text-[#ffffff] shadow-lg shadow-blue-200"
      >
        <div class="mb-6 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div
              class="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#ffffff]/20 bg-[#ffffff]/20 text-[#ffffff] backdrop-blur-sm"
            >
              <VbenIcon icon="mdi:account" class="text-[32px]" />
            </div>
            <div>
              <div class="text-[20px] font-[700]">用户名称</div>
              <div
                class="mt-1 inline-block rounded-full bg-[#ffffff]/10 px-3 py-0.5 text-[12px] backdrop-blur-md"
              >
                ID: 8839201
              </div>
            </div>
          </div>
          <div
            class="rounded-full border border-[#ffffff]/20 bg-[#ffffff]/10 px-4 py-1.5 text-[12px] backdrop-blur-md"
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
            <span class="text-[20px] font-[700] leading-none">{{
              s.value
            }}</span>
            <span class="text-[12px] text-[#dbeafe] opacity-80">{{
              s.label
            }}</span>
          </div>
        </div>
      </div>

      <div
        class="mb-4 grid grid-cols-4 gap-2 rounded-[20px] bg-[#ffffff] p-5 shadow-sm"
      >
        <FuncItem
          color="#ef4444"
          icon="mdi:book-open-page-variant"
          label="错题本"
          @click="openWrongBook"
        />
        <FuncItem
          color="#f59e0b"
          icon="mdi:star-outline"
          label="收藏夹"
          @click="openFavorites"
        />
        <FuncItem
          color="#3b82f6"
          icon="mdi:chart-pie"
          label="数据统计"
          @click="openStatistics"
        />
        <FuncItem
          color="#8b5cf6"
          icon="mdi:history"
          label="做题记录"
          @click="openHistory"
        />
      </div>

      <div
        class="mb-4 overflow-hidden rounded-[20px] border border-gray-100 bg-[#ffffff] shadow-sm"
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
            class="mr-2 rounded-full bg-[#ef4444] px-2.5 py-0.5 text-[11px] text-[#ffffff]"
            >2条未读</span
          >
          <VbenIcon
            icon="mdi:chevron-right"
            class="text-[18px] text-[#d1d5db]"
          />
        </div>
      </div>

      <div
        class="mb-4 overflow-hidden rounded-[20px] border border-gray-100 bg-[#ffffff] shadow-sm"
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
      :model-value="activePopup === 'settings'"
      direction="btt"
      size="60%"
      :with-header="false"
      class="custom-drawer"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-[#ffffff]"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[18px] font-[700] text-[#1f2937]">系统设置</h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="activePopup = ''"
          />
        </div>
        <div class="flex-1 space-y-4 overflow-y-auto bg-[#ffffff] p-4">
          <div class="rounded-[16px] border border-gray-100 bg-gray-50 p-4">
            <div class="mb-4 flex items-center gap-2">
              <VbenIcon
                icon="mdi:robot-outline"
                class="text-[20px] text-[#1890ff]"
              />
              <span class="text-[14px] font-[700] text-[#1f2937]"
                >AI 服务配置</span
              >
            </div>
            <div class="space-y-4">
              <div>
                <label class="mb-2 block text-[12px] text-[#6b7280]"
                  >服务商</label
                >
                <el-select v-model="aiProvider" class="w-full">
                  <el-option label="OpenAI" value="openai" />
                  <el-option label="Azure" value="azure" />
                  <el-option label="Claude" value="anthropic" />
                  <el-option label="Local" value="local" />
                </el-select>
              </div>
              <div>
                <label class="mb-2 block text-[12px] text-[#6b7280]"
                  >API Key</label
                >
                <div class="flex gap-2">
                  <el-input
                    v-model="aiKey"
                    type="password"
                    show-password
                    placeholder="sk-..."
                    class="flex-1"
                  />
                  <el-button @click="testAIConnection">测试</el-button>
                </div>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between p-2">
            <span class="text-[14px] text-[#374151]">夜间模式</span>
            <el-switch v-model="isDarkMode" />
          </div>
          <div class="flex items-center justify-between p-2">
            <span class="text-[14px] text-[#374151]">做题音效</span>
            <el-switch v-model="isSoundOn" />
          </div>

          <div class="mt-6 pt-4">
            <el-button
              type="danger"
              plain
              class="!h-12 w-full !rounded-[12px]"
              @click="handleClearCache"
            >
              清除所有缓存数据
            </el-button>
          </div>
        </div>
      </div>
    </el-drawer>

    <el-drawer
      :model-value="activePopup === 'messages'"
      direction="btt"
      size="70%"
      :with-header="false"
      class="custom-drawer"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-[#ffffff]"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[18px] font-[700] text-[#1f2937]">消息通知</h3>
          <div class="flex items-center gap-4">
            <span
              class="cursor-pointer text-[14px] text-[#1890ff]"
              @click="markAllRead"
              >全部已读</span
            >
            <VbenIcon
              icon="mdi:close"
              class="cursor-pointer text-[24px] text-[#9ca3af]"
              @click="activePopup = ''"
            />
          </div>
        </div>
        <div class="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
          <div
            class="relative rounded-[16px] border border-blue-100 bg-blue-50 p-4"
          >
            <div class="mb-2 flex items-center justify-between">
              <span class="text-[14px] font-[700] text-[#1890ff]"
                >系统通知</span
              >
              <span class="text-[12px] text-[#9ca3af]">10分钟前</span>
            </div>
            <p class="text-[13px] text-[#4b5563]">
              欢迎使用智库 AI，您的新手指引已准备好。
            </p>
            <div
              class="absolute right-4 top-4 h-2 w-2 rounded-full bg-red-500"
            ></div>
          </div>
          <div class="rounded-[16px] border border-gray-100 bg-[#ffffff] p-4">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-[14px] font-[700] text-[#374151]"
                >做题提醒</span
              >
              <span class="text-[12px] text-[#9ca3af]">昨天</span>
            </div>
            <p class="text-[13px] text-[#6b7280]">
              您昨天还未完成每日复习计划，请及时补卡。
            </p>
          </div>
        </div>
      </div>
    </el-drawer>

    <el-drawer
      :model-value="activePopup === 'backup'"
      direction="btt"
      size="50%"
      :with-header="false"
      class="custom-drawer"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-[#ffffff]"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[18px] font-[700] text-[#1f2937]">数据备份与恢复</h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="activePopup = ''"
          />
        </div>
        <div class="flex-1 space-y-4 overflow-y-auto bg-[#ffffff] p-6">
          <div
            class="cursor-pointer rounded-[16px] border border-blue-100 bg-blue-50 p-5 text-center transition-colors active:bg-blue-100"
            @click="handleExport"
          >
            <VbenIcon
              icon="mdi:export"
              class="mb-2 text-[32px] text-[#1890ff]"
            />
            <h4 class="text-[15px] font-[700] text-[#1f2937]">导出所有数据</h4>
            <p class="mt-1 text-[12px] text-[#6b7280]">生成 JSON 备份文件</p>
          </div>
          <div
            class="cursor-pointer rounded-[16px] border border-green-100 bg-green-50 p-5 text-center transition-colors active:bg-green-100"
            @click="handleImport"
          >
            <VbenIcon
              icon="mdi:import"
              class="mb-2 text-[32px] text-[#10b981]"
            />
            <h4 class="text-[15px] font-[700] text-[#1f2937]">导入备份数据</h4>
            <p class="mt-1 text-[12px] text-[#6b7280]">从 JSON 文件恢复</p>
          </div>
        </div>
      </div>
    </el-drawer>

    <el-drawer
      :model-value="activePopup === 'help'"
      direction="btt"
      size="80%"
      :with-header="false"
      class="custom-drawer"
      @update:model-value="activePopup = ''"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-[#ffffff]"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[18px] font-[700] text-[#1f2937]">帮助与反馈</h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="activePopup = ''"
          />
        </div>
        <div class="flex-1 overflow-y-auto bg-[#ffffff] p-4">
          <div class="space-y-4">
            <el-collapse class="!border-none" accordion>
              <el-collapse-item
                title="如何创建笔记生成题目？"
                name="1"
                class="mb-3 rounded-[12px] border-none bg-gray-50 px-4"
              >
                <p class="pt-2 text-[13px] leading-relaxed text-[#6b7280]">
                  在首页点击“新建笔记”，输入内容后点击右上角“生成题目”，AI
                  将自动分析并生成相关习题。
                </p>
              </el-collapse-item>
              <el-collapse-item
                title="如何管理知识树？"
                name="2"
                class="mb-3 rounded-[12px] border-none bg-gray-50 px-4"
              >
                <p class="pt-2 text-[13px] leading-relaxed text-[#6b7280]">
                  在首页点击“知识体系”旁边的“管理”，进入管理页面后可以新增、编辑、删除知识节点。
                </p>
              </el-collapse-item>
            </el-collapse>

            <div class="mt-8">
              <h4 class="mb-3 text-[15px] font-[700] text-[#1f2937]">
                意见反馈
              </h4>
              <el-input
                type="textarea"
                placeholder="请输入您的宝贵意见..."
                :rows="4"
                class="custom-el-textarea mb-4"
              />
              <el-button
                type="primary"
                class="!h-12 w-full !rounded-full"
                @click="submitFeedback"
                >提交反馈</el-button
              >
            </div>
          </div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>
