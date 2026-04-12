<script lang="tsx" setup>
import { IconifyIcon } from '@vben/icons';

import { VbenContextMenu } from '@vben-core/shadcn-ui';

import { message } from 'ant-design-vue';

import { useImUiStore } from '#/store/im-ui';

import ImUserAvatar from './im-user-avatar.vue';

/**
 * 消息气泡组件：
 * - 负责文本/图片消息展示
 * - 提供右键菜单（复制内容、复制消息ID、预览图片）
 * - 支持群聊场景下的发送者元信息展示
 */
interface MessageItem {
  avatar?: string;
  delivered?: boolean;
  id: string;
  image?: string;
  sender: 'me' | 'other';
  senderName?: string;
  senderRole?: number;
  text?: string;
  time: string;
}

const props = withDefaults(
  defineProps<{
    msg: MessageItem;
    showSenderMeta?: boolean;
  }>(),
  {
    showSenderMeta: false,
  },
);

const imUiStore = useImUiStore();

// 复制文本内容到剪贴板
async function copyText() {
  const text = props.msg.text || '';
  if (!text) {
    message.warning('该消息无文本内容');
    return;
  }
  await navigator.clipboard.writeText(text);
  message.success('已复制消息内容');
}

// 复制消息主键 ID，便于排障或定位
async function copyMessageId() {
  await navigator.clipboard.writeText(props.msg.id);
  message.success('已复制消息ID');
}

// 打开消息图片预览
function previewImage() {
  if (!props.msg.image) {
    message.warning('该消息无图片');
    return;
  }
  imUiStore.openImagePreview(props.msg.image);
}

// 根据消息类型动态生成右键菜单项
function menus() {
  const base = [
    {
      key: 'copy-text',
      text: '复制内容',
      icon: <IconifyIcon icon="lucide:copy" />,
      handler: () => {
        void copyText();
      },
    },
    {
      key: 'copy-id',
      text: '复制消息ID',
      icon: <IconifyIcon icon="lucide:id-card" />,
      handler: () => {
        void copyMessageId();
      },
    },
  ];
  if (props.msg.image) {
    base.push({
      key: 'preview-image',
      text: '预览图片',
      icon: <IconifyIcon icon="lucide:preview" />,
      handler: () => {
        previewImage();
      },
    });
  }
  return base;
}

// 群成员角色标签映射
function getRoleLabel(role?: number) {
  if (role === 1) {
    return '群主';
  }
  if (role === 2) {
    return '管理员';
  }
  return '成员';
}
</script>

<template>
  <VbenContextMenu :menus="menus">
    <div
      class="flex max-w-[90%] gap-4 sm:max-w-[75%]"
      :class="[msg.sender === 'me' ? 'message-out ml-auto' : 'message-in']"
    >
      <div
        v-if="msg.sender === 'other'"
        class="mb-1 hidden self-start sm:block"
      >
        <ImUserAvatar
          :avatar="msg.avatar"
          :name="msg.senderName"
          wrapper-class="size-8 overflow-hidden rounded-full ring-1 ring-white/10"
          fallback-class="flex size-full items-center justify-center bg-white/10 text-[10px] font-semibold text-gray-200"
        />
      </div>

      <div
        class="flex flex-col gap-1"
        :class="[msg.sender === 'me' ? 'w-full items-end' : '']"
      >
        <div
          v-if="props.showSenderMeta"
          class="ml-2 flex items-center gap-1.5 text-[11px] text-gray-400"
          :class="[msg.sender === 'me' ? '!flex-row-reverse' : '']"
        >
          <span class="font-medium text-gray-300">
            {{ msg.senderName || 'Unknown User' }}
          </span>
          <span
            class="rounded-full border border-white/10 px-1.5 py-0.5 text-[10px] text-gray-400"
          >
            {{ getRoleLabel(msg.senderRole) }}
          </span>
        </div>
        <div
          v-if="msg.sender === 'other'"
          class="rounded-3xl rounded-tl-sm border border-white/10 bg-white/10 px-3 py-2 text-gray-100 shadow-sm backdrop-blur-md transition-colors hover:bg-white/15"
        >
          <div
            v-if="msg.image"
            class="group cursor-pointer"
            @click="imUiStore.openImagePreview(msg.image)"
          >
            <div class="relative overflow-hidden rounded-2xl">
              <img
                :src="msg.image"
                alt="Design Preview"
                class="h-40 w-64 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                class="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100"
              >
                <IconifyIcon
                  icon="lucide:maximize-2"
                  class="size-6 text-white drop-shadow-lg"
                />
              </div>
            </div>
            <p class="mt-2 px-2 pb-1 text-sm text-gray-100">
              {{ msg.text }}
            </p>
          </div>
          <p
            v-else
            class="whitespace-pre-wrap break-words text-sm leading-relaxed"
          >
            {{ msg.text }}
          </p>
        </div>

        <div
          v-else
          class="rounded-3xl rounded-tr-sm border border-white/10 bg-gradient-to-br from-rose-500 to-violet-600 px-3 py-2 text-white shadow-lg shadow-rose-500/20 transition-shadow hover:shadow-rose-500/30"
        >
          <p class="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {{ msg.text }}
          </p>
        </div>

        <div
          class="flex items-center gap-1.5 text-[10px] font-medium"
          :class="[
            msg.sender === 'me' ? 'mr-2 text-gray-400' : 'ml-2 text-gray-500',
          ]"
        >
          <span>{{ msg.time }}</span>
          <IconifyIcon
            v-if="msg.sender === 'me'"
            :icon="msg.delivered ? 'lucide:check-check' : 'lucide:check'"
            class="size-3.5"
            :class="[msg.delivered ? 'text-rose-400' : 'text-gray-400']"
          />
        </div>
      </div>

      <div v-if="msg.sender === 'me'" class="mb-1 hidden self-start sm:block">
        <ImUserAvatar
          :avatar="msg.avatar"
          :name="msg.senderName"
          wrapper-class="size-8 overflow-hidden rounded-full ring-1 ring-white/10"
          fallback-class="flex size-full items-center justify-center bg-rose-500/30 text-[10px] font-semibold text-white"
        />
      </div>
    </div>
  </VbenContextMenu>
</template>
