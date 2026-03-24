import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';

import {
  get_notes,
  get_questions,
  post_notes,
  post_web_note_generate_questions,
  put_notes_id,
} from '#/api/auto-api';

export type BrainNoteQuestion = {
  id: number | string;
  options?: string[];
  title: string;
  type: string;
};

export type BrainNote = {
  content: string;
  count: number;
  date: string;
  id: number | string;
  nodeId?: null | string;
  questions: BrainNoteQuestion[];
  tag: string;
  title: string;
};

export const useBrainNoteStore = defineStore('brainNote', {
  state: () => ({
    notes: useStorage<BrainNote[]>('brain_notes', []),
    loading: false,
  }),
  actions: {
    async fetchNotes(params?: {
      keyword?: string;
      nodeId?: string;
      tag?: string;
    }) {
      this.loading = true;
      try {
        const response = await get_notes({
          params: { limit: 100, page: 1, ...params },
        });
        this.notes = (response.items ?? []).map((item) => ({
          id: item.id,
          title: item.title,
          date: item.updatedAt.slice(0, 10),
          count: item.questionCount,
          tag: item.tag ?? '未分类',
          content: item.content,
          nodeId: item.nodeId ?? null,
          questions: [],
        }));
        return this.notes;
      } finally {
        this.loading = false;
      }
    },
    async fetchNoteQuestions(noteId: string) {
      const response = await get_questions({
        params: { limit: 100, page: 1, noteId },
      });
      return (response.items ?? []).map((item) => ({
        id: item.id,
        title: item.title,
        type: mapQuestionTypeToLabel(item.type),
        options: item.options ?? [],
      }));
    },
    async saveNote(payload: {
      content: string;
      id?: string;
      nodeId?: null | string;
      tag?: null | string;
      title: string;
    }) {
      if (payload.id) {
        await put_notes_id({
          id: payload.id,
          body: {
            content: payload.content,
            nodeId: payload.nodeId ?? undefined,
            tag: payload.tag ?? undefined,
            title: payload.title,
          },
        });
        await this.fetchNotes();
        return payload.id;
      }
      const created = await post_notes({
        body: {
          content: payload.content,
          nodeId: payload.nodeId ?? undefined,
          sourceType: 'text',
          tag: payload.tag ?? undefined,
          title: payload.title,
        },
      });
      await this.fetchNotes();
      return created.id;
    },
    async generateQuestionsForNote(noteId: string, count = 5) {
      const created = await post_web_note_generate_questions({
        body: { noteId, count },
      });
      await this.fetchNotes();
      return created;
    },
    setNotes(notes: BrainNote[]) {
      this.notes = notes;
    },
    resetNotes() {
      this.notes = [];
    },
  },
});

function mapQuestionTypeToLabel(type: string) {
  if (type === 'single') return '单选题';
  if (type === 'multiple') return '多选题';
  if (type === 'judge') return '判断题';
  if (type === 'blank') return '填空题';
  return type;
}
