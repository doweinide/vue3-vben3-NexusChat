import { ApiDelete, ApiGet, ApiPost, ApiPut } from '@/decorators/api.decorator';
import { ZodBody, ZodParam, ZodQuery } from '@/decorators/zod-param.decorator';
import {
  AiGenerateQuestionsRequestSchema,
  AiGenerateQuestionsResponseSchema,
  BatchMoveKnowledgeNodesRequestSchema,
  BatchMoveKnowledgeNodesResponseSchema,
  CreateKnowledgeNodeRequestSchema,
  CreateKnowledgeNodeResponseSchema,
  CreateNoteRequestSchema,
  CreateNoteResponseSchema,
  CreateQuestionRequestSchema,
  CreateQuestionResponseSchema,
  DeleteKnowledgeNodeResponseSchema,
  DeleteNoteResponseSchema,
  DeleteQuestionResponseSchema,
  FavoriteToggleRequestSchema,
  FavoriteToggleResponseSchema,
  KnowledgeTreeResponseSchema,
  LearningIdParamSchema,
  NoteQuerySchema,
  NoteResponseSchema,
  PaginatedFavoritesResponseSchema,
  PaginatedNotesResponseSchema,
  PaginatedQuestionsResponseSchema,
  PaginatedQuizHistoryResponseSchema,
  PaginatedWrongBookResponseSchema,
  ParseContentResponseSchema,
  ParseDocumentRequestSchema,
  ParseImageRequestSchema,
  QuestionQuerySchema,
  QuestionResponseSchema,
  QuizFinishRequestSchema,
  QuizFinishResponseSchema,
  QuizGenerateQuerySchema,
  QuizGenerateResponseSchema,
  QuizHistoryQuerySchema,
  QuizSubmitRequestSchema,
  QuizSubmitResponseSchema,
  StatsOverviewResponseSchema,
  StatsRadarResponseSchema,
  StatsTrendQuerySchema,
  StatsTrendResponseSchema,
  StatsWeakPointsResponseSchema,
  UpdateKnowledgeNodeRequestSchema,
  UpdateKnowledgeNodeResponseSchema,
  UpdateNoteRequestSchema,
  UpdateNoteResponseSchema,
  UpdateQuestionRequestSchema,
  UpdateQuestionResponseSchema,
  UpdateUserProfileRequestSchema,
  UpdateUserProfileResponseSchema,
  UpdateUserSettingsRequestSchema,
  UpdateUserSettingsResponseSchema,
  UserCheckInResponseSchema,
  UserInfoResponseSchema,
  UserSharePosterResponseSchema,
  WrongBookQuerySchema,
} from '@/schemas';
import { Controller, Request, UseGuards } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

import { LearningService } from './learning.service';

@Controller()
export class LearningCommonController {
  constructor(private readonly learningService: LearningService) {}

  @ApiPost({
    path: 'user/check-in',
    summary: '每日打卡',
    description: '记录用户每日学习签到',
    tags: ['学习用户'],
    responseSchema: UserCheckInResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  checkIn(@Request() req): Promise<typeof UserCheckInResponseSchema.Type> {
    return this.learningService.checkIn(req.user.id);
  }

  @ApiPost({
    path: 'knowledge/node',
    summary: '创建知识节点',
    description: '创建知识树节点',
    tags: ['知识树'],
    bodySchema: CreateKnowledgeNodeRequestSchema,
    responseSchema: CreateKnowledgeNodeResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  createKnowledgeNode(
    @Request() req,
    @ZodBody() body: typeof CreateKnowledgeNodeRequestSchema.Type,
  ): Promise<typeof CreateKnowledgeNodeResponseSchema.Type> {
    return this.learningService.createKnowledgeNode(req.user.id, body);
  }

  @ApiPost({
    path: 'knowledge/node/batch-move',
    summary: '批量移动知识节点',
    description: '批量更新知识树节点的父级与排序',
    tags: ['知识树'],
    bodySchema: BatchMoveKnowledgeNodesRequestSchema,
    responseSchema: BatchMoveKnowledgeNodesResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  batchMoveKnowledgeNode(
    @Request() req,
    @ZodBody() body: typeof BatchMoveKnowledgeNodesRequestSchema.Type,
  ): Promise<typeof BatchMoveKnowledgeNodesResponseSchema.Type> {
    return this.learningService.batchMoveKnowledgeNodes(req.user.id, body);
  }

  @ApiPost({
    path: 'notes',
    summary: '创建笔记',
    description: '创建一条笔记',
    tags: ['笔记管理'],
    bodySchema: CreateNoteRequestSchema,
    responseSchema: CreateNoteResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  createNote(
    @Request() req,
    @ZodBody() body: typeof CreateNoteRequestSchema.Type,
  ): Promise<typeof CreateNoteResponseSchema.Type> {
    return this.learningService.createNote(req.user.id, body);
  }

  @ApiPost({
    path: 'questions',
    summary: '创建题目',
    description: '手动创建题目',
    tags: ['题库管理'],
    bodySchema: CreateQuestionRequestSchema,
    responseSchema: CreateQuestionResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  createQuestion(
    @Request() req,
    @ZodBody() body: typeof CreateQuestionRequestSchema.Type,
  ): Promise<typeof CreateQuestionResponseSchema.Type> {
    return this.learningService.createQuestion(req.user.id, body);
  }

  @ApiDelete({
    path: 'knowledge/node/:id',
    summary: '删除知识节点',
    description: '删除知识树节点',
    tags: ['知识树'],
    paramSchema: LearningIdParamSchema,
    responseSchema: DeleteKnowledgeNodeResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  deleteKnowledgeNode(
    @Request() req,
    @ZodParam('id') id: string,
  ): Promise<typeof DeleteKnowledgeNodeResponseSchema.Type> {
    return this.learningService.deleteKnowledgeNode(req.user.id, id);
  }

  @ApiDelete({
    path: 'notes/:id',
    summary: '删除笔记',
    description: '根据ID删除笔记',
    tags: ['笔记管理'],
    paramSchema: LearningIdParamSchema,
    responseSchema: DeleteNoteResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  deleteNote(
    @Request() req,
    @ZodParam('id') id: string,
  ): Promise<typeof DeleteNoteResponseSchema.Type> {
    return this.learningService.deleteNote(req.user.id, id);
  }

  @ApiDelete({
    path: 'questions/:id',
    summary: '删除题目',
    description: '根据ID删除题目',
    tags: ['题库管理'],
    paramSchema: LearningIdParamSchema,
    responseSchema: DeleteQuestionResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  deleteQuestion(
    @Request() req,
    @ZodParam('id') id: string,
  ): Promise<typeof DeleteQuestionResponseSchema.Type> {
    return this.learningService.deleteQuestion(req.user.id, id);
  }

  @ApiPost({
    path: 'quiz/finish',
    summary: '交卷',
    description: '提交整卷并生成报告',
    tags: ['刷题复习'],
    bodySchema: QuizFinishRequestSchema,
    responseSchema: QuizFinishResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  finishQuiz(
    @Request() req,
    @ZodBody() body: typeof QuizFinishRequestSchema.Type,
  ): Promise<typeof QuizFinishResponseSchema.Type> {
    return this.learningService.finishQuiz(req.user.id, body);
  }

  @ApiPost({
    path: 'ai/generate-questions',
    summary: 'AI生成题目',
    description: '根据笔记内容或节点调用AI生成题目',
    tags: ['AI题库'],
    bodySchema: AiGenerateQuestionsRequestSchema,
    responseSchema: AiGenerateQuestionsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  generateQuestions(
    @Request() req,
    @ZodBody() body: typeof AiGenerateQuestionsRequestSchema.Type,
  ): Promise<typeof AiGenerateQuestionsResponseSchema.Type> {
    return this.learningService.generateAiQuestions(req.user.id, body);
  }

  @ApiGet({
    path: 'quiz/generate',
    summary: '生成练习题卷',
    description: '根据策略生成题卷',
    tags: ['刷题复习'],
    querySchema: QuizGenerateQuerySchema,
    responseSchema: QuizGenerateResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  generateQuiz(
    @Request() req,
    @ZodQuery() query: typeof QuizGenerateQuerySchema.Type,
  ): Promise<typeof QuizGenerateResponseSchema.Type> {
    return this.learningService.generateQuiz(req.user.id, query);
  }

  @ApiGet({
    path: 'quiz/favorites',
    summary: '获取收藏列表',
    description: '分页获取收藏题目列表',
    tags: ['刷题复习'],
    querySchema: QuizHistoryQuerySchema,
    responseSchema: PaginatedFavoritesResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getFavorites(
    @Request() req,
    @ZodQuery() query: typeof QuizHistoryQuerySchema.Type,
  ): Promise<typeof PaginatedFavoritesResponseSchema.Type> {
    return this.learningService.getFavorites(req.user.id, query);
  }

  @ApiGet({
    path: 'knowledge/tree',
    summary: '获取知识树',
    description: '获取当前用户知识树结构',
    tags: ['知识树'],
    responseSchema: KnowledgeTreeResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getKnowledgeTree(
    @Request() req,
  ): Promise<typeof KnowledgeTreeResponseSchema.Type> {
    return this.learningService.getKnowledgeTree(req.user.id);
  }

  @ApiGet({
    path: 'notes/:id',
    summary: '获取笔记详情',
    description: '根据ID获取笔记详情',
    tags: ['笔记管理'],
    paramSchema: LearningIdParamSchema,
    responseSchema: NoteResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getNote(
    @Request() req,
    @ZodParam('id') id: string,
  ): Promise<typeof NoteResponseSchema.Type> {
    return this.learningService.getNoteDetail(req.user.id, id);
  }

  @ApiGet({
    path: 'stats/overview',
    summary: '统计总览',
    description: '获取学习总览统计数据',
    tags: ['学习统计'],
    responseSchema: StatsOverviewResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getOverview(
    @Request() req,
  ): Promise<typeof StatsOverviewResponseSchema.Type> {
    return this.learningService.getStatsOverview(req.user.id);
  }

  @ApiGet({
    path: 'questions/:id',
    summary: '获取题目详情',
    description: '根据ID获取题目详情',
    tags: ['题库管理'],
    paramSchema: LearningIdParamSchema,
    responseSchema: QuestionResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getQuestion(
    @Request() req,
    @ZodParam('id') id: string,
  ): Promise<typeof QuestionResponseSchema.Type> {
    return this.learningService.getQuestionDetail(req.user.id, id);
  }

  @ApiGet({
    path: 'quiz/history',
    summary: '获取练习历史',
    description: '分页获取历史练习记录',
    tags: ['刷题复习'],
    querySchema: QuizHistoryQuerySchema,
    responseSchema: PaginatedQuizHistoryResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getQuizHistory(
    @Request() req,
    @ZodQuery() query: typeof QuizHistoryQuerySchema.Type,
  ): Promise<typeof PaginatedQuizHistoryResponseSchema.Type> {
    return this.learningService.getQuizHistory(req.user.id, query);
  }

  @ApiGet({
    path: 'stats/radar',
    summary: '雷达图统计',
    description: '获取知识点掌握度雷达图数据',
    tags: ['学习统计'],
    responseSchema: StatsRadarResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getRadar(@Request() req): Promise<typeof StatsRadarResponseSchema.Type> {
    return this.learningService.getStatsRadar(req.user.id);
  }

  @ApiGet({
    path: 'user/share-poster',
    summary: '获取分享海报',
    description: '生成用户学习成就海报信息',
    tags: ['学习用户'],
    responseSchema: UserSharePosterResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getSharePoster(
    @Request() req,
  ): Promise<typeof UserSharePosterResponseSchema.Type> {
    return this.learningService.getSharePoster(req.user.id);
  }

  @ApiGet({
    path: 'stats/trend',
    summary: '趋势统计',
    description: '获取近期学习趋势数据',
    tags: ['学习统计'],
    querySchema: StatsTrendQuerySchema,
    responseSchema: StatsTrendResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getTrend(
    @Request() req,
    @ZodQuery() query: typeof StatsTrendQuerySchema.Type,
  ): Promise<typeof StatsTrendResponseSchema.Type> {
    return this.learningService.getStatsTrend(req.user.id, query.days);
  }

  @ApiGet({
    path: 'user/info',
    summary: '获取当前用户信息',
    description: '获取当前登录用户及权限信息',
    tags: ['学习用户'],
    responseSchema: UserInfoResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getUserInfo(@Request() req): Promise<typeof UserInfoResponseSchema.Type> {
    return this.learningService.getUserInfo(req.user.id);
  }

  @ApiGet({
    path: 'stats/weak-points',
    summary: '薄弱点统计',
    description: '获取薄弱知识点排行',
    tags: ['学习统计'],
    responseSchema: StatsWeakPointsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getWeakPoints(
    @Request() req,
  ): Promise<typeof StatsWeakPointsResponseSchema.Type> {
    return this.learningService.getWeakPoints(req.user.id);
  }

  @ApiGet({
    path: 'quiz/wrong-book',
    summary: '获取错题本',
    description: '分页获取错题本列表',
    tags: ['刷题复习'],
    querySchema: WrongBookQuerySchema,
    responseSchema: PaginatedWrongBookResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getWrongBook(
    @Request() req,
    @ZodQuery() query: typeof WrongBookQuerySchema.Type,
  ): Promise<typeof PaginatedWrongBookResponseSchema.Type> {
    return this.learningService.getWrongBook(req.user.id, query);
  }

  @ApiGet({
    path: 'notes',
    summary: '获取笔记列表',
    description: '按节点、标签、关键词分页查询笔记',
    tags: ['笔记管理'],
    querySchema: NoteQuerySchema,
    responseSchema: PaginatedNotesResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  listNotes(
    @Request() req,
    @ZodQuery() query: typeof NoteQuerySchema.Type,
  ): Promise<typeof PaginatedNotesResponseSchema.Type> {
    return this.learningService.listNotes(req.user.id, query);
  }

  @ApiGet({
    path: 'questions',
    summary: '获取题目列表',
    description: '按条件分页查询题目',
    tags: ['题库管理'],
    querySchema: QuestionQuerySchema,
    responseSchema: PaginatedQuestionsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  listQuestions(
    @Request() req,
    @ZodQuery() query: typeof QuestionQuerySchema.Type,
  ): Promise<typeof PaginatedQuestionsResponseSchema.Type> {
    return this.learningService.listQuestions(req.user.id, query);
  }

  @ApiPost({
    path: 'notes/parse-doc',
    summary: '文档解析',
    description: '上传文档解析为笔记文本',
    tags: ['笔记管理'],
    bodySchema: ParseDocumentRequestSchema,
    responseSchema: ParseContentResponseSchema,
    bodyContentType: 'multipart/form-data',
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  parseDoc(
    @ZodBody() body: typeof ParseDocumentRequestSchema.Type,
  ): Promise<typeof ParseContentResponseSchema.Type> {
    return this.learningService.parseDoc(body.content);
  }

  @ApiPost({
    path: 'notes/parse-image',
    summary: '图片OCR解析',
    description: '上传图片解析为笔记文本',
    tags: ['笔记管理'],
    bodySchema: ParseImageRequestSchema,
    responseSchema: ParseContentResponseSchema,
    bodyContentType: 'multipart/form-data',
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  parseImage(
    @ZodBody() body: typeof ParseImageRequestSchema.Type,
  ): Promise<typeof ParseContentResponseSchema.Type> {
    return this.learningService.parseImage(body.ocrText);
  }

  @ApiPost({
    path: 'quiz/submit',
    summary: '提交单题答案',
    description: '提交单题答案用于实时反馈',
    tags: ['刷题复习'],
    bodySchema: QuizSubmitRequestSchema,
    responseSchema: QuizSubmitResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  submitQuiz(
    @Request() req,
    @ZodBody() body: typeof QuizSubmitRequestSchema.Type,
  ): Promise<typeof QuizSubmitResponseSchema.Type> {
    return this.learningService.submitQuizAnswer(req.user.id, body);
  }

  @ApiPost({
    path: 'quiz/favorite',
    summary: '收藏题目',
    description: '收藏或取消收藏题目',
    tags: ['刷题复习'],
    bodySchema: FavoriteToggleRequestSchema,
    responseSchema: FavoriteToggleResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  toggleFavorite(
    @Request() req,
    @ZodBody() body: typeof FavoriteToggleRequestSchema.Type,
  ): Promise<typeof FavoriteToggleResponseSchema.Type> {
    return this.learningService.toggleFavorite(req.user.id, body);
  }

  @ApiPut({
    path: 'knowledge/node/:id',
    summary: '更新知识节点',
    description: '更新节点标题或父节点',
    tags: ['知识树'],
    paramSchema: LearningIdParamSchema,
    bodySchema: UpdateKnowledgeNodeRequestSchema,
    responseSchema: UpdateKnowledgeNodeResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updateKnowledgeNode(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof UpdateKnowledgeNodeRequestSchema.Type,
  ): Promise<typeof UpdateKnowledgeNodeResponseSchema.Type> {
    return this.learningService.updateKnowledgeNode(req.user.id, id, body);
  }

  @ApiPut({
    path: 'notes/:id',
    summary: '更新笔记',
    description: '根据ID更新笔记',
    tags: ['笔记管理'],
    paramSchema: LearningIdParamSchema,
    bodySchema: UpdateNoteRequestSchema,
    responseSchema: UpdateNoteResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updateNote(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof UpdateNoteRequestSchema.Type,
  ): Promise<typeof UpdateNoteResponseSchema.Type> {
    return this.learningService.updateNote(req.user.id, id, body);
  }

  @ApiPut({
    path: 'questions/:id',
    summary: '更新题目',
    description: '根据ID更新题目',
    tags: ['题库管理'],
    paramSchema: LearningIdParamSchema,
    bodySchema: UpdateQuestionRequestSchema,
    responseSchema: UpdateQuestionResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updateQuestion(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof UpdateQuestionRequestSchema.Type,
  ): Promise<typeof UpdateQuestionResponseSchema.Type> {
    return this.learningService.updateQuestion(req.user.id, id, body);
  }

  @ApiPut({
    path: 'user/profile',
    summary: '更新用户资料',
    description: '更新当前用户头像与昵称',
    tags: ['学习用户'],
    bodySchema: UpdateUserProfileRequestSchema,
    responseSchema: UpdateUserProfileResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updateUserProfile(
    @Request() req,
    @ZodBody() body: typeof UpdateUserProfileRequestSchema.Type,
  ): Promise<typeof UpdateUserProfileResponseSchema.Type> {
    return this.learningService.updateUserProfile(req.user.id, body);
  }

  @ApiPut({
    path: 'user/settings',
    summary: '更新用户设置',
    description: '更新AI配置与偏好设置',
    tags: ['学习用户'],
    bodySchema: UpdateUserSettingsRequestSchema,
    responseSchema: UpdateUserSettingsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updateUserSettings(
    @Request() req,
    @ZodBody() body: typeof UpdateUserSettingsRequestSchema.Type,
  ): Promise<typeof UpdateUserSettingsResponseSchema.Type> {
    return this.learningService.updateUserSettings(req.user.id, body);
  }
}
