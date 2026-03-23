<script setup lang="ts">
type Note = {
  content: string;
  count: number;
  date: string;
  id: number;
  tag: string;
  title: string;
};

const props = defineProps<{
  note: Note;
}>();

const emit = defineEmits<{
  (e: 'open'): void;
}>();

function open(): void {
  emit('open');
}
</script>

<template>
  <div
    class="group cursor-pointer rounded-[20px] bg-white p-4 shadow-[0_2px_15px_rgb(0,0,0,0.03)] ring-1 ring-black/[0.02] transition-all active:scale-[0.98] active:bg-slate-50/50"
    @click="open"
  >
    <div class="mb-2.5 flex items-start justify-between gap-3">
      <h3
        class="line-clamp-1 text-[16px] font-[600] tracking-tight text-slate-800"
      >
        {{ props.note.title }}
      </h3>
      <span
        class="shrink-0 rounded-full bg-slate-100/80 px-2.5 py-1 text-[11px] font-medium text-slate-500"
        >{{ props.note.date }}</span
      >
    </div>
    <p class="mb-4 line-clamp-2 text-[13px] leading-relaxed text-slate-500">
      {{ props.note.content }}
    </p>
    <div class="flex items-center justify-between pt-1">
      <div class="flex items-center gap-2">
        <span
          class="rounded-[8px] bg-blue-50/80 px-2.5 py-1 text-[11px] font-[600] text-blue-600"
        >
          {{ props.note.tag }}
        </span>
      </div>
      <div
        class="flex items-center gap-1 text-[12px] font-medium text-slate-400"
      >
        <span
          class="flex items-center gap-1"
          :class="props.note.count > 0 ? 'text-emerald-500' : ''"
        >
          {{ props.note.count }} 题
        </span>
      </div>
    </div>
  </div>
</template>
