<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch, watchEffect } from 'vue';

import VbenIcon from './VbenIcon.vue';

defineOptions({ name: 'KnowledgeTree' });

const props = withDefaults(
  defineProps<{
    defaultCollapsed?: boolean;
    enableDrag?: boolean;
    mode?: 'display' | 'manage' | 'select';
    nodes: KnowledgeTreeNode[];
  }>(),
  { mode: 'select', defaultCollapsed: true, enableDrag: true },
);

const emit = defineEmits<{
  (e: 'select', node: KnowledgeTreeNode): void;
  (e: 'add', node: KnowledgeTreeNode): void;
  (e: 'remove', node: KnowledgeTreeNode): void;
  (e: 'toggle', node: KnowledgeTreeNode, open: boolean): void;
  (e: 'clickItem', node: KnowledgeTreeNode): void;
  (e: 'update:nodes', nodes: KnowledgeTreeNode[]): void;
  (
    e: 'move',
    payload: {
      dragId: IdType;
      sourceIndex: number;
      sourceParentId: IdType | null;
      targetIndex: number;
      targetParentId: IdType | null;
    },
  ): void;
}>();

defineSlots<{
  actions(props: {
    mode: 'display' | 'manage' | 'select';
    node: KnowledgeTreeNode;
  }): any;
  icon(props: { node: KnowledgeTreeNode }): any;
  subtitle(props: { node: KnowledgeTreeNode }): any;
}>();

// 简单的深拷贝，避免 structuredClone 遇到 Proxy 或特殊对象时报错
function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => deepClone(item)) as unknown as T;
  }
  const cloned: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone((obj as any)[key]);
    }
  }
  return cloned;
}

type IdType = number | string;
type DropMode = 'after' | 'before' | 'inside';

export type KnowledgeTreeNode = {
  [key: string]: any;
  children?: KnowledgeTreeNode[];
  id: IdType;
  noteCount?: number;
  questionCount?: number;
  title: string;
  total?: number;
};

type FlatNode = {
  hasChildren: boolean;
  id: IdType;
  index: number;
  isExpanded: boolean;
  level: number;
  node: KnowledgeTreeNode;
  parentId: IdType | null;
  path: IdType[];
};

const openMap = reactive<Record<IdType, boolean>>({});
const blockToggle = ref(false);
const nodeRefs = reactive<Record<string, HTMLElement | null>>({});

// 内部维护一份数据的深拷贝
const localNodes = ref<KnowledgeTreeNode[]>([]);

watch(
  () => props.nodes,
  (newVal) => {
    localNodes.value = deepClone(newVal);
  },
  { immediate: true, deep: true },
);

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

// 初始化展开状态
watchEffect(() => {
  const stack: KnowledgeTreeNode[] = [...localNodes.value];
  while (stack.length > 0) {
    const n = stack.pop()!;
    if (openMap[n.id] === undefined) {
      openMap[n.id] = !props.defaultCollapsed;
    }
    if (n.children?.length) {
      stack.push(...n.children);
    }
  }
});

// 扁平化数据计算
const flatNodes = computed<FlatNode[]>(() => {
  const result: FlatNode[] = [];

  const traverse = (
    nodes: KnowledgeTreeNode[],
    parentId: IdType | null,
    level: number,
    path: IdType[],
  ) => {
    nodes.forEach((node, index) => {
      const isExpanded = !!openMap[node.id];
      const hasChildren = !!(node.children && node.children.length > 0);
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

function toggle(flatNode: FlatNode): void {
  if (blockToggle.value) return;
  const next = !openMap[flatNode.id];
  openMap[flatNode.id] = next;
  emit('toggle', flatNode.node, next);
  emit('clickItem', flatNode.node);
}

function onAdd(flatNode: FlatNode): void {
  emit('add', flatNode.node);
}

function onRemove(flatNode: FlatNode): void {
  emit('remove', flatNode.node);
}

function getNodeClass(flatNode: FlatNode): string {
  if (dragContext.draggingId === flatNode.id) {
    return 'border-blue-200 bg-blue-50/40 opacity-70';
  }
  if (
    dragContext.hoverId === flatNode.id &&
    dragContext.draggingId !== flatNode.id
  ) {
    if (dragContext.hoverMode === 'before')
      return 'border-t-2 border-t-blue-400';
    if (dragContext.hoverMode === 'after')
      return 'border-b-2 border-b-blue-400';
    return 'border-blue-300 bg-blue-50/60';
  }
  return '';
}

function setNodeRef(id: IdType, el: unknown): void {
  const key = String(id);
  if (el instanceof HTMLElement) {
    nodeRefs[key] = el;
  } else {
    delete nodeRefs[key];
  }
}

function collectPositions() {
  const rects: Record<string, DOMRect> = {};
  for (const fNode of flatNodes.value) {
    const el = nodeRefs[String(fNode.id)];
    if (el) rects[String(fNode.id)] = el.getBoundingClientRect();
  }
  return rects;
}

function playFlip(firstRects: Record<string, DOMRect>): void {
  nextTick(() => {
    flatNodes.value.forEach((fNode) => {
      const key = String(fNode.id);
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

function onDragStart(flatNode: FlatNode, event: DragEvent): void {
  if (!props.enableDrag) return;
  dragContext.draggingId = flatNode.id;
  dragContext.hoverId = null;
  dragContext.sourceIndex = flatNode.index;
  dragContext.sourceParentId = flatNode.parentId;
  blockToggle.value = true;
  event.dataTransfer?.setData('text/plain', String(flatNode.id));
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
}

function onDragOver(flatNode: FlatNode, event: DragEvent): void {
  if (!props.enableDrag) return;
  if (dragContext.draggingId === null || dragContext.draggingId === flatNode.id)
    return;

  // 阻止拖拽到自己的子节点中
  if (flatNode.path.includes(dragContext.draggingId)) return;

  event.preventDefault();
  event.stopPropagation();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  const currentTarget = event.currentTarget;
  let mode: DropMode = 'inside';
  if (currentTarget instanceof HTMLElement) {
    const rect = currentTarget.getBoundingClientRect();
    const offsetY = event.clientY - rect.top;
    const ratio = rect.height > 0 ? offsetY / rect.height : 0.5;
    if (ratio < 0.25) mode = 'before';
    else if (ratio > 0.75) mode = 'after';
  }
  dragContext.hoverMode = mode;
  dragContext.hoverId = flatNode.id;
}

// 内部帮助函数：根据 ID 查找节点及其父节点引用
function findNodeWithParent(
  nodes: KnowledgeTreeNode[],
  id: IdType,
  // eslint-disable-next-line unused-imports/no-unused-vars
  parent: KnowledgeTreeNode | null = null,
  // eslint-disable-next-line unused-imports/no-unused-vars
  index = -1,
): null | {
  index: number;
  node: KnowledgeTreeNode;
  parentList: KnowledgeTreeNode[];
} {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]!;
    if (node.id === id) {
      return { node, parentList: nodes, index: i };
    }
    if (node.children && node.children.length > 0) {
      const result = findNodeWithParent(node.children, id, node, i);
      if (result) return result;
    }
  }
  return null;
}

function onDrop(flatNode: FlatNode, event: DragEvent): void {
  if (!props.enableDrag) return;
  event.preventDefault();
  event.stopPropagation();
  if (
    dragContext.draggingId !== null &&
    dragContext.draggingId !== flatNode.id
  ) {
    // 阻止拖拽到自己的子节点中
    if (flatNode.path.includes(dragContext.draggingId)) {
      resetDragContext();
      return;
    }

    const dragId = dragContext.draggingId;
    const sourceData = findNodeWithParent(localNodes.value, dragId);

    if (sourceData) {
      // 1. 从原位置移除节点
      const {
        node: dragNode,
        parentList: sourceList,
        index: sIndex,
      } = sourceData;
      sourceList.splice(sIndex, 1);

      let payload = null;

      // 2. 插入到新位置
      if (dragContext.hoverMode === 'inside') {
        const targetData = findNodeWithParent(localNodes.value, flatNode.id);
        if (targetData) {
          const targetNode = targetData.node;
          if (!targetNode.children) targetNode.children = [];
          targetNode.children.push(dragNode);

          payload = {
            dragId,
            sourceParentId: dragContext.sourceParentId,
            sourceIndex: dragContext.sourceIndex,
            targetParentId: flatNode.id,
            targetIndex: targetNode.children.length - 1,
          };
        }
        // 自动展开目标节点
        if (!openMap[flatNode.id]) {
          openMap[flatNode.id] = true;
        }
      } else {
        const targetData = findNodeWithParent(localNodes.value, flatNode.id);
        if (targetData) {
          const { parentList: targetList, index: tIndex } = targetData;
          const insertIndex =
            dragContext.hoverMode === 'after' ? tIndex + 1 : tIndex;
          targetList.splice(insertIndex, 0, dragNode);

          payload = {
            dragId,
            sourceParentId: dragContext.sourceParentId,
            sourceIndex: dragContext.sourceIndex,
            targetParentId: flatNode.parentId,
            targetIndex: insertIndex,
          };
        }
      }

      // 发出带有新树的数据，供外部同步
      emit('update:nodes', localNodes.value);

      // 保持兼容旧的 move 事件
      if (payload) {
        emit('move', payload);
      }
    }
  }
  resetDragContext();
}

function onDragEnd(): void {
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
  <ul class="space-y-3">
    <li
      v-for="fNode in flatNodes"
      :key="fNode.id"
      :ref="(el) => setNodeRef(fNode.id, el)"
      :draggable="props.enableDrag"
      @dragstart="onDragStart(fNode, $event)"
      @dragend="onDragEnd"
      :style="{ paddingLeft: `${fNode.level * 24}px` }"
      class="transition-all duration-300"
    >
      <div
        class="flex items-center justify-between rounded-[12px] border border-gray-100 bg-[#ffffff] p-4 shadow-sm transition-all active:scale-[0.99]"
        :class="getNodeClass(fNode)"
        @dragover="onDragOver(fNode, $event)"
        @drop="onDrop(fNode, $event)"
        @click.stop="toggle(fNode)"
      >
        <div class="flex flex-1 items-center gap-3 overflow-hidden">
          <slot name="icon" :node="fNode.node">
            <VbenIcon
              icon="mdi:folder"
              class="shrink-0 text-[24px] text-[#fbbf24]"
            />
          </slot>
          <div class="flex-1 overflow-hidden">
            <div class="truncate text-[15px] font-[500] text-[#1f2937]">
              {{ fNode.node.title }}
            </div>
            <slot name="subtitle" :node="fNode.node">
              <div class="text-[12px] text-[#9ca3af]">
                {{ fNode.node.children?.length || 0 }} 子项
              </div>
            </slot>
          </div>
        </div>

        <div class="ml-2 flex shrink-0 items-center gap-3">
          <slot name="actions" :node="fNode.node" :mode="props.mode">
            <template v-if="props.mode === 'manage'">
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#9ca3af] hover:bg-gray-50 active:scale-90"
                @click.stop="onAdd(fNode)"
              >
                <VbenIcon icon="mdi:plus" class="text-[20px]" />
              </button>
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#9ca3af] hover:bg-gray-50 active:scale-90"
                @click.stop="onRemove(fNode)"
              >
                <VbenIcon icon="mdi:trash-can-outline" class="text-[18px]" />
              </button>
            </template>
            <template v-else-if="props.mode === 'select'">
              <button
                v-if="fNode.hasChildren"
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#9ca3af] transition-transform duration-200"
                :class="fNode.isExpanded ? 'rotate-90' : ''"
              >
                <VbenIcon icon="mdi:chevron-right" class="text-[20px]" />
              </button>
            </template>
          </slot>
        </div>
      </div>
    </li>
  </ul>
</template>
