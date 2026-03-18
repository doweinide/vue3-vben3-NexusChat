<script setup lang="ts">
import { computed } from 'vue';

import { ElPagination } from 'element-plus';

const props = defineProps<{
  currentPage: number;
  layout?: string;
  pageSize: number;
  total: number;
}>();

const emit = defineEmits<{
  (e: 'update:currentPage', page: number): void;
  (e: 'update:pageSize', size: number): void;
  (e: 'change', page: number, size: number): void;
}>();

const current = computed({
  get: () => props.currentPage,
  set: (val) => emit('update:currentPage', val),
});

const size = computed({
  get: () => props.pageSize,
  set: (val) => emit('update:pageSize', val),
});

function handleCurrentChange(val: number): void {
  emit('change', val, size.value);
}

function handleSizeChange(val: number): void {
  emit('change', current.value, val);
}
</script>

<template>
  <div class="flex w-full justify-center py-4">
    <ElPagination
      v-model:current-page="current"
      v-model:page-size="size"
      :total="total"
      :layout="layout || 'prev, pager, next'"
      :background="true"
      small
      class="custom-pagination"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    />
  </div>
</template>

<style scoped>
/* 针对移动端进行的样式微调 */
:deep(.custom-pagination .el-pager li) {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 5%);
}

:deep(.custom-pagination .el-pager li.is-active) {
  color: white;
  background-color: #1890ff !important;
}

:deep(.custom-pagination button.btn-prev),
:deep(.custom-pagination button.btn-next) {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 5%);
}
</style>
