import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { PrismaService } from '@/prisma/prisma.service';
import {
  AiChatConfigSchema,
  CreateAiChatProjectRequestSchema,
  ResponseBuilder,
  SaveAiChatConfigRequestSchema,
  UpdateConversationFavoriteRequestSchema,
  UpdateConversationPinRequestSchema,
} from '@/schemas';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

const CONFIG_DIR = join(process.cwd(), 'storage');
const CONFIG_FILE = join(CONFIG_DIR, 'ai-chat-configs.json');

@Injectable()
export class AiChartService {
  constructor(private readonly prisma: PrismaService) {}

  async addConversationToProject(
    userId: string,
    projectId: string,
    conversationId: string,
  ) {
    await this.ensureParticipant(conversationId, userId);
    const project = await this.prisma.aiChatProject.findFirst({
      where: { id: projectId, userId },
      select: { id: true },
    });
    if (!project) {
      throw new NotFoundException('项目不存在');
    }

    const item = await this.prisma.aiChatProjectItem.upsert({
      where: {
        projectId_conversationId: {
          projectId,
          conversationId,
        },
      },
      update: {},
      create: {
        projectId,
        conversationId,
        userId,
      },
    });

    return ResponseBuilder.success(item, '添加进项目成功');
  }

  async createProject(
    userId: string,
    body: typeof CreateAiChatProjectRequestSchema.Type,
  ) {
    const normalizedName = body.name.trim();
    try {
      const project = await this.prisma.aiChatProject.create({
        data: {
          userId,
          name: normalizedName,
        },
      });
      return ResponseBuilder.success(project, '创建项目成功');
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('项目名称已存在，请更换名称');
      }
      throw error;
    }
  }

  async findProjects(userId: string) {
    const projects = await this.prisma.aiChatProject.findMany({
      where: { userId },
      include: {
        items: {
          select: {
            conversationId: true,
          },
        },
        _count: {
          select: { items: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return ResponseBuilder.success(
      projects.map((item) => ({
        id: item.id,
        userId: item.userId,
        name: item.name,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        conversationCount: item._count.items,
        conversationIds: item.items.map((row) => row.conversationId),
      })),
      '查询项目成功',
    );
  }

  async getConfig(userId: string) {
    const all = await this.readAllConfigs();
    const saved = all[userId];
    const parsed = AiChatConfigSchema.safeParse(saved);
    const fallback = {
      apiKey: '',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini',
      temperature: 0.7,
    };
    return ResponseBuilder.success(
      parsed.success ? parsed.data : fallback,
      '查询配置成功',
    );
  }

  async removeConversation(userId: string, conversationId: string) {
    const participant = await this.ensureParticipant(conversationId, userId);
    await this.prisma.$transaction(async (tx) => {
      await tx.aiChatUserPreference.deleteMany({
        where: { conversationParticipantId: participant.id },
      });
      await tx.aiChatProjectItem.deleteMany({
        where: { conversationId, userId },
      });
      await tx.conversationParticipant.delete({
        where: { id: participant.id },
      });
      const remain = await tx.conversationParticipant.count({
        where: { conversationId },
      });
      if (remain === 0) {
        await tx.conversation.delete({
          where: { id: conversationId },
        });
      }
    });

    return ResponseBuilder.success({ success: true }, '删除会话成功');
  }

  async saveConfig(
    userId: string,
    body: typeof SaveAiChatConfigRequestSchema.Type,
  ) {
    const all = await this.readAllConfigs();
    all[userId] = {
      apiKey: body.apiKey.trim(),
      endpoint: body.endpoint.trim(),
      model: body.model.trim(),
      temperature: body.temperature,
    };
    await mkdir(CONFIG_DIR, { recursive: true });
    await writeFile(CONFIG_FILE, JSON.stringify(all, null, 2), 'utf8');
    return ResponseBuilder.success(all[userId], '保存配置成功');
  }

  async updateFavorite(
    userId: string,
    conversationId: string,
    body: typeof UpdateConversationFavoriteRequestSchema.Type,
  ) {
    const participant = await this.ensureParticipant(conversationId, userId);
    await this.prisma.aiChatUserPreference.upsert({
      where: { conversationParticipantId: participant.id },
      update: {
        isFavorite: body.isFavorite,
      },
      create: {
        conversationParticipantId: participant.id,
        conversationId,
        userId,
        isFavorite: body.isFavorite,
      },
    });
    return ResponseBuilder.success({ success: true }, '更新收藏状态成功');
  }

  async updatePin(
    userId: string,
    conversationId: string,
    body: typeof UpdateConversationPinRequestSchema.Type,
  ) {
    const participant = await this.ensureParticipant(conversationId, userId);
    await this.prisma.conversationParticipant.update({
      where: { id: participant.id },
      data: { isPinned: body.isPinned },
    });
    return ResponseBuilder.success({ success: true }, '更新置顶状态成功');
  }

  private async ensureParticipant(conversationId: string, userId: string) {
    const participant = await this.prisma.conversationParticipant.findFirst({
      where: {
        conversationId,
        userId,
        conversation: {
          scene: 2,
        },
      },
      select: { id: true },
    });
    if (!participant) {
      throw new NotFoundException('AI 会话不存在或无访问权限');
    }
    return participant;
  }

  private async readAllConfigs() {
    try {
      const raw = await readFile(CONFIG_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return {} as Record<string, any>;
      }
      return parsed as Record<string, any>;
    } catch {
      return {} as Record<string, any>;
    }
  }
}
