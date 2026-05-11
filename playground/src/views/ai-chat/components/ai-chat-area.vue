<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { message } from 'ant-design-vue';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js';
import { marked } from 'marked';

import { useChat } from '../hooks/use-chat';
import ConfigModal from '../modules/config-modal.vue';

import 'highlight.js/styles/github.css';

const markedRenderer = new marked.Renderer();
markedRenderer.code = ({ lang, text }) => {
  const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
  const html = hljs.highlight(text, { language }).value;
  const encoded = encodeURIComponent(text);
  return `<div class="code-block-wrap"><button type="button" class="code-copy-btn" data-code="${encoded}">复制</button><pre><code class="hljs language-${language}">${html}</code></pre></div>`;
};

marked.use({
  breaks: true,
  gfm: true,
  renderer: markedRenderer,
});

const STREAM_MARKDOWN_RENDER_INTERVAL = 100;
const markdownCache = new Map<
  string,
  { html: string; raw: string; updatedAt: number }
>();

function renderMarkdown(content: string) {
  if (!content) return '';
  const rawHtml = marked.parse(content) as string;
  return DOMPurify.sanitize(rawHtml);
}

function getRenderedAssistantHtml(item: {
  content: string;
  displayContent?: string;
  id: string;
  isStreaming?: boolean;
}) {
  const raw = item.displayContent ?? item.content;
  const cached = markdownCache.get(item.id);
  if (cached && cached.raw === raw) {
    return cached.html;
  }
  // 流式阶段降低全量 Markdown 重算频率，避免长文本时主线程卡顿
  if (
    item.isStreaming &&
    cached &&
    Date.now() - cached.updatedAt < STREAM_MARKDOWN_RENDER_INTERVAL
  ) {
    return cached.html;
  }
  const html = renderMarkdown(raw);
  markdownCache.set(item.id, { html, raw, updatedAt: Date.now() });
  return html;
}

const {
  activeTitle,
  activeMessages,
  inputValue,
  isLoading,
  canSend,
  errorText,
  sendMessage,
  stopGenerating,
  sidebarCollapsed,
  toggleSidebar,
  config,
  handleConfigSave,
  saveConfigRemote,
  regenerateAssistantMessage,
} = useChat();

const messageContainerRef = ref<HTMLElement>();
const isUserScrolling = ref(false);
const lastScrollTop = ref(0);
const AUTO_SCROLL_THRESHOLD = 32;

function isNearBottom(element: HTMLElement) {
  return (
    element.scrollHeight - element.scrollTop - element.clientHeight <=
    AUTO_SCROLL_THRESHOLD
  );
}

function handleScroll() {
  const element = messageContainerRef.value;
  if (!element) return;
  const scrollingUp = element.scrollTop < lastScrollTop.value;
  if (scrollingUp) {
    // 用户只要主动向上滚动，就暂停自动贴底，避免“被拽回底部”
    isUserScrolling.value = true;
  } else if (isNearBottom(element)) {
    // 用户滚回底部后恢复自动贴底
    isUserScrolling.value = false;
  }
  lastScrollTop.value = element.scrollTop;
}

const [ConfigModalView, configModalApi] = useVbenModal({
  connectedComponent: ConfigModal,
  destroyOnClose: true,
});

function openConfigModal() {
  configModalApi
    .setData({
      apiKey: config.apiKey,
      endpoint: config.endpoint,
      model: config.model,
      temperature: config.temperature,
    })
    .open();
}

function handleSave(payload: any) {
  handleConfigSave(payload);
}

function handleSaveRemote(payload: any) {
  void saveConfigRemote(payload);
}

function handleEnter(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    void doSend();
  }
}

async function doSend() {
  isUserScrolling.value = false; // 发送消息时重置滚动状态
  await sendMessage(() => {
    scrollToBottom();
  });
}

async function copyText(text: string, successText: string) {
  if (!text.trim()) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.append(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    message.success(successText);
  } catch {
    message.error('复制失败，请手动复制');
  }
}

async function handleCopyAssistant(content: string) {
  await copyText(content, '回复内容已复制');
}

async function handleRegenerateAssistant(assistantMessageId: string) {
  isUserScrolling.value = false;
  await regenerateAssistantMessage(assistantMessageId, () => {
    scrollToBottom();
  });
}

function handleAssistantToolbarAction(key: string) {
  if (key === 'like' || key === 'dislike') {
    message.success('反馈已记录');
    return;
  }
  message.info('该功能即将上线');
}

function handleAssistantContentClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null;
  const copyButton = target?.closest(
    '.code-copy-btn',
  ) as HTMLButtonElement | null;
  if (!copyButton) {
    return;
  }
  const encodedCode = copyButton.dataset.code ?? '';
  const code = decodeURIComponent(encodedCode);
  void copyText(code, '代码已复制');
}

async function scrollToBottom() {
  await nextTick();
  const element = messageContainerRef.value;
  if (!element) {
    return;
  }
  if (isUserScrolling.value && !isNearBottom(element)) return;
  element.scrollTop = element.scrollHeight;
  lastScrollTop.value = element.scrollTop;
}

watch(() => activeMessages.value.length, scrollToBottom);
</script>

<template>
  <section class="flex h-full min-w-0 flex-1 flex-col bg-white">
    <ConfigModalView @save="handleSave" @save-remote="handleSaveRemote" />

    <header class="flex h-14 items-center justify-between px-3 md:px-4">
      <div class="flex min-w-0 items-center gap-2">
        <button
          v-if="sidebarCollapsed"
          class="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-black/5"
          @click="toggleSidebar"
        >
          <IconifyIcon icon="lucide:panel-left" class="h-5 w-5" />
        </button>
        <button
          class="flex min-w-0 items-center gap-2 rounded-lg px-3 py-1.5 text-lg font-semibold text-slate-800 transition hover:bg-black/5"
        >
          <span class="max-w-[46vw] truncate md:max-w-[24rem]">
            {{ activeTitle === '新聊天' ? 'ChatGPT' : activeTitle }}
          </span>
          <IconifyIcon
            icon="lucide:chevron-down"
            class="h-4 w-4 text-slate-400"
          />
        </button>
      </div>

      <div class="flex items-center gap-1.5 md:gap-2">
        <button
          class="hidden items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 md:flex"
        >
          <IconifyIcon icon="lucide:share" class="h-4 w-4" />
          <span>分享</span>
        </button>
        <button
          class="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-black/5"
          @click="openConfigModal"
        >
          <IconifyIcon icon="lucide:more-horizontal" class="h-5 w-5" />
        </button>
      </div>
    </header>

    <div
      ref="messageContainerRef"
      class="flex-1 overflow-y-auto px-1 py-4 md:px-12 md:py-6 lg:px-24"
      @scroll="handleScroll"
    >
      <div class="mx-auto max-w-4xl space-y-6">
        <article
          v-for="item in activeMessages"
          :key="item.id"
          class="flex"
          :class="item.role === 'user' ? 'justify-end' : 'justify-start'"
        >
          <div
            v-if="item.role === 'assistant'"
            class="mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
          >
            <IconifyIcon icon="lucide:bot" class="h-5 w-5" />
          </div>

          <div
            class="max-w-[92%] text-sm leading-6 md:max-w-[85%] md:text-base md:leading-7"
            :class="
              item.role === 'user'
                ? 'whitespace-pre-wrap rounded-2xl bg-[#f4f4f4] px-4 py-3 text-slate-900'
                : 'markdown-body py-1 text-slate-800'
            "
          >
            <template v-if="item.role === 'user'">
              {{ item.content }}
            </template>
            <template v-else>
              <div
                :class="{ 'streaming-markdown': item.isStreaming }"
                @click="handleAssistantContentClick"
                v-html="getRenderedAssistantHtml(item)"
              ></div>
              <div class="mt-2 flex items-center gap-1 text-slate-400">
                <button
                  class="flex h-8 w-8 items-center justify-center rounded-md transition hover:bg-black/5 hover:text-slate-600"
                  @click="handleCopyAssistant(item.content)"
                >
                  <IconifyIcon icon="lucide:copy" class="h-4.5 w-4.5" />
                </button>
                <button
                  class="flex h-8 w-8 items-center justify-center rounded-md transition hover:bg-black/5 hover:text-slate-600"
                  @click="handleAssistantToolbarAction('like')"
                >
                  <IconifyIcon icon="lucide:thumbs-up" class="h-4.5 w-4.5" />
                </button>
                <button
                  class="flex h-8 w-8 items-center justify-center rounded-md transition hover:bg-black/5 hover:text-slate-600"
                  @click="handleAssistantToolbarAction('dislike')"
                >
                  <IconifyIcon icon="lucide:thumbs-down" class="h-4.5 w-4.5" />
                </button>
                <button
                  class="flex h-8 w-8 items-center justify-center rounded-md transition hover:bg-black/5 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  :disabled="isLoading || item.isStreaming"
                  @click="handleRegenerateAssistant(item.id)"
                >
                  <IconifyIcon icon="lucide:refresh-cw" class="h-4.5 w-4.5" />
                </button>
                <button
                  class="flex h-8 w-8 items-center justify-center rounded-md transition hover:bg-black/5 hover:text-slate-600"
                  @click="handleAssistantToolbarAction('more')"
                >
                  <IconifyIcon icon="lucide:ellipsis" class="h-4.5 w-4.5" />
                </button>
              </div>
            </template>
          </div>
        </article>
      </div>
    </div>

    <footer
      class="mx-auto w-full max-w-3xl px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2 md:px-4 md:pb-6"
    >
      <p v-if="errorText" class="mb-2 text-center text-sm text-rose-500">
        {{ errorText }}
      </p>
      <div
        class="relative flex items-end gap-2 rounded-[24px] border border-slate-200 bg-[#f4f4f4] px-3 py-3 shadow-sm transition-colors focus-within:border-slate-300 focus-within:bg-white"
      >
        <button
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-black/5"
        >
          <IconifyIcon icon="lucide:plus" class="h-5 w-5" />
        </button>

        <textarea
          v-model="inputValue"
          class="max-h-[200px] min-h-[24px] w-full resize-none bg-transparent px-2 py-1 text-sm outline-none placeholder:text-slate-400 md:text-base"
          placeholder="有问题，尽管问"
          rows="1"
          @keydown="handleEnter"
        ></textarea>

        <div class="flex shrink-0 items-center gap-1">
          <button
            v-if="!canSend && !isLoading"
            class="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-black/5"
          >
            <IconifyIcon icon="lucide:mic" class="h-5 w-5" />
          </button>

          <button
            v-if="isLoading"
            class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-white transition hover:bg-slate-700"
            @click="stopGenerating"
          >
            <IconifyIcon icon="lucide:square" class="h-3 w-3 fill-current" />
          </button>

          <button
            v-else-if="canSend"
            class="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white transition hover:bg-slate-800"
            @click="doSend"
          >
            <IconifyIcon icon="lucide:arrow-up" class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div class="mt-3 text-center text-xs text-slate-400">
        ChatGPT 也可以犯错，请核查重要信息。
      </div>
    </footer>
  </section>
</template>

<style scoped>
@keyframes chat-cursor-blink {
  0%,
  50% {
    opacity: 1;
  }

  50.01%,
  100% {
    opacity: 0;
  }
}

textarea {
  scrollbar-width: none;
}

textarea::-webkit-scrollbar {
  display: none;
}

/* 优化 markdown 样式，匹配 ChatGPT 风格 */
:deep(.markdown-body) {
  font-family: inherit;
  line-height: 1.7;
  color: #334155;
}

:deep(.markdown-body p) {
  margin-bottom: 1em;
}

:deep(.markdown-body p:last-child) {
  margin-bottom: 0;
}

:deep(.markdown-body pre) {
  padding: 1rem;
  margin: 1em 0;
  overflow-x: auto;
  font-size: 0.875rem;
  color: #0f172a;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
}

:deep(.markdown-body .code-block-wrap) {
  position: relative;
}

:deep(.markdown-body .code-copy-btn) {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 1;
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
  color: #475569;
  background: rgb(255 255 255 / 95%);
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
}

:deep(.markdown-body .code-copy-btn:hover) {
  color: #0f172a;
  background: #f8fafc;
}

:deep(.markdown-body .code-block-wrap pre) {
  padding-top: 2.1rem;
}

:deep(.markdown-body code) {
  padding: 0.2em 0.4em;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono',
    'Courier New', monospace;
  font-size: 0.875em;
  color: #0f172a;
  background-color: #f1f5f9;
  border-radius: 0.25rem;
}

:deep(.markdown-body pre code) {
  padding: 0;
  color: inherit;
  background-color: transparent;
}

:deep(.markdown-body ul) {
  padding-left: 1.5em;
  margin-bottom: 1em;
  list-style-type: disc;
}

:deep(.markdown-body ol) {
  padding-left: 1.5em;
  margin-bottom: 1em;
  list-style-type: decimal;
}

:deep(.markdown-body a) {
  color: #3b82f6;
  text-decoration: underline;
}

:deep(.markdown-body strong) {
  font-weight: 600;
  color: #0f172a;
}

:deep(.markdown-body blockquote) {
  padding-left: 1em;
  margin-bottom: 1em;
  font-style: italic;
  color: #64748b;
  border-left: 4px solid #cbd5e1;
}

:deep(.streaming-markdown)::after {
  display: inline-block;
  width: 1px;
  height: 1em;
  margin-left: 2px;
  vertical-align: middle;
  content: '';
  background-color: #0f172a;
  animation: chat-cursor-blink 1s steps(1) infinite;
}
</style>
