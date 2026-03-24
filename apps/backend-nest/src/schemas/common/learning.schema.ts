import { zPro as z } from '@/utils/zod/z-enhanced';

import {
  createPaginatedResponseSchema,
  createResponseSchema,
  createSchema,
  IdParamSchema,
} from '../base/base.schema';

export const LearningIdParamSchema = IdParamSchema;

export const KnowledgeNodeEntitySchema = createSchema(
  z.object({
    id: z.string().describe('知识节点ID'),
    userId: z.string().describe('所属用户ID'),
    parentId: z.string().nullable().optional().describe('父节点ID'),
    title: z.string().describe('节点标题'),
    level: z.number().int().describe('节点层级'),
    sortOrder: z.number().int().describe('排序值'),
    totalQuestions: z.number().int().describe('节点总题数'),
    practiceCount: z.number().int().describe('节点已练习题数'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
    children: z.array(z.any()).optional().describe('子节点列表'),
  }),
  'KnowledgeNodeEntity',
  '知识节点数据结构',
);

export const KnowledgeTreeResponseSchema = createResponseSchema(
  z.array(KnowledgeNodeEntitySchema),
  'KnowledgeTreeResponse',
  '知识树响应',
);

export const CreateKnowledgeNodeRequestSchema = createSchema(
  z.object({
    parentId: z.string().optional().nullable().describe('父节点ID'),
    title: z.string().min(1).max(100).describe('节点标题'),
    sortOrder: z.coerce.number().int().default(0).describe('排序值'),
  }),
  'CreateKnowledgeNodeRequest',
  '创建知识节点请求',
);

export const UpdateKnowledgeNodeRequestSchema = createSchema(
  z.object({
    parentId: z.string().optional().nullable().describe('父节点ID'),
    title: z.string().min(1).max(100).optional().describe('节点标题'),
    sortOrder: z.coerce.number().int().optional().describe('排序值'),
  }),
  'UpdateKnowledgeNodeRequest',
  '更新知识节点请求',
);

export const CreateKnowledgeNodeResponseSchema = createResponseSchema(
  KnowledgeNodeEntitySchema,
  'CreateKnowledgeNodeResponse',
  '创建知识节点响应',
);

export const UpdateKnowledgeNodeResponseSchema = createResponseSchema(
  KnowledgeNodeEntitySchema,
  'UpdateKnowledgeNodeResponse',
  '更新知识节点响应',
);

export const DeleteKnowledgeNodeResponseSchema = createResponseSchema(
  z.object({
    id: z.string().describe('已删除节点ID'),
  }),
  'DeleteKnowledgeNodeResponse',
  '删除知识节点响应',
);

export const BatchMoveKnowledgeNodesRequestSchema = createSchema(
  z.object({
    items: z
      .array(
        z.object({
          id: z.string().describe('节点ID'),
          parentId: z.string().nullable().optional().describe('父节点ID'),
          sortOrder: z.coerce.number().int().min(0).describe('排序值'),
        }),
      )
      .min(1)
      .describe('知识树节点移动列表'),
  }),
  'BatchMoveKnowledgeNodesRequest',
  '知识树批量移动请求',
);

export const BatchMoveKnowledgeNodesResponseSchema = createResponseSchema(
  z.object({
    movedCount: z.number().int().describe('已移动节点数量'),
  }),
  'BatchMoveKnowledgeNodesResponse',
  '知识树批量移动响应',
);

export const NoteEntitySchema = createSchema(
  z.object({
    id: z.string().describe('笔记ID'),
    userId: z.string().describe('所属用户ID'),
    nodeId: z.string().nullable().optional().describe('关联知识节点ID'),
    title: z.string().describe('笔记标题'),
    content: z.string().describe('笔记内容'),
    tag: z.string().nullable().optional().describe('笔记标签'),
    sourceType: z.string().describe('来源类型'),
    questionCount: z.number().int().describe('关联题目数'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'NoteEntity',
  '笔记数据结构',
);

export const NoteQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().int().min(1).default(1).describe('页码'),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(10)
      .describe('每页数量'),
    nodeId: z.string().optional().describe('知识节点ID'),
    tag: z.string().optional().describe('标签'),
    keyword: z.string().optional().describe('关键词'),
  }),
  'NoteQuery',
  '笔记查询参数',
);

export const CreateNoteRequestSchema = createSchema(
  z.object({
    nodeId: z.string().optional().nullable().describe('知识节点ID'),
    title: z.string().min(1).max(200).describe('笔记标题'),
    content: z.string().min(1).describe('笔记内容'),
    tag: z.string().max(50).optional().nullable().describe('标签'),
    sourceType: z
      .enum(['doc', 'image', 'text'])
      .default('text')
      .describe('来源类型'),
  }),
  'CreateNoteRequest',
  '创建笔记请求',
);

export const UpdateNoteRequestSchema = createSchema(
  z.object({
    nodeId: z.string().optional().nullable().describe('知识节点ID'),
    title: z.string().min(1).max(200).optional().describe('笔记标题'),
    content: z.string().min(1).optional().describe('笔记内容'),
    tag: z.string().max(50).optional().nullable().describe('标签'),
  }),
  'UpdateNoteRequest',
  '更新笔记请求',
);

export const ParseDocumentRequestSchema = createSchema(
  z.object({
    fileName: z.string().min(1).describe('上传文件名'),
    content: z.string().min(1).describe('文档原始文本'),
  }),
  'ParseDocumentRequest',
  '文档解析请求',
);

export const ParseImageRequestSchema = createSchema(
  z.object({
    fileName: z.string().min(1).describe('上传图片名'),
    ocrText: z.string().min(1).describe('OCR提取文本'),
  }),
  'ParseImageRequest',
  '图片解析请求',
);

export const ParseContentResponseSchema = createResponseSchema(
  z.object({
    content: z.string().describe('解析后文本内容'),
  }),
  'ParseContentResponse',
  '解析内容响应',
);

export const NoteResponseSchema = createResponseSchema(
  NoteEntitySchema,
  'NoteResponse',
  '笔记详情响应',
);

export const PaginatedNotesResponseSchema = createPaginatedResponseSchema(
  NoteEntitySchema,
  'PaginatedNotesResponse',
  '笔记分页响应',
);

export const CreateNoteResponseSchema = createResponseSchema(
  NoteEntitySchema,
  'CreateNoteResponse',
  '创建笔记响应',
);

export const UpdateNoteResponseSchema = createResponseSchema(
  NoteEntitySchema,
  'UpdateNoteResponse',
  '更新笔记响应',
);

export const DeleteNoteResponseSchema = createResponseSchema(
  z.object({
    id: z.string().describe('已删除笔记ID'),
  }),
  'DeleteNoteResponse',
  '删除笔记响应',
);

export const QuestionEntitySchema = createSchema(
  z.object({
    id: z.string().describe('题目ID'),
    userId: z.string().describe('所属用户ID'),
    nodeId: z.string().nullable().optional().describe('关联知识节点ID'),
    noteId: z.string().nullable().optional().describe('关联笔记ID'),
    title: z.string().describe('题干'),
    type: z.enum(['single', 'multiple', 'judge', 'blank']).describe('题型'),
    options: z.array(z.string()).optional().nullable().describe('选项列表'),
    answer: z.union([z.string(), z.array(z.string())]).describe('答案'),
    analysis: z.string().optional().nullable().describe('解析'),
    difficulty: z.enum(['easy', 'medium', 'hard']).describe('难度'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'QuestionEntity',
  '题目数据结构',
);

export const QuestionQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().int().min(1).default(1).describe('页码'),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(10)
      .describe('每页数量'),
    nodeId: z.string().optional().describe('知识节点ID'),
    noteId: z.string().optional().describe('笔记ID'),
    type: z
      .enum(['single', 'multiple', 'judge', 'blank'])
      .optional()
      .describe('题型'),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional().describe('难度'),
    keyword: z.string().optional().describe('关键词'),
  }),
  'QuestionQuery',
  '题目查询参数',
);

export const CreateQuestionRequestSchema = createSchema(
  z.object({
    nodeId: z.string().optional().nullable().describe('知识节点ID'),
    noteId: z.string().optional().nullable().describe('笔记ID'),
    title: z.string().min(1).describe('题干'),
    type: z.enum(['single', 'multiple', 'judge', 'blank']).describe('题型'),
    options: z.array(z.string()).optional().default([]).describe('选项列表'),
    answer: z.union([z.string(), z.array(z.string())]).describe('答案'),
    analysis: z.string().optional().nullable().describe('解析'),
    difficulty: z
      .enum(['easy', 'medium', 'hard'])
      .default('medium')
      .describe('难度'),
  }),
  'CreateQuestionRequest',
  '创建题目请求',
);

export const UpdateQuestionRequestSchema = createSchema(
  z.object({
    nodeId: z.string().optional().nullable().describe('知识节点ID'),
    noteId: z.string().optional().nullable().describe('笔记ID'),
    title: z.string().min(1).optional().describe('题干'),
    type: z
      .enum(['single', 'multiple', 'judge', 'blank'])
      .optional()
      .describe('题型'),
    options: z.array(z.string()).optional().describe('选项列表'),
    answer: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .describe('答案'),
    analysis: z.string().optional().nullable().describe('解析'),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional().describe('难度'),
  }),
  'UpdateQuestionRequest',
  '更新题目请求',
);

export const AiGenerateQuestionsRequestSchema = createSchema(
  z.object({
    nodeId: z.string().optional().describe('知识节点ID'),
    noteId: z.string().optional().describe('笔记ID'),
    content: z.string().min(1).optional().describe('用于生成的文本内容'),
    count: z.coerce
      .number()
      .int()
      .min(1)
      .max(20)
      .default(5)
      .describe('生成数量'),
  }),
  'AiGenerateQuestionsRequest',
  'AI生成题目请求',
);

export const AiGenerateQuestionsResponseSchema = createResponseSchema(
  z.array(QuestionEntitySchema),
  'AiGenerateQuestionsResponse',
  'AI生成题目响应',
);

export const QuestionResponseSchema = createResponseSchema(
  QuestionEntitySchema,
  'QuestionResponse',
  '题目详情响应',
);

export const PaginatedQuestionsResponseSchema = createPaginatedResponseSchema(
  QuestionEntitySchema,
  'PaginatedQuestionsResponse',
  '题目分页响应',
);

export const CreateQuestionResponseSchema = createResponseSchema(
  QuestionEntitySchema,
  'CreateQuestionResponse',
  '创建题目响应',
);

export const UpdateQuestionResponseSchema = createResponseSchema(
  QuestionEntitySchema,
  'UpdateQuestionResponse',
  '更新题目响应',
);

export const DeleteQuestionResponseSchema = createResponseSchema(
  z.object({
    id: z.string().describe('已删除题目ID'),
  }),
  'DeleteQuestionResponse',
  '删除题目响应',
);

export const QuizGenerateQuerySchema = createSchema(
  z.object({
    strategy: z
      .enum(['new', 'random', 'special', 'wrong'])
      .default('random')
      .describe('出题策略'),
    nodeId: z.string().optional().describe('知识节点ID'),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(10)
      .describe('题目数量'),
  }),
  'QuizGenerateQuery',
  '生成练习卷查询参数',
);

export const QuizQuestionSchema = createSchema(
  z.object({
    questionId: z.string().describe('题目ID'),
    title: z.string().describe('题干'),
    type: z.enum(['single', 'multiple', 'judge', 'blank']).describe('题型'),
    options: z.array(z.string()).optional().nullable().describe('选项'),
    difficulty: z.enum(['easy', 'medium', 'hard']).describe('难度'),
  }),
  'QuizQuestion',
  '练习卷题目',
);

export const QuizGenerateResponseSchema = createResponseSchema(
  z.object({
    strategy: z.string().describe('出题策略'),
    questions: z.array(QuizQuestionSchema).describe('题目列表'),
  }),
  'QuizGenerateResponse',
  '生成练习卷响应',
);

export const QuizSubmitRequestSchema = createSchema(
  z.object({
    questionId: z.string().describe('题目ID'),
    answer: z.union([z.string(), z.array(z.string())]).describe('用户答案'),
  }),
  'QuizSubmitRequest',
  '提交单题答案请求',
);

export const QuizSubmitResponseSchema = createResponseSchema(
  z.object({
    questionId: z.string().describe('题目ID'),
    isCorrect: z.boolean().describe('是否正确'),
    correctAnswer: z
      .union([z.string(), z.array(z.string())])
      .describe('正确答案'),
    analysis: z.string().nullable().optional().describe('题目解析'),
  }),
  'QuizSubmitResponse',
  '提交单题答案响应',
);

export const QuizFinishRequestSchema = createSchema(
  z.object({
    title: z.string().min(1).max(100).describe('练习名称'),
    durationSec: z.coerce.number().int().min(0).describe('练习耗时秒数'),
    answers: z
      .array(
        z.object({
          questionId: z.string().describe('题目ID'),
          answer: z
            .union([z.string(), z.array(z.string())])
            .describe('用户答案'),
        }),
      )
      .describe('答题列表'),
  }),
  'QuizFinishRequest',
  '交卷请求',
);

export const QuizFinishResponseSchema = createResponseSchema(
  z.object({
    recordId: z.string().describe('练习记录ID'),
    totalQuestions: z.number().int().describe('总题数'),
    correctCount: z.number().int().describe('正确题数'),
    accuracy: z.number().describe('正确率'),
    durationSec: z.number().int().describe('耗时秒数'),
  }),
  'QuizFinishResponse',
  '交卷响应',
);

export const QuizHistoryQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().int().min(1).default(1).describe('页码'),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(10)
      .describe('每页数量'),
  }),
  'QuizHistoryQuery',
  '练习历史查询参数',
);

export const QuizHistoryItemSchema = createSchema(
  z.object({
    id: z.string().describe('记录ID'),
    title: z.string().describe('练习标题'),
    totalQuestions: z.number().int().describe('总题数'),
    correctCount: z.number().int().describe('正确题数'),
    accuracy: z.number().describe('正确率'),
    durationSec: z.number().int().describe('耗时秒数'),
    createdAt: z.date().describe('创建时间'),
  }),
  'QuizHistoryItem',
  '练习历史条目',
);

export const PaginatedQuizHistoryResponseSchema = createPaginatedResponseSchema(
  QuizHistoryItemSchema,
  'PaginatedQuizHistoryResponse',
  '练习历史分页响应',
);

export const WrongBookQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().int().min(1).default(1).describe('页码'),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(10)
      .describe('每页数量'),
    nodeId: z.string().optional().describe('知识节点ID'),
  }),
  'WrongBookQuery',
  '错题本查询参数',
);

export const FavoriteToggleRequestSchema = createSchema(
  z.object({
    questionId: z.string().describe('题目ID'),
    favorite: z.boolean().describe('是否收藏'),
  }),
  'FavoriteToggleRequest',
  '收藏操作请求',
);

export const FavoriteToggleResponseSchema = createResponseSchema(
  z.object({
    questionId: z.string().describe('题目ID'),
    favorite: z.boolean().describe('收藏状态'),
  }),
  'FavoriteToggleResponse',
  '收藏操作响应',
);

export const UserQuestionStatItemSchema = createSchema(
  z.object({
    questionId: z.string().describe('题目ID'),
    nodeId: z.string().nullable().optional().describe('节点ID'),
    isFavorite: z.boolean().describe('是否收藏'),
    isWrong: z.boolean().describe('是否错题'),
    tryCount: z.number().int().describe('尝试次数'),
    correctCount: z.number().int().describe('答对次数'),
    consecutiveCorrect: z.number().int().describe('连续答对次数'),
    lastTryTime: z.date().nullable().optional().describe('最近作答时间'),
    nextReviewTime: z.date().nullable().optional().describe('下次复习时间'),
    question: QuestionEntitySchema.describe('题目详情'),
  }),
  'UserQuestionStatItem',
  '用户题目状态条目',
);

export const PaginatedWrongBookResponseSchema = createPaginatedResponseSchema(
  UserQuestionStatItemSchema,
  'PaginatedWrongBookResponse',
  '错题本分页响应',
);

export const PaginatedFavoritesResponseSchema = createPaginatedResponseSchema(
  UserQuestionStatItemSchema,
  'PaginatedFavoritesResponse',
  '收藏列表分页响应',
);

export const StatsOverviewResponseSchema = createResponseSchema(
  z.object({
    totalNotes: z.number().int().describe('累计笔记数'),
    totalQuestions: z.number().int().describe('累计题目数'),
    todayReviewCount: z.number().int().describe('今日复习数'),
    masteryRate: z.number().describe('掌握率'),
  }),
  'StatsOverviewResponse',
  '学习总览统计响应',
);

export const StatsRadarResponseSchema = createResponseSchema(
  z.array(
    z.object({
      nodeId: z.string().describe('节点ID'),
      nodeTitle: z.string().describe('节点名称'),
      masteryRate: z.number().describe('掌握率'),
    }),
  ),
  'StatsRadarResponse',
  '雷达图统计响应',
);

export const StatsTrendQuerySchema = createSchema(
  z.object({
    days: z.coerce
      .number()
      .int()
      .min(1)
      .max(30)
      .default(7)
      .describe('统计天数'),
  }),
  'StatsTrendQuery',
  '趋势统计查询参数',
);

export const StatsTrendResponseSchema = createResponseSchema(
  z.array(
    z.object({
      date: z.string().describe('日期'),
      total: z.number().int().describe('总做题数'),
      correct: z.number().int().describe('答对题数'),
    }),
  ),
  'StatsTrendResponse',
  '趋势统计响应',
);

export const StatsWeakPointsResponseSchema = createResponseSchema(
  z.array(
    z.object({
      nodeId: z.string().describe('节点ID'),
      nodeTitle: z.string().describe('节点名称'),
      wrongCount: z.number().int().describe('错题数量'),
    }),
  ),
  'StatsWeakPointsResponse',
  '薄弱点统计响应',
);

export const UserInfoResponseSchema = createResponseSchema(
  z.object({
    id: z.string().describe('用户ID'),
    username: z.string().describe('用户名'),
    email: z.string().describe('邮箱'),
    name: z.string().nullable().optional().describe('昵称'),
    avatar: z.string().nullable().optional().describe('头像'),
    status: z.number().int().describe('状态'),
    roles: z.array(z.string()).describe('角色列表'),
  }),
  'UserInfoResponse',
  '当前用户信息响应',
);

export const UpdateUserProfileRequestSchema = createSchema(
  z.object({
    name: z.string().min(1).max(50).optional().describe('昵称'),
    avatar: z.string().url().optional().nullable().describe('头像地址'),
  }),
  'UpdateUserProfileRequest',
  '更新用户资料请求',
);

export const UpdateUserProfileResponseSchema = createResponseSchema(
  z.object({
    id: z.string().describe('用户ID'),
    name: z.string().nullable().optional().describe('昵称'),
    avatar: z.string().nullable().optional().describe('头像'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'UpdateUserProfileResponse',
  '更新用户资料响应',
);

export const UserSettingsEntitySchema = createSchema(
  z.object({
    userId: z.string().describe('用户ID'),
    aiProvider: z.string().nullable().optional().describe('AI提供商'),
    aiKey: z.string().nullable().optional().describe('AI密钥'),
    soundEnabled: z.boolean().describe('是否开启音效'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'UserSettingsEntity',
  '用户设置数据结构',
);

export const UpdateUserSettingsRequestSchema = createSchema(
  z.object({
    aiProvider: z.string().max(50).optional().nullable().describe('AI提供商'),
    aiKey: z.string().max(255).optional().nullable().describe('AI密钥'),
    soundEnabled: z.boolean().optional().describe('是否开启音效'),
  }),
  'UpdateUserSettingsRequest',
  '更新用户设置请求',
);

export const UpdateUserSettingsResponseSchema = createResponseSchema(
  UserSettingsEntitySchema,
  'UpdateUserSettingsResponse',
  '更新用户设置响应',
);

export const UserCheckInResponseSchema = createResponseSchema(
  z.object({
    checked: z.boolean().describe('是否签到成功'),
    checkInDate: z.string().describe('签到日期'),
  }),
  'UserCheckInResponse',
  '用户签到响应',
);

export const UserSharePosterResponseSchema = createResponseSchema(
  z.object({
    title: z.string().describe('海报标题'),
    subtitle: z.string().describe('海报副标题'),
    imageUrl: z.string().describe('海报图片地址'),
  }),
  'UserSharePosterResponse',
  '分享海报响应',
);

export const WebHomeStatsResponseSchema = StatsOverviewResponseSchema;

export const WebCenterProfileResponseSchema = createResponseSchema(
  z.object({
    userInfo: UserInfoResponseSchema.shape.data.describe('用户基础信息'),
    radar: StatsRadarResponseSchema.shape.data.describe('能力雷达数据'),
  }),
  'WebCenterProfileResponse',
  'Web个人中心资料响应',
);

export const WebImportDataRequestSchema = createSchema(
  z.object({
    payload: z.string().min(1).describe('导入数据内容'),
  }),
  'WebImportDataRequest',
  '导入备份数据请求',
);

export const WebImportDataResponseSchema = createResponseSchema(
  z.object({
    imported: z.boolean().describe('是否导入成功'),
  }),
  'WebImportDataResponse',
  '导入备份数据响应',
);

export const WebExportDataResponseSchema = createResponseSchema(
  z.object({
    exportContent: z.string().describe('导出内容'),
  }),
  'WebExportDataResponse',
  '导出数据响应',
);

export const WebClearDataResponseSchema = createResponseSchema(
  z.object({
    cleared: z.boolean().describe('是否清空成功'),
  }),
  'WebClearDataResponse',
  '清空数据响应',
);

export const WebKnowledgeSearchQuerySchema = createSchema(
  z.object({
    keyword: z.string().min(1).describe('搜索关键词'),
  }),
  'WebKnowledgeSearchQuery',
  'Web知识点搜索参数',
);

export const WebKnowledgeSearchResponseSchema = createResponseSchema(
  z.array(KnowledgeNodeEntitySchema),
  'WebKnowledgeSearchResponse',
  'Web知识点搜索响应',
);

export const WebBatchQuestionImportRequestSchema = createSchema(
  z.object({
    nodeId: z.string().describe('知识节点ID'),
    questions: z
      .array(CreateQuestionRequestSchema)
      .min(1)
      .describe('批量导入题目列表'),
  }),
  'WebBatchQuestionImportRequest',
  'Web批量导入题目请求',
);

export const WebBatchQuestionImportResponseSchema = createResponseSchema(
  z.object({
    createdCount: z.number().int().describe('创建题目数量'),
  }),
  'WebBatchQuestionImportResponse',
  'Web批量导入题目响应',
);

export const WebNoteGenerateQuestionsRequestSchema = createSchema(
  z.object({
    noteId: z.string().describe('笔记ID'),
    count: z.coerce
      .number()
      .int()
      .min(1)
      .max(20)
      .default(5)
      .describe('生成数量'),
  }),
  'WebNoteGenerateQuestionsRequest',
  'Web笔记生成题目请求',
);

export const WebNoteGenerateQuestionsResponseSchema =
  AiGenerateQuestionsResponseSchema;

export const WebQuizPracticeRequestSchema = createSchema(
  z.object({
    nodeId: z.string().optional().describe('知识节点ID'),
    strategy: z
      .enum(['new', 'random', 'special', 'wrong'])
      .default('special')
      .describe('练习策略'),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(10)
      .describe('题目数量'),
  }),
  'WebQuizPracticeRequest',
  'Web专项练习请求',
);

export const WebQuizPracticeResponseSchema = QuizGenerateResponseSchema;

export const MobileHomeDashboardResponseSchema = createResponseSchema(
  z.object({
    pendingReview: z.number().int().describe('待复习数量'),
    masteryRate: z.number().describe('掌握率'),
    weeklyNewNotes: z.number().int().describe('本周新增笔记'),
  }),
  'MobileHomeDashboardResponse',
  '移动端首页概览响应',
);

export const MobileKnowledgeReviewResponseSchema = QuizGenerateResponseSchema;

export const MobileKnowledgeEditRequestSchema = createSchema(
  z.object({
    nodeId: z.string().optional().describe('节点ID'),
    title: z.string().min(1).max(100).describe('节点标题'),
    parentId: z.string().optional().nullable().describe('父节点ID'),
  }),
  'MobileKnowledgeEditRequest',
  '移动端知识点编辑请求',
);

export const MobileKnowledgeEditResponseSchema = createResponseSchema(
  KnowledgeNodeEntitySchema,
  'MobileKnowledgeEditResponse',
  '移动端知识点编辑响应',
);

export const MobileNoteFeedResponseSchema = PaginatedNotesResponseSchema;

export const MobileQuickAddNoteRequestSchema = createSchema(
  z.object({
    title: z.string().min(1).max(200).describe('笔记标题'),
    content: z.string().min(1).describe('笔记内容'),
    nodeId: z.string().optional().nullable().describe('节点ID'),
    tag: z.string().max(50).optional().nullable().describe('标签'),
  }),
  'MobileQuickAddNoteRequest',
  '移动端快速创建笔记请求',
);

export const MobileQuickAddNoteResponseSchema = CreateNoteResponseSchema;

export const MobileDailyQuizResponseSchema = QuizGenerateResponseSchema;

export const MobileCenterProfileResponseSchema = createResponseSchema(
  z.object({
    userInfo: UserInfoResponseSchema.shape.data.describe('用户信息'),
    summary: StatsOverviewResponseSchema.shape.data.describe('概览数据'),
  }),
  'MobileCenterProfileResponse',
  '移动端个人中心响应',
);

export const MobileCenterHistoryResponseSchema =
  PaginatedQuizHistoryResponseSchema;
export const MobileCenterFavoritesResponseSchema =
  PaginatedFavoritesResponseSchema;
export const MobileCenterWrongBookResponseSchema =
  PaginatedWrongBookResponseSchema;
export const MobileCenterStatisticsResponseSchema = createResponseSchema(
  z.object({
    trend: StatsTrendResponseSchema.shape.data.describe('趋势数据'),
    radar: StatsRadarResponseSchema.shape.data.describe('雷达数据'),
  }),
  'MobileCenterStatisticsResponse',
  '移动端统计响应',
);

export const MobileCameraUploadRequestSchema = createSchema(
  z.object({
    fileName: z.string().min(1).describe('文件名'),
    ocrText: z.string().min(1).describe('OCR文本'),
  }),
  'MobileCameraUploadRequest',
  '移动端拍照上传请求',
);

export const MobileCameraUploadResponseSchema = createResponseSchema(
  z.object({
    content: z.string().describe('识别结果文本'),
  }),
  'MobileCameraUploadResponse',
  '移动端拍照上传响应',
);
