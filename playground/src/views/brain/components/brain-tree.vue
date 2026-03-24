<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch, watchEffect } from 'vue';

import { IconifyIcon } from '@vben/icons';

defineOptions({ name: 'BrainTree' });

const props = withDefaults(
  defineProps<{
    defaultCollapsed?: boolean;
    enableDrag?: boolean;
    mode?: 'manage' | 'normal' | 'quiz';
    nodes: BrainTreeNode[];
    selectedId?: IdType | null;
  }>(),
  {
    mode: 'normal',
    selectedId: null,
    defaultCollapsed: false,
    enableDrag: true,
  },
);
const emit = defineEmits<{
  add: [BrainTreeNode];
  move: [
    {
      dragId: IdType;
      sourceIndex: number;
      sourceParentId: IdType | null;
      targetIndex: number;
      targetParentId: IdType | null;
    },
  ];
  remove: [BrainTreeNode];
  select: [BrainTreeNode];
  'update:nodes': [BrainTreeNode[]];
}>();
type IdType = number | string;
type DropMode = 'after' | 'before' | 'inside';

type BrainTreeNode = {
  children?: BrainTreeNode[];
  id: IdType;
  level?: number;
  practice?: number;
  title: string;
  total?: number;
};

type FlatNode = {
  hasChildren: boolean;
  id: IdType;
  index: number;
  isExpanded: boolean;
  level: number;
  node: BrainTreeNode;
  parentId: IdType | null;
  path: IdType[];
};

function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => deepClone(item)) as unknown as T;
  }
  const cloned: Record<string, unknown> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone((obj as Record<string, unknown>)[key]);
    }
  }
  return cloned as T;
}

const localNodes = ref<BrainTreeNode[]>([]);
const openMap = reactive<Record<string, boolean>>({});
const blockToggle = ref(false);
const nodeRefs = reactive<Record<string, HTMLElement | null>>({});

watch(
  () => props.nodes,
  (newVal) => {
    localNodes.value = deepClone(newVal);
  },
  { immediate: true, deep: true },
);

watchEffect(() => {
  const stack = [...localNodes.value];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const key = String(current.id);
    if (openMap[key] === undefined) {
      openMap[key] = !props.defaultCollapsed;
    }
    if (current.children?.length) {
      stack.push(...current.children);
    }
  }
});

const dragContext = reactive<{
  draggingId: IdType | null;
  hoverId: IdType | null;
  hoverMode: DropMode;
  sourceIndex: number;
  sourceParentId: IdType | null;
}>({
  draggingId: null,
  hoverId: null,
  hoverMode: 'inside',
  sourceIndex: -1,
  sourceParentId: null,
});

const flatNodes = computed<FlatNode[]>(() => {
  const result: FlatNode[] = [];
  const traverse = (
    nodes: BrainTreeNode[],
    parentId: IdType | null,
    level: number,
    path: IdType[],
  ) => {
    nodes.forEach((node, index) => {
      const key = String(node.id);
      const isExpanded = Boolean(openMap[key]);
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const currentPath = [...path, node.id];
      result.push({
        node,
        id: node.id,
        parentId,
        level,
        isExpanded,
        hasChildren,
        index,
        path: currentPath,
      });
      if (isExpanded && hasChildren) {
        traverse(node.children!, node.id, level + 1, currentPath);
      }
    });
  };
  traverse(localNodes.value, null, 0, []);
  return result;
});

watch(
  () => flatNodes.value,
  () => {
    const firstRects = collectPositions();
    playFlip(firstRects);
  },
  { deep: true, flush: 'pre' },
);

function setNodeRef(id: IdType, el: unknown) {
  const key = String(id);
  if (el instanceof HTMLElement) {
    nodeRefs[key] = el;
  } else {
    delete nodeRefs[key];
  }
}

function collectPositions() {
  const rects: Record<string, DOMRect> = {};
  for (const item of flatNodes.value) {
    const el = nodeRefs[String(item.id)];
    if (el) {
      rects[String(item.id)] = el.getBoundingClientRect();
    }
  }
  return rects;
}

function playFlip(firstRects: Record<string, DOMRect>) {
  nextTick(() => {
    flatNodes.value.forEach((item) => {
      const key = String(item.id);
      const el = nodeRefs[key];
      const first = firstRects[key];
      if (!el || !first) return;
      const last = el.getBoundingClientRect();
      const deltaX = first.left - last.left;
      const deltaY = first.top - last.top;
      if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;
      el.style.transition = 'none';
      el.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
      void el.offsetHeight;
      el.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = '';
      const cleanup = () => {
        el.style.transition = '';
        el.removeEventListener('transitionend', cleanup);
      };
      el.addEventListener('transitionend', cleanup);
    });
  });
}

function toggleNode(item: FlatNode) {
  if (blockToggle.value) return;
  emit('select', item.node);
  if (!item.hasChildren) return;
  const key = String(item.id);
  openMap[key] = !openMap[key];
}

function getNodeClass(item: FlatNode) {
  if (String(props.selectedId) === String(item.id)) {
    return 'bg-primary/10 text-primary';
  }
  if (
    dragContext.draggingId !== null &&
    String(dragContext.draggingId) === String(item.id)
  ) {
    return 'border-blue-200 bg-blue-50/40 opacity-70';
  }
  if (
    dragContext.hoverId !== null &&
    String(dragContext.hoverId) === String(item.id) &&
    (dragContext.draggingId === null ||
      String(dragContext.draggingId) !== String(item.id))
  ) {
    if (dragContext.hoverMode === 'before')
      return 'border-t-2 border-t-blue-400';
    if (dragContext.hoverMode === 'after')
      return 'border-b-2 border-b-blue-400';
    return 'border-blue-300 bg-blue-50/60';
  }
  return 'text-slate-700 hover:bg-slate-50';
}

function onAdd(item: FlatNode) {
  emit('add', item.node);
}

function onRemove(item: FlatNode) {
  emit('remove', item.node);
}

function onDragStart(item: FlatNode, event: DragEvent) {
  if (!props.enableDrag) return;
  dragContext.draggingId = item.id;
  dragContext.hoverId = null;
  dragContext.sourceIndex = item.index;
  dragContext.sourceParentId = item.parentId;
  blockToggle.value = true;
  event.dataTransfer?.setData('text/plain', String(item.id));
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
  }
}

function onDragOver(item: FlatNode, event: DragEvent) {
  if (!props.enableDrag) return;
  if (
    dragContext.draggingId === null ||
    String(dragContext.draggingId) === String(item.id)
  ) {
    return;
  }
  if (item.path.map(String).includes(String(dragContext.draggingId))) return;
  event.preventDefault();
  event.stopPropagation();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  let mode: DropMode = 'inside';
  const target = event.currentTarget;
  if (target instanceof HTMLElement) {
    const rect = target.getBoundingClientRect();
    const offsetY = event.clientY - rect.top;
    const ratio = rect.height > 0 ? offsetY / rect.height : 0.5;
    if (ratio < 0.25) mode = 'before';
    else if (ratio > 0.75) mode = 'after';
  }
  dragContext.hoverMode = mode;
  dragContext.hoverId = item.id;
}

function findNodeWithParent(
  nodes: BrainTreeNode[],
  id: IdType,
): null | {
  index: number;
  node: BrainTreeNode;
  parentList: BrainTreeNode[];
} {
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i]!;
    if (String(node.id) === String(id)) {
      return { node, parentList: nodes, index: i };
    }
    if (node.children && node.children.length > 0) {
      const result = findNodeWithParent(node.children, id);
      if (result) return result;
    }
  }
  return null;
}

function onDrop(item: FlatNode, event: DragEvent) {
  if (!props.enableDrag) return;
  event.preventDefault();
  event.stopPropagation();
  if (
    dragContext.draggingId === null ||
    String(dragContext.draggingId) === String(item.id)
  ) {
    resetDragContext();
    return;
  }
  if (item.path.map(String).includes(String(dragContext.draggingId))) {
    resetDragContext();
    return;
  }

  const dragId = dragContext.draggingId;
  const sourceData = findNodeWithParent(localNodes.value, dragId);
  if (!sourceData) {
    resetDragContext();
    return;
  }

  const { node: dragNode, parentList: sourceList, index: sIndex } = sourceData;
  sourceList.splice(sIndex, 1);
  let payload: null | {
    dragId: IdType;
    sourceIndex: number;
    sourceParentId: IdType | null;
    targetIndex: number;
    targetParentId: IdType | null;
  } = null;

  if (dragContext.hoverMode === 'inside') {
    const targetData = findNodeWithParent(localNodes.value, item.id);
    if (targetData) {
      const targetNode = targetData.node;
      if (!targetNode.children) targetNode.children = [];
      targetNode.children.push(dragNode);
      payload = {
        dragId,
        sourceParentId: dragContext.sourceParentId,
        sourceIndex: dragContext.sourceIndex,
        targetParentId: item.id,
        targetIndex: targetNode.children.length - 1,
      };
      const key = String(item.id);
      if (!openMap[key]) openMap[key] = true;
    }
  } else {
    const targetData = findNodeWithParent(localNodes.value, item.id);
    if (targetData) {
      const { parentList: targetList, index: tIndex } = targetData;
      const insertIndex =
        dragContext.hoverMode === 'after' ? tIndex + 1 : tIndex;
      targetList.splice(insertIndex, 0, dragNode);
      payload = {
        dragId,
        sourceParentId: dragContext.sourceParentId,
        sourceIndex: dragContext.sourceIndex,
        targetParentId: item.parentId,
        targetIndex: insertIndex,
      };
    }
  }

  emit('update:nodes', deepClone(localNodes.value));
  if (payload) emit('move', payload);
  resetDragContext();
}

function onDragEnd() {
  resetDragContext();
}

function resetDragContext() {
  dragContext.draggingId = null;
  dragContext.hoverId = null;
  dragContext.sourceIndex = -1;
  dragContext.sourceParentId = null;
  setTimeout(() => {
    blockToggle.value = false;
  }, 0);
}
</script>

<template>
  <ul class="space-y-1.5">
    <li
      v-for="item in flatNodes"
      :key="item.id"
      :ref="(el) => setNodeRef(item.id, el)"
      :draggable="props.enableDrag"
      :style="{ paddingLeft: `${item.level * 14}px` }"
      @dragend="onDragEnd"
      @dragstart="onDragStart(item, $event)"
    >
      <div
        class="group flex items-center justify-between rounded-md border border-transparent px-2.5 py-2 text-sm transition"
        :class="getNodeClass(item)"
        @click="toggleNode(item)"
        @dragover="onDragOver(item, $event)"
        @drop="onDrop(item, $event)"
      >
        <span class="flex min-w-0 items-center gap-2.5">
          <IconifyIcon
            v-if="item.hasChildren"
            class="text-[14px] text-slate-400 transition"
            :class="item.isExpanded ? 'rotate-90' : ''"
            icon="lucide:chevron-right"
          />
          <IconifyIcon
            v-else
            class="text-[14px] text-slate-300"
            icon="lucide:dot"
          />
          <IconifyIcon
            class="text-[15px]"
            :icon="
              item.hasChildren ? 'lucide:folder-closed' : 'lucide:file-text'
            "
          />
          <span class="truncate">{{ item.node.title }}</span>
        </span>
        <span
          v-if="props.mode === 'manage'"
          class="flex items-center gap-2 text-[11px] text-slate-400 opacity-0 transition group-hover:opacity-100"
        >
          <IconifyIcon
            icon="lucide:plus"
            class="cursor-pointer"
            @click.stop="onAdd(item)"
          />
          <IconifyIcon
            icon="lucide:trash-2"
            class="cursor-pointer text-red-400"
            @click.stop="onRemove(item)"
          />
        </span>
        <span
          v-else-if="props.mode === 'quiz'"
          class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500"
        >
          {{ item.node.practice ?? 0 }}/{{ item.node.total ?? 0 }}
        </span>
      </div>
    </li>
  </ul>
</template>
