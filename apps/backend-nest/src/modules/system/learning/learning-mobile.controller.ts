import { ApiGet, ApiPost } from '@/decorators/api.decorator';
import { ZodBody, ZodQuery } from '@/decorators/zod-param.decorator';
import {
  MobileCameraUploadRequestSchema,
  MobileCameraUploadResponseSchema,
  MobileCenterFavoritesResponseSchema,
  MobileCenterHistoryResponseSchema,
  MobileCenterProfileResponseSchema,
  MobileCenterStatisticsResponseSchema,
  MobileCenterWrongBookResponseSchema,
  MobileDailyQuizResponseSchema,
  MobileHomeDashboardResponseSchema,
  MobileKnowledgeEditRequestSchema,
  MobileKnowledgeEditResponseSchema,
  MobileKnowledgeReviewResponseSchema,
  MobileNoteFeedResponseSchema,
  MobileQuickAddNoteRequestSchema,
  MobileQuickAddNoteResponseSchema,
  NoteQuerySchema,
  QuizHistoryQuerySchema,
  WrongBookQuerySchema,
} from '@/schemas';
import { Controller, Request, UseGuards } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

import { LearningService } from './learning.service';

@Controller('mobile')
export class LearningMobileController {
  constructor(private readonly learningService: LearningService) {}

  @ApiPost({
    path: 'camera-upload',
    summary: '移动端拍照上传',
    description: '移动端拍照上传并识别OCR文本',
    tags: ['移动学习端'],
    bodySchema: MobileCameraUploadRequestSchema,
    responseSchema: MobileCameraUploadResponseSchema,
    bodyContentType: 'multipart/form-data',
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  cameraUpload(
    @ZodBody() body: typeof MobileCameraUploadRequestSchema.Type,
  ): Promise<typeof MobileCameraUploadResponseSchema.Type> {
    return this.learningService.mobileCameraUpload(body.ocrText);
  }

  @ApiGet({
    path: 'center/favorites',
    summary: '移动端收藏夹',
    description: '获取移动端收藏题目列表',
    tags: ['移动学习端'],
    querySchema: QuizHistoryQuerySchema,
    responseSchema: MobileCenterFavoritesResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  centerFavorites(
    @Request() req,
    @ZodQuery() query: typeof QuizHistoryQuerySchema.Type,
  ): Promise<typeof MobileCenterFavoritesResponseSchema.Type> {
    return this.learningService.getFavorites(req.user.id, query);
  }

  @ApiGet({
    path: 'center/history',
    summary: '移动端练习历史',
    description: '获取移动端练习历史列表',
    tags: ['移动学习端'],
    querySchema: QuizHistoryQuerySchema,
    responseSchema: MobileCenterHistoryResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  centerHistory(
    @Request() req,
    @ZodQuery() query: typeof QuizHistoryQuerySchema.Type,
  ): Promise<typeof MobileCenterHistoryResponseSchema.Type> {
    return this.learningService.getQuizHistory(req.user.id, query);
  }

  @ApiGet({
    path: 'center/profile',
    summary: '移动端个人信息',
    description: '获取移动端个人信息与概览',
    tags: ['移动学习端'],
    responseSchema: MobileCenterProfileResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  centerProfile(
    @Request() req,
  ): Promise<typeof MobileCenterProfileResponseSchema.Type> {
    return this.learningService.mobileCenterProfile(req.user.id);
  }

  @ApiGet({
    path: 'center/statistics',
    summary: '移动端统计图表',
    description: '获取移动端趋势与雷达统计数据',
    tags: ['移动学习端'],
    responseSchema: MobileCenterStatisticsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  centerStatistics(
    @Request() req,
  ): Promise<typeof MobileCenterStatisticsResponseSchema.Type> {
    return this.learningService.mobileCenterStatistics(req.user.id);
  }

  @ApiGet({
    path: 'center/wrong-book',
    summary: '移动端错题本',
    description: '获取移动端错题本列表',
    tags: ['移动学习端'],
    querySchema: WrongBookQuerySchema,
    responseSchema: MobileCenterWrongBookResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  centerWrongBook(
    @Request() req,
    @ZodQuery() query: typeof WrongBookQuerySchema.Type,
  ): Promise<typeof MobileCenterWrongBookResponseSchema.Type> {
    return this.learningService.getWrongBook(req.user.id, query);
  }

  @ApiGet({
    path: 'quiz/daily',
    summary: '移动端每日一练',
    description: '获取每日一练题卷',
    tags: ['移动学习端'],
    responseSchema: MobileDailyQuizResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  dailyQuiz(
    @Request() req,
  ): Promise<typeof MobileDailyQuizResponseSchema.Type> {
    return this.learningService.mobileDailyQuiz(req.user.id);
  }

  @ApiGet({
    path: 'home/dashboard',
    summary: '移动端首页概览',
    description: '获取移动端学习概览信息',
    tags: ['移动学习端'],
    responseSchema: MobileHomeDashboardResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getDashboard(
    @Request() req,
  ): Promise<typeof MobileHomeDashboardResponseSchema.Type> {
    return this.learningService.mobileHomeDashboard(req.user.id);
  }

  @ApiPost({
    path: 'knowledge/edit',
    summary: '移动端编辑知识点',
    description: '移动端快捷新增或更新知识点',
    tags: ['移动学习端'],
    bodySchema: MobileKnowledgeEditRequestSchema,
    responseSchema: MobileKnowledgeEditResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  knowledgeEdit(
    @Request() req,
    @ZodBody() body: typeof MobileKnowledgeEditRequestSchema.Type,
  ): Promise<typeof MobileKnowledgeEditResponseSchema.Type> {
    return this.learningService.mobileKnowledgeEdit(req.user.id, body);
  }

  @ApiGet({
    path: 'knowledge/review',
    summary: '移动端知识复习',
    description: '获取移动端知识复习题流',
    tags: ['移动学习端'],
    responseSchema: MobileKnowledgeReviewResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  knowledgeReview(
    @Request() req,
  ): Promise<typeof MobileKnowledgeReviewResponseSchema.Type> {
    return this.learningService.mobileKnowledgeReview(req.user.id);
  }

  @ApiGet({
    path: 'note/feed',
    summary: '移动端笔记流',
    description: '分页获取移动端笔记流',
    tags: ['移动学习端'],
    querySchema: NoteQuerySchema,
    responseSchema: MobileNoteFeedResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  noteFeed(
    @Request() req,
    @ZodQuery() query: typeof NoteQuerySchema.Type,
  ): Promise<typeof MobileNoteFeedResponseSchema.Type> {
    return this.learningService.mobileNoteFeed(req.user.id, {
      limit: query.limit,
      page: query.page,
    });
  }

  @ApiPost({
    path: 'note/quick-add',
    summary: '移动端快速建笔记',
    description: '移动端快速创建笔记',
    tags: ['移动学习端'],
    bodySchema: MobileQuickAddNoteRequestSchema,
    responseSchema: MobileQuickAddNoteResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  quickAddNote(
    @Request() req,
    @ZodBody() body: typeof MobileQuickAddNoteRequestSchema.Type,
  ): Promise<typeof MobileQuickAddNoteResponseSchema.Type> {
    return this.learningService.mobileQuickAddNote(req.user.id, body);
  }
}
