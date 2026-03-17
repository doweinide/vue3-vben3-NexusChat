<script setup lang="ts">
import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import BottomTabBar from '../../components/BottomTabBar.vue';
import KnowledgeTree from '../../components/KnowledgeTree.vue';
import KnowledgeTreeModal from '../../components/KnowledgeTreeModal.vue';
import VbenIcon from '../../components/VbenIcon.vue';

const router = useRouter();
const route = useRoute();

// TODO: 转移到 store
const tree = ref([
  {
    id: 1,
    title: '前端基础',
    children: [
      { id: 11, title: 'HTML5', children: [] },
      { id: 12, title: 'CSS3', children: [] },
    ],
  },
  {
    id: 2,
    title: 'JavaScript',
    children: [
      { id: 21, title: 'ES6+', children: [] },
      { id: 22, title: '原型与继承', children: [] },
    ],
  },
]);

const showAddQuestion = ref(false);
const showTreeSelect = ref(false);
const activeTab = ref('single');
const form = reactive({
  knowledgeId: '',
  knowledgeTitle: '',
  type: 'single',
  content: '',
  batchContent: '',
});

function back(): void {
  router.push('/');
}

function addRootNode(): void {
  const title = '新节点';
  tree.value.push({ id: Date.now(), title, children: [] });
}

function onAddQuestion(): void {
  showAddQuestion.value = true;
}

function closeAddQuestion(): void {
  showAddQuestion.value = false;
}

function onTreeSelect(node: KnowledgeTreeNode): void {
  form.knowledgeId = String(node.id);
  form.knowledgeTitle = node.title;
  showTreeSelect.value = false;
}

if ((route.query?.action as string) === 'addQ') {
  showAddQuestion.value = true;
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#f9fafb]">
    <header
      class="flex h-12 items-center justify-center border-b border-gray-100 bg-white shadow-sm"
    >
      <VbenIcon
        icon="mdi:arrow-left"
        class="absolute left-4 cursor-pointer text-[20px] text-[#4b5563]"
        @click="back"
      />
      <h1 class="text-[18px] font-bold text-[#1f2937]">知识树管理</h1>
      <VbenIcon
        icon="mdi:download"
        class="absolute right-4 text-[20px] text-[#4b5563]"
      />
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div class="mb-4 flex gap-3">
        <button
          class="flex-1 rounded-[12px] border border-[#1890ff] bg-white py-2.5 text-[14px] font-medium text-[#1890ff] shadow-sm active:bg-blue-50"
          @click="onAddQuestion"
        >
          导入/新增题目
        </button>
        <button
          class="flex-1 rounded-[12px] border border-[#1890ff] bg-white py-2.5 text-[14px] font-medium text-[#1890ff] shadow-sm active:bg-blue-50"
          @click="addRootNode"
        >
          新增根节点
        </button>
      </div>
      <div class="rounded-[16px] border border-gray-100 bg-white p-4 shadow-sm">
        <KnowledgeTree :nodes="tree" mode="manage" />
      </div>
    </main>

    <el-drawer
      v-model="showAddQuestion"
      direction="btt"
      size="80%"
      :with-header="false"
      class="custom-drawer"
    >
      <div
        class="flex h-full flex-col overflow-hidden rounded-t-[20px] bg-white"
      >
        <div
          class="flex shrink-0 items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[18px] font-bold text-[#1f2937]">新增题目</h3>
          <VbenIcon
            icon="mdi:close"
            class="cursor-pointer text-[24px] text-[#9ca3af]"
            @click="closeAddQuestion"
          />
        </div>

        <div class="flex shrink-0 border-b border-gray-100">
          <div
            class="flex-1 cursor-pointer py-3 text-center text-[14px] transition-colors"
            :class="
              activeTab === 'single'
                ? 'border-b-2 border-[#1890ff] font-bold text-[#1890ff]'
                : 'text-[#6b7280]'
            "
            @click="activeTab = 'single'"
          >
            单题录入
          </div>
          <div
            class="flex-1 cursor-pointer py-3 text-center text-[14px] transition-colors"
            :class="
              activeTab === 'batch'
                ? 'border-b-2 border-[#1890ff] font-bold text-[#1890ff]'
                : 'text-[#6b7280]'
            "
            @click="activeTab = 'batch'"
          >
            批量导入
          </div>
        </div>

        <div class="flex-1 overflow-y-auto bg-white p-4">
          <div v-if="activeTab === 'single'" class="space-y-4">
            <div
              class="flex items-center justify-between rounded-[12px] border border-gray-100 bg-gray-50 p-3 shadow-sm"
            >
              <span class="text-[14px] text-[#1f2937]">所属知识点</span>
              <el-tree-select
                v-model="form.knowledgeId"
                :data="tree"
                :props="{ label: 'title', value: 'id' }"
                placeholder="请选择"
                filterable
                class="w-[180px]"
              />
            </div>
            <div
              class="flex items-center justify-between rounded-[12px] border border-gray-100 bg-gray-50 p-3 shadow-sm"
            >
              <span class="text-[14px] text-[#1f2937]">题目类型</span>
              <el-radio-group v-model="form.type">
                <el-radio value="single">单选</el-radio>
                <el-radio value="multiple">多选</el-radio>
              </el-radio-group>
            </div>

            <div class="rounded-[12px] border border-gray-100 bg-gray-50 p-4">
              <div class="mb-2 text-[14px] font-medium text-[#374151]">
                题目内容
              </div>
              <el-input
                v-model="form.content"
                type="textarea"
                placeholder="请输入题目描述"
                :autosize="{ minRows: 3, maxRows: 6 }"
                class="custom-el-textarea"
              />
            </div>

            <el-button
              type="primary"
              class="!mt-6 !h-12 w-full !rounded-full !text-[16px]"
              >保存题目</el-button
            >
          </div>

          <div v-else class="space-y-4">
            <div class="rounded-[12px] border border-gray-100 bg-gray-50 p-4">
              <div class="mb-2 text-[14px] font-medium text-[#374151]">
                批量导入 (JSON格式)
              </div>
              <el-input
                v-model="form.batchContent"
                type="textarea"
                placeholder="请输入JSON数据..."
                :autosize="{ minRows: 10, maxRows: 20 }"
                class="custom-el-textarea"
              />
            </div>
            <el-button
              type="primary"
              class="!mt-6 !h-12 w-full !rounded-full !text-[16px]"
              >解析并导入</el-button
            >
          </div>
        </div>
      </div>
    </el-drawer>

    <KnowledgeTreeModal
      v-model="showTreeSelect"
      :nodes="tree"
      mode="select"
      title="选择知识点"
      @select="onTreeSelect"
    />

    <BottomTabBar active="knowledge" />
  </div>
</template>
