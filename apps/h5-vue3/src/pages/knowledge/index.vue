<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import BottomTabBar from '../../components/BottomTabBar.vue';
import KnowledgeTree from '../../components/KnowledgeTree.vue';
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

if ((route.query?.action as string) === 'addQ') {
  showAddQuestion.value = true;
}
</script>

<template>
  <div class="relative flex h-full flex-col">
    <header
      class="flex h-12 items-center justify-center border-b border-gray-200"
    >
      <VbenIcon
        icon="mdi:arrow-left"
        class="absolute left-4 cursor-pointer text-[16px] text-[#4b5563]"
        @click="back"
      />
      <h1 class="text-[16px] text-[#1f2937]">知识树管理</h1>
      <VbenIcon
        icon="mdi:download"
        class="absolute right-4 text-[16px] text-[#4b5563]"
      />
    </header>

    <main class="flex-1 overflow-y-auto p-4 pb-24">
      <div class="mb-4 flex gap-2">
        <button
          class="flex-1 rounded-lg border border-[#1890ff] bg-white py-2 text-[12px] text-[#1890ff]"
          @click="onAddQuestion"
        >
          导入/新增题目
        </button>
        <button
          class="flex-1 rounded-lg border border-[#1890ff] bg-white py-2 text-[12px] text-[#1890ff]"
          @click="addRootNode"
        >
          新增根节点
        </button>
      </div>
      <div class="rounded-xl border border-gray-100 bg-white p-2">
        <KnowledgeTree :nodes="tree" mode="manage" />
      </div>
    </main>

    <div
      v-if="showAddQuestion"
      class="fixed inset-0 z-50 flex items-end bg-black/40"
    >
      <div class="flex h-[70%] w-full flex-col rounded-t-2xl bg-white">
        <div
          class="flex items-center justify-between border-b border-gray-100 p-4"
        >
          <h3 class="text-[14px] text-[#1f2937]">新增题目</h3>
          <span
            class="cursor-pointer text-[20px] text-[#9ca3af]"
            @click="closeAddQuestion"
            >×</span
          >
        </div>
        <div class="flex-1 overflow-y-auto p-4">
          <div class="space-y-3">
            <div>
              <label class="mb-1 block text-[12px] text-[#6b7280]"
                >题目类型</label
              >
              <div class="flex gap-4 text-[12px] text-[#374151]">
                <label class="flex items-center gap-1">
                  <input type="radio" checked />
                  单选
                </label>
                <label class="flex items-center gap-1">
                  <input type="radio" />
                  多选
                </label>
              </div>
            </div>
            <div>
              <label class="mb-1 block text-[12px] text-[#6b7280]"
                >题目内容</label
              >
              <textarea
                class="w-full resize-none rounded-lg border border-gray-200 p-3 text-[12px]"
                rows="4"
              ></textarea>
            </div>
            <button
              class="w-full rounded-lg bg-[#1890ff] py-3 text-[12px] text-white"
            >
              保存题目
            </button>
          </div>
        </div>
      </div>
    </div>

    <BottomTabBar active="knowledge" />
  </div>
</template>
