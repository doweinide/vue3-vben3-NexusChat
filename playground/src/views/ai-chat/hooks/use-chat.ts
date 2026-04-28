import { computed, reactive, ref, watch } from 'vue';

import { message } from 'ant-design-vue';

export type ChatRole = 'assistant' | 'user';

export interface ChatMessage {
  content: string;
  id: string;
  role: ChatRole;
}

export interface Conversation {
  category?: 'project' | 'recent';
  id: string;
  messages: ChatMessage[];
  title: string;
}

export interface AiConfig {
  apiKey: string;
  endpoint: string;
  model: string;
  temperature: number;
}

const CONFIG_STORAGE_KEY = 'playground:ai-chat:config';

const defaultConfig: AiConfig = {
  apiKey: '',
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  temperature: 0.7,
};

export function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createAssistantMessage(content: string): ChatMessage {
  return {
    content,
    id: createId(),
    role: 'assistant',
  };
}

export function createDefaultConversation(title = '新聊天'): Conversation {
  return {
    id: createId(),
    title,
    category: 'recent',
    messages: [
      createAssistantMessage(
        '你好，我是 AI 助手。先点右上角设置填写密钥，然后开始对话。',
      ),
    ],
  };
}

function loadConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) {
      return { ...defaultConfig };
    }
    const parsed = JSON.parse(raw);
    return {
      apiKey: parsed?.apiKey ?? defaultConfig.apiKey,
      endpoint: parsed?.endpoint ?? defaultConfig.endpoint,
      model: parsed?.model ?? defaultConfig.model,
      temperature:
        typeof parsed?.temperature === 'number'
          ? parsed.temperature
          : defaultConfig.temperature,
    };
  } catch {
    return { ...defaultConfig };
  }
}

// Global state for chat so components can share it easily
const config = reactive<AiConfig>(loadConfig());
const conversations = ref<Conversation[]>([
  createDefaultConversation(),
  { id: createId(), title: '聊天系统设计', category: 'project', messages: [] },
  { id: createId(), title: 'docker/prisma', category: 'project', messages: [] },
  {
    id: createId(),
    title: '自定义题库复习项目',
    category: 'project',
    messages: [],
  },
  {
    id: createId(),
    title: '从零学习sql学习',
    category: 'project',
    messages: [],
  },
  { id: createId(), title: 'ui设计', category: 'project', messages: [] },
  {
    id: createId(),
    title: '主力离场判断方法',
    category: 'recent',
    messages: [],
  },
  {
    id: createId(),
    title: 'A股指数与就业关系',
    category: 'recent',
    messages: [],
  },
  { id: createId(), title: '筹码分布解析', category: 'recent', messages: [] },
  {
    id: createId(),
    title: 'Tailwind text-shadow issue',
    category: 'recent',
    messages: [],
  },
]);
const activeConversationId = ref(conversations.value[0]?.id ?? null);
const inputValue = ref('');
const errorText = ref('');
const isLoading = ref(false);
const sidebarCollapsed = ref(false);
const abortControllerRef = ref<AbortController>();

const activeConversation = computed(() =>
  conversations.value.find((item) => item.id === activeConversationId.value),
);
const activeMessages = computed(() => activeConversation.value?.messages ?? []);
const canSend = computed(
  () => !isLoading.value && inputValue.value.trim().length > 0,
);
const activeTitle = computed(() => activeConversation.value?.title ?? '新聊天');

const projectConversations = computed(() =>
  conversations.value.filter((c) => c.category === 'project'),
);
const recentConversations = computed(() =>
  conversations.value.filter((c) => c.category === 'recent'),
);

const isSearchOpen = ref(false);

watch(
  () => ({ ...config }),
  (value) => {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(value));
  },
  { deep: true },
);

function handleConfigSave(payload: AiConfig) {
  config.apiKey = payload.apiKey;
  config.endpoint = payload.endpoint;
  config.model = payload.model;
  config.temperature = payload.temperature;
  message.success('AI 配置已保存');
}

function selectConversation(id: string) {
  activeConversationId.value = id;
  errorText.value = '';
}

function createConversation() {
  const item = createDefaultConversation('新聊天');
  conversations.value = [item, ...conversations.value];
  activeConversationId.value = item.id;
  errorText.value = '';
}

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value;
}

export function useChat() {
  return {
    config,
    conversations,
    projectConversations,
    recentConversations,
    activeConversationId,
    activeConversation,
    activeMessages,
    activeTitle,
    inputValue,
    errorText,
    isLoading,
    sidebarCollapsed,
    isSearchOpen,
    canSend,
    abortControllerRef,
    handleConfigSave,
    selectConversation,
    createConversation,
    toggleSidebar,
    openSearch: () => {
      isSearchOpen.value = true;
    },
    closeSearch: () => {
      isSearchOpen.value = false;
    },
    sendMessage: async (onScroll?: () => void) => {
      const content = inputValue.value.trim();
      if (!content || isLoading.value || !activeConversation.value) return;
      if (!config.apiKey.trim()) {
        errorText.value = '请先配置 API Key。';
        return;
      }
      if (!config.endpoint.trim()) {
        errorText.value = '请先配置 Endpoint。';
        return;
      }

      errorText.value = '';
      isLoading.value = true;
      inputValue.value = '';

      const currentConversation = activeConversation.value;
      const userMessage: ChatMessage = {
        content,
        id: createId(),
        role: 'user',
      };
      const assistantMessage: ChatMessage = {
        content: '思考中...',
        id: createId(),
        role: 'assistant',
      };

      currentConversation.messages.push(userMessage, assistantMessage);
      if (currentConversation.title === '新聊天') {
        currentConversation.title = content.slice(0, 18) || '新聊天';
      }

      onScroll?.();
      abortControllerRef.value = new AbortController();

      try {
        const response = await fetch(config.endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.apiKey.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: config.model,
            messages: currentConversation.messages
              .filter((item) => item.id !== assistantMessage.id)
              .map((item) => ({ role: item.role, content: item.content })),
            temperature: config.temperature,
            stream: false,
          }),
          signal: abortControllerRef.value.signal,
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(
            payload?.error?.message ??
              payload?.message ??
              `请求失败（HTTP ${response.status}）`,
          );
        }

        const assistantContent = payload?.choices?.[0]?.message?.content;
        if (!assistantContent) {
          throw new Error(
            '接口返回为空，请检查模型和 Endpoint 是否兼容 OpenAI chat.completions 协议。',
          );
        }

        assistantMessage.content = String(assistantContent).trim();
      } catch (error: any) {
        if (error?.name === 'AbortError') {
          assistantMessage.content = '已停止生成。';
          return;
        }
        assistantMessage.content = '请求失败，请检查配置后重试。';
        errorText.value = error?.message ?? '请求失败';
      } finally {
        isLoading.value = false;
        abortControllerRef.value = undefined;
        onScroll?.();
      }
    },
    stopGenerating: () => {
      abortControllerRef.value?.abort();
    },
  };
}
