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
    class="rounded-xl border border-gray-100 bg-[#ffffff] p-4 transition active:scale-[0.98]"
    @click="open"
  >
    <div class="mb-2 flex items-start justify-between">
      <h3 class="line-clamp-1 text-[15px] font-[700] text-[#111827]">
        {{ props.note.title }}
      </h3>
      <span
        class="rounded-full bg-gray-50 px-2 py-0.5 text-[10px] text-[#9ca3af]"
        >{{ props.note.date }}</span
      >
    </div>
    <p class="mb-3 line-clamp-2 text-[13px] text-[#6b7280]">
      {{ props.note.content }}
    </p>
    <div class="flex items-center justify-between border-t border-gray-50 pt-2">
      <span class="rounded bg-blue-50 px-2 py-0.5 text-[10px] text-[#1890ff]">{{
        props.note.tag
      }}</span>
      <span class="text-[10px] text-[#9ca3af]">{{ props.note.count }} 题</span>
    </div>
  </div>
</template>
