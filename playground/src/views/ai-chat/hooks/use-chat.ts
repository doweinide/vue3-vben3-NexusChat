import { computed, reactive, ref, watch } from 'vue';

import { useUserStore } from '@vben/stores';

import { message } from 'ant-design-vue';
import OpenAI from 'openai';

import {
  delete_ai_charts_conversations_id,
  get_ai_charts_config,
  get_ai_charts_projects,
  patch_ai_charts_conversations_id_favorite,
  patch_ai_charts_conversations_id_pin,
  post_ai_charts_projects,
  post_ai_charts_projects_project_id_conversations_id,
  put_ai_charts_config,
} from '#/api/auto-api/AI 对话管理';
import {
  get_chats,
  get_chats_id,
  patch_chats_id,
  post_chats,
  post_chats_id_messages,
} from '#/api/auto-api/聊天管理';

export type ChatRole = 'assistant' | 'user';

export interface ChatMessage {
  content: string;
  displayContent?: string;
  id: string;
  isStreaming?: boolean;
  role: ChatRole;
}

export interface Conversation {
  category?: 'project' | 'recent';
  id: string;
  isFavorite?: boolean;
  isPinned?: boolean;
  messages: ChatMessage[];
  projectIds?: string[];
  title: string;
}

export interface AiProject {
  conversationCount?: number;
  conversationIds?: string[];
  createdAt: string;
  id: string;
  name: string;
  updatedAt: string;
  userId: string;
}

export interface AiConfig {
  apiKey: string;
  endpoint: string;
  model: string;
  temperature: number;
}

type ChatApiMessage = {
  content?: any;
  createdAt?: string;
  id: string;
  senderId: string;
  sentAt?: string;
};

const CONFIG_STORAGE_KEY = 'playground:ai-chat:config';
const PROJECT_MAPPING_STORAGE_KEY = 'playground:ai-chat:project-mapping';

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
    displayContent: content,
    id: createId(),
    isStreaming: false,
    role: 'assistant',
  };
}

export function createDefaultConversation(title = '新聊天'): Conversation {
  return {
    id: createId(),
    isFavorite: false,
    isPinned: false,
    projectIds: [],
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

function loadProjectMapping() {
  try {
    const raw = localStorage.getItem(PROJECT_MAPPING_STORAGE_KEY);
    if (!raw) {
      return {} as Record<string, string[]>;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return {} as Record<string, string[]>;
    }
    return parsed as Record<string, string[]>;
  } catch {
    return {} as Record<string, string[]>;
  }
}

function buildCompletionsUrl(endpoint: string) {
  const normalized = endpoint.trim().replace(/\/+$/, '');
  return normalized.replace(/\/chat\/completions$/i, '');
}

function buildCompletionsEndpoint(endpoint: string) {
  const normalized = endpoint.trim().replace(/\/+$/, '');
  if (/\/chat\/completions$/i.test(normalized)) {
    return normalized;
  }
  return `${normalized}/chat/completions`;
}

function extractDeltaText(chunk: any) {
  const deltaContent = chunk?.choices?.[0]?.delta?.content;
  let deltaText = '';
  if (typeof deltaContent === 'string') {
    deltaText = deltaContent;
  } else if (Array.isArray(deltaContent)) {
    deltaText = deltaContent.map((part: any) => part?.text ?? '').join('');
  }
  const reasoningText =
    typeof chunk?.choices?.[0]?.delta?.reasoning_content === 'string'
      ? String(chunk?.choices?.[0]?.delta?.reasoning_content)
      : '';
  return deltaText || reasoningText;
}

function parseSseEventData(rawEvent: string) {
  const lines = rawEvent.split(/\r?\n/).map((line) => line.trim());
  const dataLines = lines
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trimStart());
  if (dataLines.length > 0) {
    return dataLines.join('\n').trim();
  }
  // 兼容部分服务端直接输出 JSON 行（无 data: 前缀）的“类 SSE”格式
  const rawJsonLines = lines.filter(
    (line) => line && !line.startsWith(':') && !line.startsWith('event:'),
  );
  return rawJsonLines.join('\n').trim();
}

async function waitForNextFrame() {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

async function streamChatCompletionBySse(options: {
  apiKey: string;
  body: Record<string, any>;
  endpoint: string;
  onDelta: (delta: string) => void;
  signal: AbortSignal;
}) {
  const response = await fetch(buildCompletionsEndpoint(options.endpoint), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(options.body),
    signal: options.signal,
  });
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || `请求失败: ${response.status}`);
  }
  if (!response.body) {
    throw new Error('当前环境不支持流式读取响应体');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pendingLine = '';
  let eventLines: string[] = [];
  let deltaCount = 0;
  const flushEvent = async () => {
    if (eventLines.length === 0) {
      return;
    }
    const rawData = parseSseEventData(eventLines.join('\n'));
    eventLines = [];
    if (!rawData) {
      return;
    }
    if (rawData === '[DONE]') {
      throw new Error('__STREAM_DONE__');
    }
    try {
      const parsed = JSON.parse(rawData);
      const delta = extractDeltaText(parsed);
      if (delta) {
        deltaCount += 1;
        // eslint-disable-next-line no-console
        console.debug('[ai-chat][sse] delta#', deltaCount, delta);
        options.onDelta(delta);
        // 同一个网络 chunk 可能包含多个 SSE 事件，这里主动让出一帧避免“最后一次性渲染”
        await waitForNextFrame();
      }
    } catch {
      // 非 JSON 片段忽略，避免中断后续流式处理
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    // eslint-disable-next-line no-console
    console.debug('[ai-chat][sse] raw-chunk-bytes:', value.byteLength);
    const chunkText = decoder.decode(value, { stream: true });
    const merged = `${pendingLine}${chunkText}`;
    const lines = merged.split(/\r\n|\n|\r/);
    pendingLine = lines.pop() ?? '';

    try {
      for (const line of lines) {
        if (!line.trim()) {
          await flushEvent();
          continue;
        }
        eventLines.push(line);
      }
    } catch (error: any) {
      if (error?.message === '__STREAM_DONE__') {
        return;
      }
      throw error;
    }
  }

  // 处理最后一段可能没有空行结尾的事件
  if (pendingLine.trim()) {
    eventLines.push(pendingLine);
    pendingLine = '';
  }
  try {
    await flushEvent();
  } catch (error: any) {
    if (error?.message === '__STREAM_DONE__') {
      return;
    }
    throw error;
  }
}

function normalizeMessageContent(content: unknown) {
  if (typeof content === 'string') {
    return content;
  }
  if (content && typeof content === 'object') {
    return (content as any).text ?? JSON.stringify(content);
  }
  return '';
}

function normalizeMessageRole(
  row: ChatApiMessage,
  currentUserId?: string,
): ChatRole {
  const roleInContent = row.content?.role;
  if (roleInContent === 'assistant' || roleInContent === 'user') {
    return roleInContent;
  }
  return row.senderId === currentUserId ? 'user' : 'assistant';
}

function buildProjectMapping(projectList: AiProject[]) {
  const next: Record<string, string[]> = {};
  for (const project of projectList) {
    for (const conversationId of project.conversationIds ?? []) {
      next[conversationId] = [
        ...new Set([project.id, ...(next[conversationId] ?? [])]),
      ];
    }
  }
  return next;
}

function applyProjectMappingToConversations(
  list: Conversation[],
  mapping: Record<string, string[]>,
) {
  return list.map((item) => {
    const projectIds = mapping[item.id] ?? [];
    return {
      ...item,
      projectIds,
      category: projectIds.length > 0 ? 'project' : 'recent',
    } satisfies Conversation;
  });
}

// Global state for chat so components can share it easily
const config = reactive<AiConfig>(loadConfig());
const userStore = useUserStore();
const projectMapping = ref<Record<string, string[]>>(loadProjectMapping());
const conversations = ref<Conversation[]>([]);
const activeConversationId = ref(conversations.value[0]?.id ?? null);
const inputValue = ref('');
const errorText = ref('');
const isLoading = ref(false);
const sidebarCollapsed = ref(false);
const abortControllerRef = ref<AbortController>();
const projects = ref<AiProject[]>([]);
const hasInitializedData = ref(false);

const activeConversation = computed(() =>
  conversations.value.find((item) => item.id === activeConversationId.value),
);
const activeMessages = computed(() => activeConversation.value?.messages ?? []);
const canSend = computed(
  () =>
    !isLoading.value &&
    inputValue.value.trim().length > 0 &&
    !!activeConversation.value,
);
const activeTitle = computed(() => activeConversation.value?.title ?? '新聊天');

const projectConversations = computed(() =>
  conversations.value
    .filter((c) => c.category === 'project')
    .toSorted((a, b) => Number(b.isPinned) - Number(a.isPinned)),
);
const recentConversations = computed(() =>
  conversations.value
    .filter((c) => c.category === 'recent')
    .toSorted((a, b) => Number(b.isPinned) - Number(a.isPinned)),
);

const isSearchOpen = ref(false);

watch(
  () => ({ ...config }),
  (value) => {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(value));
  },
  { deep: true },
);

watch(
  projectMapping,
  (value) => {
    localStorage.setItem(PROJECT_MAPPING_STORAGE_KEY, JSON.stringify(value));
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

async function loadRemoteConfig() {
  try {
    const remote = await get_ai_charts_config();
    config.apiKey = remote.apiKey ?? config.apiKey;
    config.endpoint = remote.endpoint ?? config.endpoint;
    config.model = remote.model ?? config.model;
    config.temperature =
      typeof remote.temperature === 'number'
        ? remote.temperature
        : config.temperature;
  } catch {
    // 远端配置拉取失败时使用本地配置兜底
  }
}

async function saveConfigRemote(payload: AiConfig) {
  try {
    const saved = await put_ai_charts_config({
      body: {
        apiKey: payload.apiKey,
        endpoint: payload.endpoint,
        model: payload.model,
        temperature: payload.temperature,
      },
    });
    handleConfigSave(saved);
    message.success('AI 配置已远端保存');
  } catch (error: any) {
    message.error(error?.message ?? '远端保存配置失败');
  }
}

function selectConversation(id: string) {
  activeConversationId.value = id;
  errorText.value = '';
  void loadConversationDetail(id);
}

async function createConversation(): Promise<Conversation | null> {
  try {
    const created = await post_chats({
      body: {
        canChat: true,
        isStranger: false,
        name: '新聊天',
        scene: 2,
        type: 2,
      } as any,
    });
    const item: Conversation = {
      id: created.id,
      isFavorite: false,
      isPinned: false,
      messages: [],
      category: 'recent',
      projectIds: [],
      title: created.name || '新聊天',
    };
    conversations.value = [item, ...conversations.value];
    activeConversationId.value = item.id;
    errorText.value = '';
    return item;
  } catch (error: any) {
    message.error(error?.message ?? '创建会话失败');
    return null;
  }
}

async function renameConversation(
  id: string,
  title: string,
  options?: { silent?: boolean },
) {
  const normalized = title.trim();
  if (!normalized) {
    return;
  }
  const target = conversations.value.find((item) => item.id === id);
  if (!target) {
    return;
  }
  const previousTitle = target.title;
  target.title = normalized;
  try {
    await patch_chats_id({
      id,
      body: { name: normalized },
    });
    if (!options?.silent) {
      message.success('重命名成功');
    }
  } catch (error: any) {
    target.title = previousTitle;
    if (!options?.silent) {
      message.error(error?.message ?? '重命名失败');
    }
  }
}

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value;
}

async function loadProjects() {
  try {
    const result = await get_ai_charts_projects();
    projects.value = (result ?? []).map((item) => ({
      ...item,
      conversationIds: item.conversationIds ?? [],
    }));
    const mappingFromServer = buildProjectMapping(projects.value);
    projectMapping.value = mappingFromServer;
    conversations.value = applyProjectMappingToConversations(
      conversations.value,
      mappingFromServer,
    );
  } catch (error: any) {
    message.error(error?.message ?? '加载项目失败');
  }
}

async function createProject(name: string) {
  const payload = { name: name.trim() };
  if (!payload.name) {
    return;
  }
  try {
    const created = await post_ai_charts_projects({
      body: payload,
    });
    projects.value = [{ ...created, conversationIds: [] }, ...projects.value];
  } catch (error: any) {
    message.error(error?.message ?? '创建项目失败');
  }
}

async function pinConversation(id: string, isPinned: boolean) {
  const item = conversations.value.find((c) => c.id === id);
  if (!item) {
    return;
  }
  item.isPinned = isPinned;
  try {
    await patch_ai_charts_conversations_id_pin({
      id,
      body: { isPinned },
    });
  } catch (error: any) {
    item.isPinned = !isPinned;
    message.error(error?.message ?? '更新置顶失败');
  }
}

async function favoriteConversation(id: string, isFavorite: boolean) {
  const item = conversations.value.find((c) => c.id === id);
  if (!item) {
    return;
  }
  item.isFavorite = isFavorite;
  try {
    await patch_ai_charts_conversations_id_favorite({
      id,
      body: { isFavorite },
    });
  } catch (error: any) {
    item.isFavorite = !isFavorite;
    message.error(error?.message ?? '更新收藏失败');
  }
}

async function deleteConversation(id: string) {
  const previous = conversations.value;
  conversations.value = conversations.value.filter((c) => c.id !== id);
  if (activeConversationId.value === id) {
    activeConversationId.value = conversations.value[0]?.id ?? null;
  }
  try {
    await delete_ai_charts_conversations_id({ id });
    const { [id]: _removed, ...rest } = projectMapping.value;
    projectMapping.value = rest;
  } catch (error: any) {
    conversations.value = previous;
    message.error(error?.message ?? '删除会话失败');
  }
}

async function addConversationToProject(
  conversationId: string,
  projectId: string,
) {
  const target = conversations.value.find((c) => c.id === conversationId);
  if (target) {
    target.projectIds = [...new Set([projectId, ...(target.projectIds ?? [])])];
    target.category = 'project';
  }
  try {
    await post_ai_charts_projects_project_id_conversations_id({
      id: conversationId,
      projectId,
    });
    projectMapping.value[conversationId] = [...(target?.projectIds ?? [])];
  } catch (error: any) {
    if (target) {
      target.projectIds = (target.projectIds ?? []).filter(
        (id) => id !== projectId,
      );
      target.category = target.projectIds.length > 0 ? 'project' : 'recent';
    }
    message.error(error?.message ?? '添加到项目失败');
  }
}

async function loadConversations() {
  try {
    const result = await get_chats({
      params: {
        limit: 100,
        page: 1,
        scene: 2,
      } as any,
    });
    const nextConversations = (result.items ?? []).map((item) => ({
      id: item.id,
      title: item.name || item.preview || '新聊天',
      category: ((projectMapping.value[item.id]?.length ?? 0) > 0
        ? 'project'
        : 'recent') as 'project' | 'recent',
      isFavorite: false,
      isPinned: false,
      projectIds: projectMapping.value[item.id] ?? [],
      messages: [],
    }));
    conversations.value = applyProjectMappingToConversations(
      nextConversations,
      projectMapping.value,
    );
    if (conversations.value.length > 0) {
      const firstId = conversations.value[0]?.id;
      if (firstId) {
        activeConversationId.value = firstId;
        await loadConversationDetail(firstId);
      }
      return;
    }
    await createConversation();
  } catch (error: any) {
    message.error(error?.message ?? '加载会话列表失败');
  }
}

async function initData() {
  await loadRemoteConfig();
  await loadProjects();
  await loadConversations();
}

async function ensureActiveConversation() {
  if (activeConversation.value) {
    return activeConversation.value;
  }
  const first = conversations.value[0];
  if (first?.id) {
    activeConversationId.value = first.id;
    await loadConversationDetail(first.id);
    return conversations.value.find((item) => item.id === first.id) ?? null;
  }
  return createConversation();
}

async function loadConversationDetail(id: string) {
  const target = conversations.value.find((item) => item.id === id);
  if (!target) {
    return;
  }
  if (target.messages.length > 0) {
    return;
  }
  try {
    const result = await get_chats_id({ id });
    const currentUserId = userStore.userInfo?.userId;
    const sortedRows = [...(result.messages ?? [])].toSorted((a, b) => {
      const aTime = Date.parse(a.sentAt || a.createdAt || '') || 0;
      const bTime = Date.parse(b.sentAt || b.createdAt || '') || 0;
      return aTime - bTime;
    });
    const mappedMessages = sortedRows.map(
      (row: ChatApiMessage): ChatMessage => {
        const text = normalizeMessageContent(row.content);
        return {
          content: text,
          displayContent: text,
          id: row.id,
          role: normalizeMessageRole(row, currentUserId),
          isStreaming: false,
        };
      },
    );
    target.messages = mappedMessages;
    target.title = result.conversation?.name || target.title;
  } catch (error: any) {
    message.error(error?.message ?? '加载会话详情失败');
  }
}

async function persistConversationMessage(
  conversationId: string,
  content: string,
  role: ChatRole,
  clientMsgId?: string,
) {
  if (!content.trim()) {
    return;
  }
  try {
    await post_chats_id_messages({
      id: conversationId,
      body: {
        clientMsgId,
        content: {
          role,
          text: content,
        },
        type: 1,
      },
    });
  } catch {
    // 消息持久化失败不阻断当前会话体验
  }
}

async function summarizeConversationTitle(
  conversationId: string,
  question: string,
  answer: string,
) {
  const rawQuestion = question.trim();
  if (!rawQuestion) {
    return;
  }
  const fallback = rawQuestion.slice(0, 18) || '新聊天';
  try {
    const openai = new OpenAI({
      baseURL: buildCompletionsUrl(config.endpoint),
      apiKey: config.apiKey.trim(),
      dangerouslyAllowBrowser: true,
    });
    const result = await openai.chat.completions.create({
      model: config.model,
      temperature: 0.2,
      max_tokens: 24,
      messages: [
        {
          role: 'system',
          content:
            '你是标题生成器。请基于对话生成一个不超过12个字的中文标题，不要标点，不要引号，不要换行。',
        },
        {
          role: 'user',
          content: `问题：${rawQuestion}\n回答：${answer.slice(0, 180)}`,
        },
      ],
    });
    const title = String(result.choices?.[0]?.message?.content ?? '')
      .replaceAll('\n', ' ')
      .replaceAll(/[“”"'`]/g, '')
      .trim();
    await renameConversation(conversationId, title || fallback, {
      silent: true,
    });
  } catch {
    await renameConversation(conversationId, fallback, { silent: true });
  }
}

export function useChat() {
  if (!hasInitializedData.value) {
    hasInitializedData.value = true;
    void initData();
  }

  const regenerateAssistantMessage = async (
    assistantMessageId: string,
    onScroll?: () => void,
  ) => {
    if (isLoading.value) {
      return;
    }
    const currentConversation = activeConversation.value;
    if (!currentConversation) {
      errorText.value = '当前无可用会话，请先新建会话后重试。';
      return;
    }
    if (!config.apiKey.trim()) {
      errorText.value = '请先配置 API Key。';
      return;
    }
    if (!config.endpoint.trim()) {
      errorText.value = '请先配置 Endpoint。';
      return;
    }
    const assistantIndex = currentConversation.messages.findIndex(
      (item) => item.id === assistantMessageId,
    );
    if (assistantIndex < 0) {
      return;
    }
    const assistantMessage = currentConversation.messages[assistantIndex];
    if (!assistantMessage || assistantMessage.role !== 'assistant') {
      return;
    }
    const requestMessages = currentConversation.messages
      .slice(0, assistantIndex)
      .map((item) => ({ role: item.role, content: item.content }));
    if (requestMessages.length === 0) {
      message.warning('当前消息暂不支持重试');
      return;
    }
    // 若当前助手消息后方存在消息，重试时需要截断后续上下文，避免上下文污染
    if (assistantIndex < currentConversation.messages.length - 1) {
      currentConversation.messages = currentConversation.messages.slice(
        0,
        assistantIndex + 1,
      );
    }
    const getAssistantMessageReactive = () =>
      currentConversation.messages.find((item) => item.id === assistantMessageId);

    const initialAssistantMessage = getAssistantMessageReactive();
    if (!initialAssistantMessage) {
      return;
    }

    errorText.value = '';
    isLoading.value = true;
    initialAssistantMessage.content = '';
    initialAssistantMessage.displayContent = '';
    initialAssistantMessage.isStreaming = true;
    onScroll?.();
    abortControllerRef.value = new AbortController();

    try {
      const requestParams: any = {
        model: config.model,
        messages: requestMessages,
        temperature: config.temperature,
        stream: true,
      };
      if (config.model.toLowerCase().includes('deepseek')) {
        requestParams.thinking = { type: 'enabled' };
        requestParams.reasoning_effort = 'high';
      }
      let assistantContent = '';
      let scrollRaf = 0;
      const scheduleScroll = () => {
        if (scrollRaf) {
          return;
        }
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = 0;
          onScroll?.();
        });
      };

      await streamChatCompletionBySse({
        apiKey: config.apiKey.trim(),
        endpoint: config.endpoint,
        body: requestParams,
        signal: abortControllerRef.value.signal,
        onDelta: (delta: string) => {
          assistantContent = `${assistantContent}${delta}`;
          const assistantMessageCurrent = getAssistantMessageReactive();
          if (!assistantMessageCurrent) {
            return;
          }
          assistantMessageCurrent.content = assistantContent;
          assistantMessageCurrent.displayContent = assistantContent;
          scheduleScroll();
        },
      });

      if (scrollRaf) {
        cancelAnimationFrame(scrollRaf);
      }
      const completedAssistantMessage = getAssistantMessageReactive();
      if (!completedAssistantMessage) {
        throw new Error('助手消息状态同步失败，请重试。');
      }
      completedAssistantMessage.displayContent = completedAssistantMessage.content;
      completedAssistantMessage.isStreaming = false;
      if (!completedAssistantMessage.content) {
        throw new Error(
          '接口返回为空，请检查模型和 Endpoint 是否兼容 OpenAI chat.completions 协议。',
        );
      }
      void persistConversationMessage(
        currentConversation.id,
        completedAssistantMessage.content,
        'assistant',
        completedAssistantMessage.id,
      );
    } catch (error: any) {
      const assistantMessageCurrent = getAssistantMessageReactive();
      if (error?.name === 'AbortError') {
        if (assistantMessageCurrent) {
          assistantMessageCurrent.isStreaming = false;
          assistantMessageCurrent.content = '已停止生成。';
          assistantMessageCurrent.displayContent = assistantMessageCurrent.content;
        }
        return;
      }
      if (assistantMessageCurrent) {
        assistantMessageCurrent.isStreaming = false;
        assistantMessageCurrent.content = '请求失败，请检查配置后重试。';
        assistantMessageCurrent.displayContent = assistantMessageCurrent.content;
      }
      errorText.value = error?.message ?? '请求失败';
    } finally {
      isLoading.value = false;
      abortControllerRef.value = undefined;
      onScroll?.();
    }
  };

  return {
    config,
    conversations,
    projectConversations,
    recentConversations,
    projects,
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
    saveConfigRemote,
    selectConversation,
    createConversation,
    renameConversation,
    createProject,
    toggleSidebar,
    pinConversation,
    favoriteConversation,
    deleteConversation,
    addConversationToProject,
    regenerateAssistantMessage,
    openSearch: () => {
      isSearchOpen.value = true;
    },
    closeSearch: () => {
      isSearchOpen.value = false;
    },
    sendMessage: async (onScroll?: () => void) => {
      const content = inputValue.value.trim();
      if (!content || isLoading.value) return;
      const resolvedConversation = await ensureActiveConversation();
      if (!resolvedConversation) {
        errorText.value = '当前无可用会话，请先新建会话后重试。';
        return;
      }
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

      const currentConversation = resolvedConversation;
      const userMessage: ChatMessage = {
        content,
        id: createId(),
        role: 'user',
      };
      const assistantMessage: ChatMessage = {
        content: '',
        displayContent: '',
        id: createId(),
        isStreaming: true,
        role: 'assistant',
      };
      const assistantMessageId = assistantMessage.id;

      currentConversation.messages.push(userMessage, assistantMessage);
      // 用户提问先本地展示并立即异步持久化，不阻塞 AI 流式返回与前端渲染
      void persistConversationMessage(
        currentConversation.id,
        content,
        'user',
        userMessage.id,
      );
      const getAssistantMessageReactive = () =>
        currentConversation.messages.find(
          (item) => item.id === assistantMessageId,
        );
      onScroll?.();
      abortControllerRef.value = new AbortController();

      try {
        const requestParams: any = {
          model: config.model,
          messages: currentConversation.messages
            .filter((item) => item.id !== assistantMessageId)
            .map((item) => ({ role: item.role, content: item.content })),
          temperature: config.temperature,
          stream: true,
        };

        // 如果是 deepseek 模型，按要求加上特定参数
        if (config.model.toLowerCase().includes('deepseek')) {
          requestParams.thinking = { type: 'enabled' };
          requestParams.reasoning_effort = 'high';
        }

        const initialAssistantMessage = getAssistantMessageReactive();
        if (!initialAssistantMessage) {
          throw new Error('助手消息初始化失败，请重试。');
        }
        initialAssistantMessage.content = '';
        initialAssistantMessage.displayContent = '';
        let assistantContent = '';
        let scrollRaf = 0;
        const scheduleScroll = () => {
          if (scrollRaf) {
            return;
          }
          scrollRaf = requestAnimationFrame(() => {
            scrollRaf = 0;
            onScroll?.();
          });
        };
        await streamChatCompletionBySse({
          apiKey: config.apiKey.trim(),
          endpoint: config.endpoint,
          body: requestParams,
          signal: abortControllerRef.value.signal,
          onDelta: (delta: string) => {
            assistantContent = `${assistantContent}${delta}`;
            const assistantMessageCurrent = getAssistantMessageReactive();
            if (!assistantMessageCurrent) {
              return;
            }
            assistantMessageCurrent.content = assistantContent;
            assistantMessageCurrent.displayContent = assistantContent;
            scheduleScroll();
          },
        });

        if (scrollRaf) {
          cancelAnimationFrame(scrollRaf);
          scrollRaf = 0;
        }
        const completedAssistantMessage = getAssistantMessageReactive();
        if (!completedAssistantMessage) {
          throw new Error('助手消息状态同步失败，请重试。');
        }
        completedAssistantMessage.displayContent =
          completedAssistantMessage.content;
        completedAssistantMessage.isStreaming = false;

        if (!completedAssistantMessage.content) {
          throw new Error(
            '接口返回为空，请检查模型和 Endpoint 是否兼容 OpenAI chat.completions 协议。',
          );
        }
        // AI 完整结束后再持久化 assistant 消息
        void persistConversationMessage(
          currentConversation.id,
          completedAssistantMessage.content,
          'assistant',
          completedAssistantMessage.id,
        );
        if (
          currentConversation.title === '新聊天' ||
          !currentConversation.title.trim()
        ) {
          void summarizeConversationTitle(
            currentConversation.id,
            content,
            completedAssistantMessage.content,
          );
        }
      } catch (error: any) {
        const assistantMessageCurrent = getAssistantMessageReactive();
        if (error?.name === 'AbortError') {
          if (assistantMessageCurrent) {
            assistantMessageCurrent.isStreaming = false;
            assistantMessageCurrent.content = '已停止生成。';
            assistantMessageCurrent.displayContent =
              assistantMessageCurrent.content;
          }
          return;
        }
        if (assistantMessageCurrent) {
          assistantMessageCurrent.isStreaming = false;
          assistantMessageCurrent.content = '请求失败，请检查配置后重试。';
          assistantMessageCurrent.displayContent =
            assistantMessageCurrent.content;
        }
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
