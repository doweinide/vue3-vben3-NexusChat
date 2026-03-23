<script setup lang="ts">
import type { Question } from '../../stores/quiz';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { storeToRefs } from 'pinia';

import ModernHeader from '../../components/ModernHeader.vue';
import VbenIcon from '../../components/VbenIcon.vue';
import { useQuizDataStore } from '../../stores/quiz';

const router = useRouter();
const quizDataStore = useQuizDataStore();
const { questions } = storeToRefs(quizDataStore);

const idx = ref(0);
const answers = ref<Record<number, string>>({});
const showOverview = ref(false);

const current = computed<Question | undefined>(
  () => questions.value[idx.value],
);

function back(): void {
  router.push('/');
}

function selectOption(qId: number, key: string): void {
  answers.value = { ...answers.value, [qId]: key };
}

function prev(): void {
  if (idx.value > 0) idx.value -= 1;
}

function nextOrSubmit(): void {
  if (idx.value < questions.value.length - 1) {
    idx.value += 1;
  } else {
    showOverview.value = true;
  }
}

function score(): number {
  const total = questions.value.length;
  let correct = 0;
  for (const q of questions.value) {
    if (answers.value[q.id] === q.correct) correct += 1;
  }
  return Math.round((correct / total) * 100);
}
</script>

<template>
  <div class="relative flex h-full flex-col bg-[#F2F2F7] font-sans">
    <!-- Top Background Decoration -->
    <div
      class="pointer-events-none absolute left-0 right-0 top-0 h-[250px] overflow-hidden"
    >
      <div
        class="absolute -left-1/4 -top-1/4 h-[350px] w-[350px] rounded-full bg-gradient-to-br from-blue-300/40 to-indigo-300/40 blur-[70px]"
      ></div>
      <div
        class="absolute -right-1/4 top-0 h-[300px] w-[300px] rounded-full bg-gradient-to-bl from-emerald-300/20 to-teal-300/20 blur-[60px]"
      ></div>
      <div
        class="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F2F2F7] to-transparent"
      ></div>
    </div>

    <!-- Modern Header -->
    <ModernHeader title="做题中" @back="back">
      <template #right>
        <div
          class="flex items-center justify-center rounded-full bg-white/60 px-3 py-1 text-[13px] font-[700] text-slate-600 shadow-sm ring-1 ring-black/[0.03] backdrop-blur-md"
        >
          <span class="mr-0.5 text-blue-600">{{ idx + 1 }}</span> /
          {{ questions.length }}
        </div>
      </template>
    </ModernHeader>

    <main class="relative z-10 flex-1 overflow-y-auto px-4 pb-28 pt-4">
      <div
        v-if="!showOverview"
        class="overflow-hidden rounded-[28px] bg-white/90 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <div class="mb-5 flex items-center justify-between">
          <div
            class="flex items-center gap-2 rounded-full bg-blue-50/80 px-3 py-1.5 ring-1 ring-blue-100/50"
          >
            <VbenIcon
              icon="solar:document-text-bold-duotone"
              class="text-[14px] text-blue-500"
            />
            <span class="text-[12px] font-[700] text-blue-600">{{
              current?.type
            }}</span>
          </div>
        </div>

        <h3
          class="mb-8 text-[17px] font-[700] leading-relaxed tracking-tight text-slate-800"
        >
          {{ current?.title }}
        </h3>

        <div class="space-y-3.5">
          <div
            v-for="(opt, i) in current?.options || []"
            :key="i"
            class="group flex cursor-pointer items-center gap-4 rounded-[20px] p-4 transition-all active:scale-[0.98]"
            :class="
              current && answers[current.id] === opt.charAt(0)
                ? 'bg-blue-500 text-white shadow-[0_4px_20px_rgba(59,130,246,0.3)] ring-1 ring-blue-600'
                : 'bg-slate-50/80 text-slate-700 ring-1 ring-slate-200/60 hover:bg-slate-100'
            "
            @click="current && selectOption(current.id, opt.charAt(0))"
          >
            <div
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] font-[800] transition-colors"
              :class="
                current && answers[current.id] === opt.charAt(0)
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'bg-white text-slate-400 shadow-sm ring-1 ring-slate-200/60 group-hover:text-slate-500'
              "
            >
              {{
                current && answers[current.id] === opt.charAt(0)
                  ? '✓'
                  : String.fromCharCode(65 + i)
              }}
            </div>
            <div class="flex-1 text-[15px] font-[500] leading-relaxed">
              {{ opt.substring(3) }}
            </div>
          </div>
        </div>
      </div>

      <div
        v-else
        class="overflow-hidden rounded-[28px] bg-white/90 p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-black/[0.03] backdrop-blur-xl"
      >
        <div
          class="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-400 to-teal-400 shadow-[0_8px_25px_rgba(16,185,129,0.3)]"
        >
          <VbenIcon icon="solar:cup-star-bold" class="text-[48px] text-white" />
        </div>
        <div class="mb-2 text-[15px] font-[600] text-slate-500">本次得分</div>
        <div class="mb-1 text-[56px] font-[800] tracking-tight text-slate-800">
          {{ score() }}<span class="ml-1 text-[24px] text-slate-400">分</span>
        </div>
        <div class="mb-10 text-[14px] font-medium text-slate-400">
          共完成 {{ questions.length }} 道题目
        </div>

        <div class="flex flex-col gap-3">
          <button
            class="flex h-12 w-full items-center justify-center rounded-[16px] bg-blue-500 text-[15px] font-[700] text-white shadow-[0_4px_15px_rgba(59,130,246,0.3)] transition-transform active:scale-[0.98] active:bg-blue-600"
            @click="
              showOverview = false;
              idx = 0;
              answers = {} as any;
            "
          >
            再来一组
          </button>
          <button
            class="flex h-12 w-full items-center justify-center rounded-[16px] bg-slate-100 text-[15px] font-[700] text-slate-600 transition-transform active:scale-[0.98] active:bg-slate-200"
            @click="back"
          >
            返回首页
          </button>
        </div>
      </div>
    </main>

    <!-- Bottom Actions -->
    <div
      v-if="!showOverview"
      class="pb-safe fixed bottom-0 left-0 right-0 z-50 mx-auto flex max-w-md items-center justify-between border-t border-slate-100/60 bg-white/80 px-6 py-4 shadow-[0_-10px_30px_rgb(0,0,0,0.02)] backdrop-blur-xl"
    >
      <button
        class="flex h-11 items-center justify-center gap-1.5 rounded-full px-5 text-[14px] font-[600] transition-colors"
        :class="
          idx === 0
            ? 'cursor-not-allowed text-slate-300'
            : 'bg-slate-100 text-slate-600 active:bg-slate-200'
        "
        :disabled="idx === 0"
        @click="prev"
      >
        <VbenIcon icon="solar:alt-arrow-left-outline" class="text-[16px]" />
        上一题
      </button>

      <button
        class="flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r px-8 text-[14px] font-[700] text-white shadow-[0_4px_15px_rgba(59,130,246,0.3)] transition-transform active:scale-95"
        :class="
          idx < questions.length - 1
            ? 'from-blue-500 to-indigo-500'
            : 'from-emerald-400 to-teal-500 shadow-[0_4px_15px_rgba(16,185,129,0.3)]'
        "
        @click="nextOrSubmit"
      >
        {{ idx < questions.length - 1 ? '下一题' : '提交试卷' }}
        <VbenIcon
          :icon="
            idx < questions.length - 1
              ? 'solar:alt-arrow-right-outline'
              : 'solar:check-circle-bold'
          "
          class="text-[16px]"
        />
      </button>
    </div>
  </div>
</template>
