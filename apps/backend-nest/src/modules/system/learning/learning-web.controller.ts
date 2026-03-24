import { ApiGet, ApiPost } from '@/decorators/api.decorator';
import { ZodBody, ZodQuery } from '@/decorators/zod-param.decorator';
import {
  WebBatchQuestionImportRequestSchema,
  WebBatchQuestionImportResponseSchema,
  WebCenterProfileResponseSchema,
  WebClearDataResponseSchema,
  WebExportDataResponseSchema,
  WebHomeStatsResponseSchema,
  WebImportDataRequestSchema,
  WebImportDataResponseSchema,
  WebKnowledgeSearchQuerySchema,
  WebKnowledgeSearchResponseSchema,
  WebNoteGenerateQuestionsRequestSchema,
  WebNoteGenerateQuestionsResponseSchema,
  WebQuizPracticeRequestSchema,
  WebQuizPracticeResponseSchema,
} from '@/schemas';
import { Controller, Request, UseGuards } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

import { LearningService } from './learning.service';

@Controller('web')
export class LearningWebController {
  constructor(private readonly learningService: LearningService) {}

  @ApiPost({
    path: 'knowledge/questions/batch',
    summary: 'Web批量导入题目',
    description: '按知识节点批量导入题目',
    tags: ['Web学习端'],
    bodySchema: WebBatchQuestionImportRequestSchema,
    responseSchema: WebBatchQuestionImportResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  batchImportQuestions(
    @Request() req,
    @ZodBody() body: typeof WebBatchQuestionImportRequestSchema.Type,
  ): Promise<typeof WebBatchQuestionImportResponseSchema.Type> {
    return this.learningService.batchImportQuestions(req.user.id, body);
  }

  @ApiPost({
    path: 'center/data/clear',
    summary: 'Web清空数据',
    description: '清空当前用户学习数据',
    tags: ['Web学习端'],
    responseSchema: WebClearDataResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  clearData(@Request() req): Promise<typeof WebClearDataResponseSchema.Type> {
    return this.learningService.clearWebData(req.user.id);
  }

  @ApiGet({
    path: 'center/data/export',
    summary: 'Web导出数据',
    description: '导出Web端备份数据',
    tags: ['Web学习端'],
    responseSchema: WebExportDataResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  exportData(@Request() req): Promise<typeof WebExportDataResponseSchema.Type> {
    return this.learningService.exportWebData(req.user.id);
  }

  @ApiPost({
    path: 'note/generate-questions',
    summary: 'Web笔记生成题目',
    description: '为指定笔记触发AI生成题目',
    tags: ['Web学习端'],
    bodySchema: WebNoteGenerateQuestionsRequestSchema,
    responseSchema: WebNoteGenerateQuestionsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  generateByNote(
    @Request() req,
    @ZodBody() body: typeof WebNoteGenerateQuestionsRequestSchema.Type,
  ): Promise<typeof WebNoteGenerateQuestionsResponseSchema.Type> {
    return this.learningService.webGenerateQuestionsByNote(
      req.user.id,
      body.noteId,
      body.count,
    );
  }

  @ApiGet({
    path: 'center/profile',
    summary: 'Web个人中心',
    description: '获取Web端个人中心资料与雷达数据',
    tags: ['Web学习端'],
    responseSchema: WebCenterProfileResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getCenterProfile(
    @Request() req,
  ): Promise<typeof WebCenterProfileResponseSchema.Type> {
    return this.learningService.getWebCenterProfile(req.user.id);
  }

  @ApiGet({
    path: 'home/stats',
    summary: 'Web首页统计',
    description: '获取Web端首页统计数据',
    tags: ['Web学习端'],
    responseSchema: WebHomeStatsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getHomeStats(
    @Request() req,
  ): Promise<typeof WebHomeStatsResponseSchema.Type> {
    return this.learningService.getStatsOverview(req.user.id);
  }

  @ApiPost({
    path: 'center/data/import',
    summary: 'Web导入数据',
    description: '导入Web端备份数据',
    tags: ['Web学习端'],
    bodySchema: WebImportDataRequestSchema,
    responseSchema: WebImportDataResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  importData(
    @ZodBody() body: typeof WebImportDataRequestSchema.Type,
  ): Promise<typeof WebImportDataResponseSchema.Type> {
    return this.learningService.importWebData();
  }

  @ApiPost({
    path: 'quiz/practice',
    summary: 'Web专项练习',
    description: '根据策略生成专项练习题卷',
    tags: ['Web学习端'],
    bodySchema: WebQuizPracticeRequestSchema,
    responseSchema: WebQuizPracticeResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  practice(
    @Request() req,
    @ZodBody() body: typeof WebQuizPracticeRequestSchema.Type,
  ): Promise<typeof WebQuizPracticeResponseSchema.Type> {
    return this.learningService.webPractice(req.user.id, body);
  }

  @ApiGet({
    path: 'knowledge/search',
    summary: 'Web搜索知识点',
    description: '按关键词搜索知识点',
    tags: ['Web学习端'],
    querySchema: WebKnowledgeSearchQuerySchema,
    responseSchema: WebKnowledgeSearchResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  searchKnowledge(
    @Request() req,
    @ZodQuery() query: typeof WebKnowledgeSearchQuerySchema.Type,
  ): Promise<typeof WebKnowledgeSearchResponseSchema.Type> {
    return this.learningService.searchKnowledge(req.user.id, query.keyword);
  }
}
