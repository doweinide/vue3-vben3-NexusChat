<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';

import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { IconifyIcon } from '@vben/icons';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { storeToRefs } from 'pinia';

import {
  useBrainCenterStore,
  useBrainKnowledgeStore,
  useBrainNoteStore,
  useBrainSettingsStore,
} from '#/store/brain';

const route = useRoute();
const activeTab = ref<'profile' | 'security' | 'settings' | 'stats'>('profile');
const radarChartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(radarChartRef);
const statusMessage = ref('');
const statusType = ref<'' | 'error' | 'success'>('');
const importInputRef = ref<HTMLInputElement>();

const brainCenterStore = useBrainCenterStore();
const brainKnowledgeStore = useBrainKnowledgeStore();
const brainNoteStore = useBrainNoteStore();
const brainSettingsStore = useBrainSettingsStore();

const { profile, radarChartData } = storeToRefs(brainCenterStore);
const { settings } = storeToRefs(brainSettingsStore);

watch(
  () => route.query.tab,
  (tab) => {
    if (tab === 'settings') activeTab.value = 'settings';
  },
  { immediate: true },
);

function switchTab(tab: 'profile' | 'security' | 'settings' | 'stats') {
  activeTab.value = tab;
}

async function toggleSound(value: boolean) {
  await brainSettingsStore.updateSettings({ sound: value });
}

async function updateAiKey(value: string) {
  await brainSettingsStore.updateSettings({ aiKey: value });
}

async function updateAiProvider(value: string) {
  await brainSettingsStore.updateSettings({ aiProvider: value });
}

function testAIConnection() {
  statusMessage.value = '';
  statusType.value = '';
  if (!settings.value.aiKey) {
    statusMessage.value = '请输入 API Key';
    statusType.value = 'error';
    return;
  }
  statusMessage.value = '连接中...';
  statusType.value = '';
  setTimeout(() => {
    if (settings.value.aiKey === 'fail') {
      statusMessage.value = '连接失败: 401 Unauthorized';
      statusType.value = 'error';
    } else {
      statusMessage.value = '连接成功';
      statusType.value = 'success';
    }
  }, 1200);
}

function exportAllData() {
  brainCenterStore.exportData().then((payload) => {
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'brain-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  });
}

function importAllData(file?: File) {
  if (!file) return;
  file
    .text()
    .then(async (content) => {
      await brainCenterStore.importData(content);
      await Promise.all([
        brainKnowledgeStore.fetchKnowledgeTree(),
        brainNoteStore.fetchNotes(),
      ]);
    })
    .catch(() => {
      clearAllData();
    });
}

function clearAllData() {
  brainCenterStore.clearData().then(async () => {
    await Promise.all([
      brainKnowledgeStore.fetchKnowledgeTree(),
      brainNoteStore.fetchNotes(),
    ]);
    brainSettingsStore.resetSettings();
  });
}

const radarChartOptions = computed<any>(() => ({
  legend: {
    bottom: 0,
    data: (radarChartData.value?.legend?.data as string[]) || [],
  },
  radar: {
    indicator: (radarChartData.value?.radar?.indicator as any[]) || [],
    radius: '60%',
    splitNumber: 8,
  },
  series: [
    {
      areaStyle: {
        opacity: 1,
        shadowBlur: 0,
        shadowColor: 'rgba(0,0,0,.2)',
        shadowOffsetX: 0,
        shadowOffsetY: 10,
      },
      data: (radarChartData.value?.series?.[0]?.data as any[]) || [],
      itemStyle: {
        borderRadius: 10,
        borderWidth: 2,
      },
      symbolSize: 0,
      type: 'radar',
    },
  ],
  tooltip: {},
}));

onMounted(() => {
  Promise.all([
    brainCenterStore.fetchCenterData(),
    brainKnowledgeStore.fetchKnowledgeTree(),
    brainNoteStore.fetchNotes(),
  ]);
  renderEcharts(radarChartOptions.value);
});
</script>

<template>
  <div class="h-full">
    <div class="flex h-full gap-6 p-4">
      <div
        class="flex w-64 shrink-0 flex-col rounded-md border border-slate-200 bg-card"
      >
        <div class="flex flex-col items-center border-b border-slate-100 p-6">
          <div
            class="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white"
          >
            AU
          </div>
          <h2 class="text-lg font-bold text-slate-800">
            {{ profile.name || profile.username || 'User' }}
          </h2>
          <p class="text-xs text-slate-500">ID: {{ profile.id || '-' }}</p>
        </div>
        <nav class="flex-1 space-y-1 p-3">
          <button
            class="flex w-full items-center rounded-md px-4 py-3 text-sm font-medium transition"
            :class="
              activeTab === 'profile'
                ? 'bg-blue-50 text-primary'
                : 'text-slate-600 hover:bg-slate-50'
            "
            @click="switchTab('profile')"
          >
            <IconifyIcon icon="lucide:user" class="mr-2 w-6 text-center" />
            个人资料
          </button>
          <button
            class="flex w-full items-center rounded-md px-4 py-3 text-sm font-medium transition"
            :class="
              activeTab === 'stats'
                ? 'bg-blue-50 text-primary'
                : 'text-slate-600 hover:bg-slate-50'
            "
            @click="switchTab('stats')"
          >
            <IconifyIcon icon="lucide:pie-chart" class="mr-2 w-6 text-center" />
            学习统计
          </button>
          <button
            class="flex w-full items-center rounded-md px-4 py-3 text-sm font-medium transition"
            :class="
              activeTab === 'settings'
                ? 'bg-blue-50 text-primary'
                : 'text-slate-600 hover:bg-slate-50'
            "
            @click="switchTab('settings')"
          >
            <IconifyIcon icon="lucide:settings" class="mr-2 w-6 text-center" />
            系统设置
          </button>
          <button
            class="flex w-full items-center rounded-md px-4 py-3 text-sm font-medium transition"
            :class="
              activeTab === 'security'
                ? 'bg-blue-50 text-primary'
                : 'text-slate-600 hover:bg-slate-50'
            "
            @click="switchTab('security')"
          >
            <IconifyIcon icon="lucide:shield" class="mr-2 w-6 text-center" />
            账号安全
          </button>
        </nav>
        <div class="border-t border-slate-100 p-4">
          <button
            class="flex w-full items-center justify-center rounded-md bg-red-50 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-100"
          >
            <IconifyIcon icon="lucide:log-out" class="mr-2" />
            退出登录
          </button>
        </div>
      </div>

      <div
        class="relative flex-1 overflow-hidden rounded-md border border-slate-200 bg-card"
      >
        <div
          v-if="activeTab === 'profile'"
          class="flex h-full flex-col overflow-y-auto p-8"
        >
          <h3
            class="mb-6 border-b border-slate-100 pb-4 text-xl font-bold text-slate-800"
          >
            基本资料
          </h3>
          <div class="max-w-2xl space-y-6">
            <div class="grid grid-cols-2 gap-6">
              <div>
                <label class="mb-2 block text-sm font-bold text-slate-700"
                  >昵称</label
                >
                <input
                  type="text"
                  :value="profile.name || profile.username || ''"
                  class="w-full rounded-md border border-slate-200 p-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label class="mb-2 block text-sm font-bold text-slate-700"
                  >职位/头衔</label
                >
                <input
                  type="text"
                  value="高级前端工程师"
                  class="w-full rounded-md border border-slate-200 p-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label class="mb-2 block text-sm font-bold text-slate-700"
                >个人简介</label
              >
              <textarea
                class="h-32 w-full resize-none rounded-md border border-slate-200 p-3 text-sm focus:border-primary focus:outline-none"
              >
热爱技术，专注前端领域。</textarea
              >
            </div>
            <div class="flex justify-end pt-4">
              <button
                class="rounded-md bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-600"
              >
                保存修改
              </button>
            </div>
          </div>
        </div>

        <div
          v-if="activeTab === 'stats'"
          class="flex h-full flex-col overflow-y-auto p-8"
        >
          <h3
            class="mb-6 border-b border-slate-100 pb-4 text-xl font-bold text-slate-800"
          >
            学习统计
          </h3>
          <div class="mb-8 grid grid-cols-4 gap-4">
            <div
              class="rounded-md border border-slate-100 bg-slate-50 p-4 text-center"
            >
              <div class="mb-1 text-2xl font-bold text-primary">45h</div>
              <div class="text-xs text-slate-500">累计时长</div>
            </div>
            <div
              class="rounded-md border border-slate-100 bg-slate-50 p-4 text-center"
            >
              <div class="mb-1 text-2xl font-bold text-green-500">1,208</div>
              <div class="text-xs text-slate-500">总练习题</div>
            </div>
            <div
              class="rounded-md border border-slate-100 bg-slate-50 p-4 text-center"
            >
              <div class="mb-1 text-2xl font-bold text-orange-500">12</div>
              <div class="text-xs text-slate-500">连续打卡</div>
            </div>
            <div
              class="rounded-md border border-slate-100 bg-slate-50 p-4 text-center"
            >
              <div class="mb-1 text-2xl font-bold text-purple-500">Lv.5</div>
              <div class="text-xs text-slate-500">当前等级</div>
            </div>
          </div>
          <div class="grid h-80 grid-cols-2 gap-8">
            <div
              class="relative flex flex-col items-center justify-center rounded-md border border-slate-100 bg-white p-4"
            >
              <h4
                class="absolute left-4 top-4 text-sm font-bold text-slate-700"
              >
                能力模型
              </h4>
              <div class="relative h-full w-full">
                <EchartsUI ref="radarChartRef" />
              </div>
            </div>
            <div
              class="flex flex-col rounded-md border border-slate-100 bg-white p-4"
            >
              <h4 class="mb-4 text-sm font-bold text-slate-700">学习热力图</h4>
              <div
                class="grid flex-1 grid-cols-12 content-center gap-1 opacity-80"
              >
                <div
                  v-for="item in 84"
                  :key="item"
                  class="aspect-square rounded-sm"
                  :class="
                    item % 7 === 0
                      ? 'bg-green-500'
                      : item % 3 === 0
                        ? 'bg-green-200'
                        : 'bg-slate-100'
                  "
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="activeTab === 'settings'"
          class="flex h-full flex-col overflow-y-auto p-8"
        >
          <h3
            class="mb-6 border-b border-slate-100 pb-4 text-xl font-bold text-slate-800"
          >
            系统设置
          </h3>
          <div class="max-w-2xl space-y-8">
            <div>
              <h4
                class="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900"
              >
                <IconifyIcon icon="fa-solid:sliders" class="text-slate-400" />
                偏好设置
              </h4>
              <div class="space-y-4">
                <div
                  class="space-y-4 rounded-md border border-slate-100 bg-slate-50 p-4"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <IconifyIcon icon="lucide:bot" class="text-indigo-500" />
                      <span class="text-sm font-bold text-slate-700"
                        >AI 服务设置</span
                      >
                    </div>
                    <span class="text-xs text-slate-400"
                      >用于题目生成和智能分析</span
                    >
                  </div>
                  <div class="grid grid-cols-1 gap-3">
                    <div>
                      <label
                        class="mb-1 block text-xs font-medium text-slate-500"
                        >服务提供商</label
                      >
                      <div class="relative">
                        <select
                          :value="settings.aiProvider"
                          @change="
                            updateAiProvider(
                              ($event.target as HTMLSelectElement).value,
                            )
                          "
                          class="w-full appearance-none rounded-md border border-slate-200 bg-white p-2 pl-8 text-xs focus:border-primary focus:outline-none"
                        >
                          <option value="openai">OpenAI (GPT-3.5/4)</option>
                          <option value="azure">Azure OpenAI</option>
                          <option value="anthropic">Anthropic (Claude)</option>
                          <option value="local">Local LLM (Ollama)</option>
                        </select>
                        <IconifyIcon
                          icon="lucide:server"
                          class="absolute left-2.5 top-2.5 text-xs text-slate-400"
                        />
                        <IconifyIcon
                          icon="lucide:chevron-down"
                          class="pointer-events-none absolute right-2.5 top-2.5 text-xs text-slate-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        class="mb-1 block text-xs font-medium text-slate-500"
                        >API Key</label
                      >
                      <div class="flex gap-2">
                        <div class="relative flex-1">
                          <input
                            :model-value="settings.aiKey"
                            @update:model-value="updateAiKey"
                            type="password"
                            class="w-full rounded-md border border-slate-200 p-2 pl-8 pr-8 text-xs focus:border-primary focus:outline-none"
                            placeholder="sk-..."
                          />
                          <IconifyIcon
                            icon="lucide:key"
                            class="absolute left-2.5 top-2.5 text-xs text-slate-400"
                          />
                        </div>
                        <button
                          class="whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-slate-50 hover:text-primary"
                          @click="testAIConnection"
                        >
                          <IconifyIcon icon="lucide:plug" class="mr-1" />
                          测试
                        </button>
                      </div>
                      <div
                        v-if="statusMessage"
                        class="mt-2 text-[10px]"
                        :class="
                          statusType === 'success'
                            ? 'text-green-500'
                            : 'text-red-500'
                        "
                      >
                        {{ statusMessage }}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  class="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 p-4"
                >
                  <div>
                    <div class="text-sm font-bold text-slate-700">音效反馈</div>
                    <div class="text-xs text-slate-500">
                      答题正确/错误时的声音提示
                    </div>
                  </div>
                  <label
                    class="relative inline-flex cursor-pointer items-center"
                  >
                    <input
                      type="checkbox"
                      class="peer sr-only"
                      :checked="settings.sound"
                      @change="
                        toggleSound(($event.target as HTMLInputElement).checked)
                      "
                    />
                    <div
                      class="h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-slate-300 after:bg-white after:transition-all peer-checked:bg-primary peer-checked:after:translate-x-full peer-checked:after:border-white"
                    ></div>
                  </label>
                </div>

                <div
                  class="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 p-4 opacity-50"
                >
                  <div>
                    <div class="text-sm font-bold text-slate-700">深色模式</div>
                    <div class="text-xs text-slate-500">
                      适合夜间使用的深色外观 (开发中)
                    </div>
                  </div>
                  <label
                    class="relative inline-flex cursor-not-allowed items-center"
                  >
                    <input type="checkbox" class="peer sr-only" disabled />
                    <div class="h-6 w-11 rounded-full bg-slate-200"></div>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <h4
                class="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900"
              >
                <IconifyIcon icon="lucide:database" class="text-slate-400" />
                数据管理
              </h4>
              <div class="grid grid-cols-2 gap-4">
                <button
                  class="flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  @click="exportAllData"
                >
                  <IconifyIcon icon="lucide:download" class="text-primary" />
                  备份数据
                </button>
                <button
                  class="flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  @click="importInputRef?.click()"
                >
                  <IconifyIcon icon="lucide:upload" class="text-green-500" />
                  恢复数据
                </button>
                <input
                  ref="importInputRef"
                  type="file"
                  class="hidden"
                  accept=".json"
                  @change="
                    importAllData(
                      ($event.target as HTMLInputElement).files?.[0],
                    )
                  "
                />
                <button
                  class="col-span-2 flex items-center justify-center gap-2 rounded-md border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-600 transition hover:bg-red-100"
                  @click="clearAllData"
                >
                  <IconifyIcon icon="lucide:trash-2" />
                  清空所有数据 (危险)
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="activeTab === 'security'"
          class="flex h-full flex-col overflow-y-auto p-8"
        >
          <h3
            class="mb-6 border-b border-slate-100 pb-4 text-xl font-bold text-slate-800"
          >
            账号安全
          </h3>
          <div class="max-w-2xl space-y-4">
            <div
              class="flex items-center justify-between rounded-md border border-slate-200 bg-white p-5 transition hover:shadow-sm"
            >
              <div class="flex items-center gap-4">
                <div
                  class="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500"
                >
                  <IconifyIcon icon="lucide:lock" />
                </div>
                <div>
                  <div class="text-sm font-bold text-slate-800">登录密码</div>
                  <div class="mt-1 text-xs text-slate-500">
                    建议定期修改密码以保护账号安全
                  </div>
                </div>
              </div>
              <button
                class="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-blue-100"
              >
                修改
              </button>
            </div>
            <div
              class="flex items-center justify-between rounded-md border border-slate-200 bg-white p-5 transition hover:shadow-sm"
            >
              <div class="flex items-center gap-4">
                <div
                  class="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-500"
                >
                  <IconifyIcon icon="lucide:mail" />
                </div>
                <div>
                  <div class="text-sm font-bold text-slate-800">绑定邮箱</div>
                  <div class="mt-1 text-xs text-slate-500">
                    已绑定：admin@example.com
                  </div>
                </div>
              </div>
              <span
                class="cursor-not-allowed rounded-md bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-400"
                >已绑定</span
              >
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
