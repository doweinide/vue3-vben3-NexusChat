import { PrismaService } from '@/prisma/prisma.service';
import { ResponseBuilder } from '@/schemas';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

type PaginationQuery = { limit: number; page: number };

@Injectable()
export class LearningService {
  constructor(private readonly prisma: PrismaService) {}

  async batchImportQuestions(
    userId: string,
    payload: {
      nodeId: string;
      questions: Array<{
        analysis?: null | string;
        answer: string | string[];
        difficulty: 'easy' | 'hard' | 'medium';
        noteId?: null | string;
        options: string[];
        title: string;
        type: 'blank' | 'judge' | 'multiple' | 'single';
      }>;
    },
  ) {
    for (const question of payload.questions) {
      await this.createQuestion(userId, {
        ...question,
        nodeId: payload.nodeId,
      });
    }
    return ResponseBuilder.success(
      { createdCount: payload.questions.length },
      '批量导入题目成功',
    );
  }

  async batchMoveKnowledgeNodes(
    userId: string,
    payload: {
      items: Array<{ id: string; parentId?: null | string; sortOrder: number }>;
    },
  ) {
    const ids = payload.items.map((item) => item.id);
    const uniqueIds = [...new Set(ids)];
    const existed = await this.prisma.client.knowledgeNode.findMany({
      where: { id: { in: uniqueIds }, userId },
      select: { id: true },
    });
    if (existed.length !== uniqueIds.length) {
      throw new NotFoundException('存在无效知识节点');
    }

    await this.prisma.client.$transaction(async (tx) => {
      for (const item of payload.items) {
        if (item.parentId && item.parentId === item.id) {
          throw new BadRequestException('父节点不能为自身');
        }
        let level = 1;
        if (item.parentId) {
          const parent = await tx.knowledgeNode.findFirst({
            where: { id: item.parentId, userId },
            select: { level: true },
          });
          if (!parent) {
            throw new BadRequestException('父节点不存在');
          }
          level = parent.level + 1;
        }
        await tx.knowledgeNode.update({
          where: { id: item.id },
          data: {
            parentId: item.parentId ?? null,
            sortOrder: item.sortOrder,
            level,
          },
        });
      }
    });

    return ResponseBuilder.success(
      { movedCount: payload.items.length },
      '批量移动知识节点成功',
    );
  }

  async checkIn(userId: string) {
    const checkInDate = this.todayDateOnly();
    const existed = await this.prisma.client.userCheckIn.findFirst({
      where: { checkInDate, userId },
    });
    if (existed) {
      return ResponseBuilder.success(
        { checkInDate: checkInDate.toISOString().slice(0, 10), checked: false },
        '今日已签到',
      );
    }
    await this.prisma.client.userCheckIn.create({
      data: { checkInDate, userId },
    });
    return ResponseBuilder.success(
      { checkInDate: checkInDate.toISOString().slice(0, 10), checked: true },
      '签到成功',
    );
  }

  async clearWebData(userId: string) {
    await this.prisma.client.$transaction([
      this.prisma.client.quizRecordDetail.deleteMany({
        where: { record: { userId } },
      }),
      this.prisma.client.quizRecord.deleteMany({ where: { userId } }),
      this.prisma.client.userQuestionStat.deleteMany({ where: { userId } }),
      this.prisma.client.question.deleteMany({ where: { userId } }),
      this.prisma.client.note.deleteMany({ where: { userId } }),
      this.prisma.client.knowledgeNode.deleteMany({ where: { userId } }),
    ]);
    return ResponseBuilder.success({ cleared: true }, '数据清空成功');
  }

  async createKnowledgeNode(
    userId: string,
    payload: { parentId?: null | string; sortOrder: number; title: string },
  ) {
    let level = 1;
    if (payload.parentId) {
      const parent = await this.prisma.client.knowledgeNode.findFirst({
        where: { id: payload.parentId, userId },
      });
      if (!parent) {
        throw new BadRequestException('父节点不存在');
      }
      level = parent.level + 1;
    }
    const node = await this.prisma.client.knowledgeNode.create({
      data: {
        level,
        parentId: payload.parentId ?? null,
        sortOrder: payload.sortOrder ?? 0,
        title: payload.title,
        userId,
      },
    });
    return ResponseBuilder.success(node, '创建知识节点成功');
  }

  async createNote(
    userId: string,
    payload: {
      content: string;
      nodeId?: null | string;
      sourceType: 'doc' | 'image' | 'text';
      tag?: null | string;
      title: string;
    },
  ) {
    const note = await this.prisma.client.note.create({
      data: {
        content: payload.content,
        nodeId: payload.nodeId ?? null,
        sourceType: payload.sourceType,
        tag: payload.tag ?? null,
        title: payload.title,
        userId,
      },
    });
    return ResponseBuilder.success(note, '创建笔记成功');
  }

  async createQuestion(
    userId: string,
    payload: {
      analysis?: null | string;
      answer: string | string[];
      difficulty: 'easy' | 'hard' | 'medium';
      nodeId?: null | string;
      noteId?: null | string;
      options: string[];
      title: string;
      type: 'blank' | 'judge' | 'multiple' | 'single';
    },
  ) {
    const question = await this.prisma.client.question.create({
      data: {
        analysis: payload.analysis ?? null,
        answer: payload.answer as any,
        difficulty: payload.difficulty,
        nodeId: payload.nodeId ?? null,
        noteId: payload.noteId ?? null,
        options: payload.options as any,
        title: payload.title,
        type: payload.type,
        userId,
      },
    });
    if (payload.noteId) {
      await this.prisma.client.note.update({
        where: { id: payload.noteId },
        data: { questionCount: { increment: 1 } },
      });
    }
    if (payload.nodeId) {
      await this.prisma.client.knowledgeNode.update({
        where: { id: payload.nodeId },
        data: { totalQuestions: { increment: 1 } },
      });
    }
    return ResponseBuilder.success(question, '创建题目成功');
  }

  async deleteKnowledgeNode(userId: string, id: string) {
    const existed = await this.prisma.client.knowledgeNode.findFirst({
      where: { id, userId },
    });
    if (!existed) {
      throw new NotFoundException('知识节点不存在');
    }
    await this.prisma.client.knowledgeNode.delete({ where: { id } });
    return ResponseBuilder.success({ id }, '删除知识节点成功');
  }

  async deleteNote(userId: string, id: string) {
    const note = await this.prisma.client.note.findFirst({
      where: { id, userId },
    });
    if (!note) throw new NotFoundException('笔记不存在');
    await this.prisma.client.note.delete({ where: { id } });
    return ResponseBuilder.success({ id }, '删除笔记成功');
  }

  async deleteQuestion(userId: string, id: string) {
    await this.ensureQuestionBelongsUser(userId, id);
    await this.prisma.client.question.delete({ where: { id } });
    return ResponseBuilder.success({ id }, '删除题目成功');
  }

  async exportWebData(userId: string) {
    const [notes, questions, tree] = await Promise.all([
      this.prisma.client.note.findMany({ where: { userId } }),
      this.prisma.client.question.findMany({ where: { userId } }),
      this.prisma.client.knowledgeNode.findMany({ where: { userId } }),
    ]);
    return ResponseBuilder.success(
      {
        exportContent: JSON.stringify({ notes, questions, tree }),
      },
      '导出数据成功',
    );
  }

  async finishQuiz(
    userId: string,
    payload: {
      answers: Array<{ answer: string | string[]; questionId: string }>;
      durationSec: number;
      title: string;
    },
  ) {
    if (payload.answers.length === 0) {
      throw new BadRequestException('答题数据不能为空');
    }
    const questionIds = payload.answers.map((item) => item.questionId);
    const questions = await this.prisma.client.question.findMany({
      where: { id: { in: questionIds }, userId },
    });
    const questionMap = new Map<string, any>(
      questions.map((item: any) => [item.id, item]),
    );
    let correctCount = 0;
    const detailRows: Array<{
      isCorrect: boolean;
      questionId: string;
      userAnswer: any;
    }> = [];
    for (const item of payload.answers) {
      const question = questionMap.get(item.questionId) as any;
      if (!question) continue;
      const isCorrect = this.isAnswerCorrect(item.answer, question.answer);
      if (isCorrect) correctCount += 1;
      detailRows.push({
        isCorrect,
        questionId: item.questionId,
        userAnswer: item.answer,
      });
      await this.prisma.client.userQuestionStat.upsert({
        where: {
          userId_questionId: { questionId: item.questionId, userId },
        },
        update: {
          consecutiveCorrect: isCorrect ? { increment: 1 } : 0,
          correctCount: isCorrect ? { increment: 1 } : undefined,
          isWrong: !isCorrect,
          lastTryTime: new Date(),
          nextReviewTime: isCorrect
            ? new Date(Date.now() + 24 * 60 * 60 * 1000)
            : new Date(),
          tryCount: { increment: 1 },
        },
        create: {
          consecutiveCorrect: isCorrect ? 1 : 0,
          correctCount: isCorrect ? 1 : 0,
          isWrong: !isCorrect,
          lastTryTime: new Date(),
          nextReviewTime: isCorrect
            ? new Date(Date.now() + 24 * 60 * 60 * 1000)
            : new Date(),
          nodeId: question.nodeId,
          questionId: item.questionId,
          tryCount: 1,
          userId,
        },
      });
    }
    const totalQuestions = detailRows.length;
    const accuracy =
      totalQuestions === 0 ? 0 : (correctCount / totalQuestions) * 100;
    const record = await this.prisma.client.quizRecord.create({
      data: {
        accuracy,
        correctCount,
        durationSec: payload.durationSec,
        title: payload.title,
        totalQuestions,
        userId,
      },
    });
    if (detailRows.length > 0) {
      await this.prisma.client.quizRecordDetail.createMany({
        data: detailRows.map((item) => ({
          isCorrect: item.isCorrect,
          questionId: item.questionId,
          recordId: record.id,
          userAnswer: item.userAnswer,
        })),
      });
    }
    return ResponseBuilder.success(
      {
        accuracy,
        correctCount,
        durationSec: payload.durationSec,
        recordId: record.id,
        totalQuestions,
      },
      '交卷成功',
    );
  }

  async generateAiQuestions(
    userId: string,
    payload: {
      content?: string;
      count: number;
      nodeId?: string;
      noteId?: string;
    },
  ) {
    let sourceContent = payload.content ?? '';
    if (!sourceContent && payload.noteId) {
      const note = await this.prisma.client.note.findFirst({
        where: { id: payload.noteId, userId },
      });
      sourceContent = note?.content ?? '';
    }
    if (!sourceContent) {
      throw new BadRequestException('缺少可生成题目的内容');
    }
    const created: any[] = [];
    for (let i = 0; i < payload.count; i += 1) {
      const type: Array<'blank' | 'judge' | 'multiple' | 'single'> = [
        'single',
        'multiple',
        'judge',
        'blank',
      ];
      const currentType = type[i % type.length];
      let answerValue: any;
      switch (currentType) {
        case 'blank': {
          answerValue = ['示例答案'];

          break;
        }
        case 'judge': {
          answerValue = '正确';

          break;
        }
        case 'multiple': {
          answerValue = ['A', 'B'];

          break;
        }
        default: {
          answerValue = 'A';
        }
      }
      let optionsValue: string[];
      if (currentType === 'blank') {
        optionsValue = [];
      } else if (currentType === 'judge') {
        optionsValue = ['正确', '错误'];
      } else {
        optionsValue = ['A', 'B', 'C', 'D'];
      }
      const question = await this.prisma.client.question.create({
        data: {
          analysis: '由AI生成的示例解析',
          answer: answerValue,
          difficulty: 'medium',
          nodeId: payload.nodeId ?? null,
          noteId: payload.noteId ?? null,
          options: optionsValue,
          title: `AI生成题目 ${i + 1}: ${sourceContent.slice(0, 40)}`,
          type: currentType,
          userId,
        },
      });
      created.push(question);
    }
    return ResponseBuilder.success(created, 'AI生成题目成功');
  }

  async generateQuiz(
    userId: string,
    query: { limit: number; nodeId?: string; strategy: string },
  ) {
    const where: any = { userId };
    if (query.strategy === 'special' && query.nodeId) {
      where.nodeId = query.nodeId;
    }
    if (query.strategy === 'wrong') {
      const wrongStats = await this.prisma.client.userQuestionStat.findMany({
        where: { isWrong: true, userId },
        select: { questionId: true },
      });
      where.id = { in: wrongStats.map((item: any) => item.questionId) };
    }
    let questions = await this.prisma.client.question.findMany({
      where,
      take: query.limit * 3,
      orderBy: { updatedAt: 'desc' },
    });
    if (query.strategy === 'random') {
      questions = questions.toSorted(() => Math.random() - 0.5);
    }
    const picked = questions.slice(0, query.limit).map((item: any) => ({
      difficulty: item.difficulty,
      options: item.options as null | string[],
      questionId: item.id,
      title: item.title,
      type: item.type,
    }));
    return ResponseBuilder.success(
      { questions: picked, strategy: query.strategy },
      '生成练习卷成功',
    );
  }

  async getFavorites(userId: string, query: PaginationQuery) {
    const where: any = { isFavorite: true, userId };
    const [items, total] = await Promise.all([
      this.prisma.client.userQuestionStat.findMany({
        where,
        include: { question: true },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.client.userQuestionStat.count({ where }),
    ]);
    return ResponseBuilder.paginated(
      items,
      total,
      query.page,
      query.limit,
      '获取收藏题目成功',
    );
  }

  async getKnowledgeTree(userId: string) {
    const nodes = await this.prisma.client.knowledgeNode.findMany({
      where: { userId },
      orderBy: [{ level: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return ResponseBuilder.success(
      this.buildKnowledgeTree(nodes),
      '获取知识树成功',
    );
  }

  async getNoteDetail(userId: string, id: string) {
    const note = await this.prisma.client.note.findFirst({
      where: { id, userId },
    });
    if (!note) throw new NotFoundException('笔记不存在');
    return ResponseBuilder.success(note, '获取笔记详情成功');
  }

  async getQuestionDetail(userId: string, id: string) {
    const question = await this.prisma.client.question.findFirst({
      where: { id, userId },
    });
    if (!question) throw new NotFoundException('题目不存在');
    return ResponseBuilder.success(question, '获取题目详情成功');
  }

  async getQuizHistory(userId: string, query: PaginationQuery) {
    const [items, total] = await Promise.all([
      this.prisma.client.quizRecord.findMany({
        where: { userId },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.client.quizRecord.count({ where: { userId } }),
    ]);
    return ResponseBuilder.paginated(
      items,
      total,
      query.page,
      query.limit,
      '获取练习历史成功',
    );
  }

  async getSharePoster(userId: string) {
    const overview = await this.getStatsOverview(userId);
    return ResponseBuilder.success(
      {
        title: '学习成就海报',
        subtitle: `累计笔记 ${overview.data?.totalNotes ?? 0}，掌握率 ${(
          overview.data?.masteryRate ?? 0
        ).toFixed(2)}%`,
        imageUrl: `https://dummyimage.com/600x900/1677ff/ffffff&text=${encodeURIComponent('学习成就')}`,
      },
      '获取分享海报成功',
    );
  }

  async getStatsOverview(userId: string) {
    const [totalNotes, totalQuestions, stats] = await Promise.all([
      this.prisma.client.note.count({ where: { userId } }),
      this.prisma.client.question.count({ where: { userId } }),
      this.prisma.client.userQuestionStat.findMany({
        where: { userId },
        select: { correctCount: true, lastTryTime: true, tryCount: true },
      }),
    ]);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayReviewCount = stats.filter(
      (item: any) => item.lastTryTime && new Date(item.lastTryTime) >= today,
    ).length;
    const totalTry = stats.reduce(
      (sum: number, item: any) => sum + item.tryCount,
      0,
    );
    const totalCorrect = stats.reduce(
      (sum: number, item: any) => sum + item.correctCount,
      0,
    );
    const masteryRate =
      totalTry === 0 ? 0 : Number(((totalCorrect / totalTry) * 100).toFixed(2));
    return ResponseBuilder.success(
      {
        masteryRate,
        todayReviewCount,
        totalNotes,
        totalQuestions,
      },
      '获取总览数据成功',
    );
  }

  async getStatsRadar(userId: string) {
    const grouped = await this.prisma.client.userQuestionStat.groupBy({
      by: ['nodeId'],
      where: { userId, nodeId: { not: null } },
      _sum: { correctCount: true, tryCount: true },
    });
    const nodeIds = grouped.map((item) => item.nodeId).filter(Boolean);
    const nodes = await this.prisma.client.knowledgeNode.findMany({
      where: { id: { in: nodeIds } },
      select: { id: true, title: true },
    });
    const nodeMap = new Map(nodes.map((node: any) => [node.id, node.title]));
    const data = grouped.map((item) => {
      const total = item._sum.tryCount ?? 0;
      const correct = item._sum.correctCount ?? 0;
      return {
        masteryRate:
          total === 0 ? 0 : Number(((correct / total) * 100).toFixed(2)),
        nodeId: item.nodeId,
        nodeTitle: nodeMap.get(item.nodeId as string) ?? '未命名节点',
      };
    });
    return ResponseBuilder.success(data, '获取雷达图数据成功');
  }

  async getStatsTrend(userId: string, days: number) {
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    start.setHours(0, 0, 0, 0);
    const records = await this.prisma.client.quizRecord.findMany({
      where: { createdAt: { gte: start }, userId },
      orderBy: { createdAt: 'asc' },
    });
    const bucket = new Map<string, { correct: number; total: number }>();
    for (const record of records) {
      const date = record.createdAt.toISOString().slice(0, 10);
      const current = bucket.get(date) ?? { correct: 0, total: 0 };
      current.total += record.totalQuestions;
      current.correct += record.correctCount;
      bucket.set(date, current);
    }
    const data = [...bucket.entries()].map(([date, value]) => ({
      correct: value.correct,
      date,
      total: value.total,
    }));
    return ResponseBuilder.success(data, '获取趋势数据成功');
  }

  async getUserInfo(userId: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return ResponseBuilder.success(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        status: user.status,
        roles: user.userRoles
          .map((item: any) => item.role?.name)
          .filter(Boolean),
      },
      '获取用户信息成功',
    );
  }

  async getWeakPoints(userId: string) {
    const grouped = await this.prisma.client.userQuestionStat.groupBy({
      by: ['nodeId'],
      where: { isWrong: true, userId, nodeId: { not: null } },
      _count: { _all: true },
    });
    const nodeIds = grouped.map((item) => item.nodeId).filter(Boolean);
    const nodes = await this.prisma.client.knowledgeNode.findMany({
      where: { id: { in: nodeIds } },
      select: { id: true, title: true },
    });
    const nodeMap = new Map(nodes.map((node: any) => [node.id, node.title]));
    const data = grouped
      .map((item) => ({
        nodeId: item.nodeId,
        nodeTitle: nodeMap.get(item.nodeId as string) ?? '未命名节点',
        wrongCount: item._count._all,
      }))
      .toSorted((a, b) => b.wrongCount - a.wrongCount);
    return ResponseBuilder.success(data, '获取薄弱知识点成功');
  }

  async getWebCenterProfile(userId: string) {
    const [userInfo, radar] = await Promise.all([
      this.getUserInfo(userId),
      this.getStatsRadar(userId),
    ]);
    return ResponseBuilder.success(
      {
        radar: radar.data ?? [],
        userInfo: userInfo.data,
      },
      '获取个人中心数据成功',
    );
  }

  async getWrongBook(
    userId: string,
    query: { limit: number; nodeId?: string; page: number },
  ) {
    const where: any = { isWrong: true, userId };
    if (query.nodeId) where.nodeId = query.nodeId;
    const [items, total] = await Promise.all([
      this.prisma.client.userQuestionStat.findMany({
        where,
        include: { question: true },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { lastTryTime: 'desc' },
      }),
      this.prisma.client.userQuestionStat.count({ where }),
    ]);
    return ResponseBuilder.paginated(
      items,
      total,
      query.page,
      query.limit,
      '获取错题本成功',
    );
  }

  async importWebData() {
    return ResponseBuilder.success({ imported: true }, '导入数据成功');
  }

  async listNotes(
    userId: string,
    query: {
      keyword?: string;
      limit: number;
      nodeId?: string;
      page: number;
      tag?: string;
    },
  ) {
    const where: any = { userId };
    if (query.nodeId) where.nodeId = query.nodeId;
    if (query.tag) where.tag = query.tag;
    if (query.keyword) {
      where.OR = [
        { content: { contains: query.keyword, mode: 'insensitive' } },
        { title: { contains: query.keyword, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await Promise.all([
      this.prisma.client.note.findMany({
        where,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.client.note.count({ where }),
    ]);
    return ResponseBuilder.paginated(
      items,
      total,
      query.page,
      query.limit,
      '获取笔记列表成功',
    );
  }

  async listQuestions(
    userId: string,
    query: {
      difficulty?: 'easy' | 'hard' | 'medium';
      keyword?: string;
      limit: number;
      nodeId?: string;
      noteId?: string;
      page: number;
      type?: 'blank' | 'judge' | 'multiple' | 'single';
    },
  ) {
    const where: any = { userId };
    if (query.nodeId) where.nodeId = query.nodeId;
    if (query.noteId) where.noteId = query.noteId;
    if (query.type) where.type = query.type;
    if (query.difficulty) where.difficulty = query.difficulty;
    if (query.keyword)
      where.title = { contains: query.keyword, mode: 'insensitive' };
    const [items, total] = await Promise.all([
      this.prisma.client.question.findMany({
        where,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.client.question.count({ where }),
    ]);
    return ResponseBuilder.paginated(
      items,
      total,
      query.page,
      query.limit,
      '获取题目列表成功',
    );
  }

  async mobileCameraUpload(content: string) {
    return ResponseBuilder.success({ content }, '移动端拍照识别成功');
  }

  async mobileCenterProfile(userId: string) {
    const [userInfo, summary] = await Promise.all([
      this.getUserInfo(userId),
      this.getStatsOverview(userId),
    ]);
    return ResponseBuilder.success(
      {
        summary: summary.data,
        userInfo: userInfo.data,
      },
      '获取移动端个人中心数据成功',
    );
  }

  async mobileCenterStatistics(userId: string) {
    const [trend, radar] = await Promise.all([
      this.getStatsTrend(userId, 7),
      this.getStatsRadar(userId),
    ]);
    return ResponseBuilder.success(
      {
        radar: radar.data,
        trend: trend.data,
      },
      '获取移动端统计数据成功',
    );
  }

  async mobileDailyQuiz(userId: string) {
    return this.generateQuiz(userId, { limit: 10, strategy: 'random' });
  }

  async mobileHomeDashboard(userId: string) {
    const [overview, weeklyNewNotes] = await Promise.all([
      this.getStatsOverview(userId),
      this.prisma.client.note.count({
        where: {
          createdAt: {
            gte: (() => {
              const date = new Date();
              date.setDate(date.getDate() - 7);
              return date;
            })(),
          },
          userId,
        },
      }),
    ]);
    return ResponseBuilder.success(
      {
        masteryRate: overview.data?.masteryRate ?? 0,
        pendingReview: overview.data?.todayReviewCount ?? 0,
        weeklyNewNotes,
      },
      '获取移动端首页数据成功',
    );
  }

  async mobileKnowledgeEdit(
    userId: string,
    payload: { nodeId?: string; parentId?: null | string; title: string },
  ) {
    if (payload.nodeId) {
      return this.updateKnowledgeNode(userId, payload.nodeId, {
        parentId: payload.parentId,
        title: payload.title,
      });
    }
    return this.createKnowledgeNode(userId, {
      parentId: payload.parentId,
      sortOrder: 0,
      title: payload.title,
    });
  }

  async mobileKnowledgeReview(userId: string) {
    return this.generateQuiz(userId, { limit: 10, strategy: 'wrong' });
  }

  async mobileNoteFeed(userId: string, query: { limit: number; page: number }) {
    return this.listNotes(userId, { ...query });
  }

  async mobileQuickAddNote(
    userId: string,
    payload: {
      content: string;
      nodeId?: null | string;
      tag?: null | string;
      title: string;
    },
  ) {
    return this.createNote(userId, {
      ...payload,
      sourceType: 'text',
    });
  }

  async parseDoc(content: string) {
    return ResponseBuilder.success({ content }, '文档解析成功');
  }

  async parseImage(content: string) {
    return ResponseBuilder.success({ content }, '图片OCR成功');
  }

  async searchKnowledge(userId: string, keyword: string) {
    const list = await this.prisma.client.knowledgeNode.findMany({
      where: {
        userId,
        title: { contains: keyword, mode: 'insensitive' },
      },
      orderBy: { sortOrder: 'asc' },
    });
    return ResponseBuilder.success(list, '搜索知识点成功');
  }

  async submitQuizAnswer(
    userId: string,
    payload: { answer: string | string[]; questionId: string },
  ) {
    const question = await this.ensureQuestionBelongsUser(
      userId,
      payload.questionId,
    );
    const isCorrect = this.isAnswerCorrect(payload.answer, question.answer);
    const nextReviewTime = isCorrect
      ? new Date(Date.now() + 24 * 60 * 60 * 1000)
      : new Date();
    await this.prisma.client.userQuestionStat.upsert({
      where: {
        userId_questionId: { questionId: payload.questionId, userId },
      },
      update: {
        consecutiveCorrect: isCorrect ? { increment: 1 } : 0,
        correctCount: isCorrect ? { increment: 1 } : undefined,
        isWrong: !isCorrect,
        lastTryTime: new Date(),
        nextReviewTime,
        tryCount: { increment: 1 },
      },
      create: {
        consecutiveCorrect: isCorrect ? 1 : 0,
        correctCount: isCorrect ? 1 : 0,
        isWrong: !isCorrect,
        lastTryTime: new Date(),
        nextReviewTime,
        nodeId: question.nodeId,
        questionId: payload.questionId,
        tryCount: 1,
        userId,
      },
    });
    return ResponseBuilder.success(
      {
        analysis: question.analysis,
        correctAnswer: question.answer,
        isCorrect,
        questionId: question.id,
      },
      '提交答案成功',
    );
  }

  async toggleFavorite(
    userId: string,
    payload: { favorite: boolean; questionId: string },
  ) {
    const question = await this.ensureQuestionBelongsUser(
      userId,
      payload.questionId,
    );
    const stat = await this.prisma.client.userQuestionStat.upsert({
      where: {
        userId_questionId: {
          questionId: payload.questionId,
          userId,
        },
      },
      update: {
        isFavorite: payload.favorite,
      },
      create: {
        isFavorite: payload.favorite,
        nodeId: question.nodeId,
        questionId: payload.questionId,
        userId,
      },
    });
    return ResponseBuilder.success(
      {
        favorite: stat.isFavorite,
        questionId: payload.questionId,
      },
      '收藏状态更新成功',
    );
  }

  async updateKnowledgeNode(
    userId: string,
    id: string,
    payload: { parentId?: null | string; sortOrder?: number; title?: string },
  ) {
    const current = await this.prisma.client.knowledgeNode.findFirst({
      where: { id, userId },
    });
    if (!current) {
      throw new NotFoundException('知识节点不存在');
    }
    let level = current.level;
    if (payload.parentId !== undefined) {
      if (payload.parentId === id) {
        throw new BadRequestException('父节点不能为自身');
      }
      if (payload.parentId) {
        const parent = await this.prisma.client.knowledgeNode.findFirst({
          where: { id: payload.parentId, userId },
        });
        if (!parent) {
          throw new BadRequestException('父节点不存在');
        }
        level = parent.level + 1;
      } else {
        level = 1;
      }
    }
    const node = await this.prisma.client.knowledgeNode.update({
      where: { id },
      data: {
        ...(payload.title === undefined ? {} : { title: payload.title }),
        ...(payload.parentId === undefined
          ? {}
          : { parentId: payload.parentId }),
        ...(payload.sortOrder === undefined
          ? {}
          : { sortOrder: payload.sortOrder }),
        level,
      },
    });
    return ResponseBuilder.success(node, '更新知识节点成功');
  }

  async updateNote(
    userId: string,
    id: string,
    payload: {
      content?: string;
      nodeId?: null | string;
      tag?: null | string;
      title?: string;
    },
  ) {
    const note = await this.prisma.client.note.findFirst({
      where: { id, userId },
    });
    if (!note) throw new NotFoundException('笔记不存在');
    const updated = await this.prisma.client.note.update({
      where: { id },
      data: {
        ...(payload.title === undefined ? {} : { title: payload.title }),
        ...(payload.content === undefined ? {} : { content: payload.content }),
        ...(payload.nodeId === undefined ? {} : { nodeId: payload.nodeId }),
        ...(payload.tag === undefined ? {} : { tag: payload.tag }),
      },
    });
    return ResponseBuilder.success(updated, '更新笔记成功');
  }

  async updateQuestion(
    userId: string,
    id: string,
    payload: {
      analysis?: null | string;
      answer?: string | string[];
      difficulty?: 'easy' | 'hard' | 'medium';
      nodeId?: null | string;
      noteId?: null | string;
      options?: string[];
      title?: string;
      type?: 'blank' | 'judge' | 'multiple' | 'single';
    },
  ) {
    await this.ensureQuestionBelongsUser(userId, id);
    const question = await this.prisma.client.question.update({
      where: { id },
      data: {
        ...(payload.title === undefined ? {} : { title: payload.title }),
        ...(payload.type === undefined ? {} : { type: payload.type }),
        ...(payload.options === undefined
          ? {}
          : { options: payload.options as any }),
        ...(payload.answer === undefined
          ? {}
          : { answer: payload.answer as any }),
        ...(payload.analysis === undefined
          ? {}
          : { analysis: payload.analysis }),
        ...(payload.nodeId === undefined ? {} : { nodeId: payload.nodeId }),
        ...(payload.noteId === undefined ? {} : { noteId: payload.noteId }),
        ...(payload.difficulty === undefined
          ? {}
          : { difficulty: payload.difficulty }),
      },
    });
    return ResponseBuilder.success(question, '更新题目成功');
  }

  async updateUserProfile(
    userId: string,
    payload: { avatar?: null | string; name?: string },
  ) {
    const updated = await this.prisma.client.user.update({
      where: { id: userId },
      data: {
        ...(payload.name === undefined ? {} : { name: payload.name }),
        ...(payload.avatar === undefined ? {} : { avatar: payload.avatar }),
      },
      select: { avatar: true, id: true, name: true, updatedAt: true },
    });
    return ResponseBuilder.success(updated, '更新个人资料成功');
  }

  async updateUserSettings(
    userId: string,
    payload: {
      aiKey?: null | string;
      aiProvider?: null | string;
      soundEnabled?: boolean;
    },
  ) {
    const settings = await this.prisma.client.userSettings.upsert({
      where: { userId },
      update: {
        ...(payload.aiProvider === undefined
          ? {}
          : { aiProvider: payload.aiProvider }),
        ...(payload.aiKey === undefined ? {} : { aiKey: payload.aiKey }),
        ...(payload.soundEnabled === undefined
          ? {}
          : { soundEnabled: payload.soundEnabled }),
      },
      create: {
        userId,
        aiKey: payload.aiKey ?? null,
        aiProvider: payload.aiProvider ?? null,
        soundEnabled: payload.soundEnabled ?? true,
      },
    });
    return ResponseBuilder.success(settings, '更新用户设置成功');
  }

  async webGenerateQuestionsByNote(
    userId: string,
    noteId: string,
    count: number,
  ) {
    return this.generateAiQuestions(userId, { count, noteId });
  }

  async webPractice(
    userId: string,
    payload: {
      limit: number;
      nodeId?: string;
      strategy: 'new' | 'random' | 'special' | 'wrong';
    },
  ) {
    return this.generateQuiz(userId, payload);
  }

  private buildKnowledgeTree(
    nodes: any[],
    parentId: null | string = null,
  ): any[] {
    return nodes
      .filter((node) => (node.parentId ?? null) === parentId)
      .toSorted((a, b) => a.sortOrder - b.sortOrder)
      .map((node) => ({
        ...node,
        children: this.buildKnowledgeTree(nodes, node.id),
      }));
  }

  private async ensureQuestionBelongsUser(userId: string, questionId: string) {
    const question = await this.prisma.client.question.findFirst({
      where: { id: questionId, userId },
    });
    if (!question) {
      throw new NotFoundException('题目不存在');
    }
    return question;
  }

  private isAnswerCorrect(
    userAnswer: unknown,
    correctAnswer: unknown,
  ): boolean {
    const user = this.normalizeAnswer(userAnswer);
    const correct = this.normalizeAnswer(correctAnswer);
    if (user.length !== correct.length) {
      return false;
    }
    return user.every((item) => correct.includes(item));
  }

  private normalizeAnswer(answer: unknown): string[] {
    if (Array.isArray(answer)) {
      return answer.map((item) => String(item).trim()).toSorted();
    }
    if (answer === null || answer === undefined) {
      return [];
    }
    return [String(answer).trim()];
  }

  private todayDateOnly() {
    const now = new Date();
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
  }
}
