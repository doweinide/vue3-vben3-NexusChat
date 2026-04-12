import { PrismaService } from '@/prisma/prisma.service';
import {
  BlocklistQuerySchema,
  FriendListQuerySchema,
  FriendRequestListQuerySchema,
  ResponseBuilder,
  SendFriendRequestSchema,
  UpdateFriendRemarkSchema,
} from '@/schemas';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

/**
 * 好友服务层：
 * 负责好友申请流转、好友关系维护、黑名单管理、备注更新等社交域逻辑。
 */
@Injectable()
export class FriendService {
  constructor(private readonly prisma: PrismaService) {}

  // 同意申请：更新申请状态并建立双向好友关系
  async approveRequest(currentUserId: string, requestId: string) {
    const request = await this.ensureRequestOwner(currentUserId, requestId);
    if (request.status !== 0) {
      throw new BadRequestException('该申请已处理');
    }
    await this.ensureNotBlocked(currentUserId, request.fromUserId);
    await this.ensureUserExists(request.fromUserId);
    await this.ensureUserExists(request.toUserId);

    try {
      const updatedRequest = await this.prisma.$transaction(async (tx) => {
        const approved = await tx.friendRequest.update({
          where: { id: request.id },
          data: { status: 1 },
        });

        await tx.friendship.upsert({
          where: {
            userId_friendId: {
              userId: request.fromUserId,
              friendId: request.toUserId,
            },
          },
          update: {
            requesterId: request.fromUserId,
            status: 1,
          },
          create: {
            userId: request.fromUserId,
            friendId: request.toUserId,
            requesterId: request.fromUserId,
            status: 1,
          },
        });

        await tx.friendship.upsert({
          where: {
            userId_friendId: {
              userId: request.toUserId,
              friendId: request.fromUserId,
            },
          },
          update: {
            requesterId: request.fromUserId,
            status: 1,
          },
          create: {
            userId: request.toUserId,
            friendId: request.fromUserId,
            requesterId: request.fromUserId,
            status: 1,
          },
        });
        return approved;
      });

      return ResponseBuilder.success(updatedRequest, '已同意好友申请');
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2003') {
          throw new BadRequestException('申请用户不存在或已失效');
        }
        if (error.code === 'P2002') {
          const refreshed = await this.prisma.friendRequest.update({
            where: { id: request.id },
            data: { status: 1 },
          });
          return ResponseBuilder.success(refreshed, '已同意好友申请');
        }
      }
      throw error;
    }
  }

  // 拉黑用户：写入黑名单，并同步处理好友关系与未处理申请
  async blockUser(currentUserId: string, targetUserId: string) {
    if (currentUserId === targetUserId) {
      throw new BadRequestException('不能拉黑自己');
    }
    await this.ensureUserExists(targetUserId);

    await this.prisma.$transaction([
      this.prisma.blocklist.upsert({
        where: {
          userId_blockedUserId: {
            userId: currentUserId,
            blockedUserId: targetUserId,
          },
        },
        update: {},
        create: {
          userId: currentUserId,
          blockedUserId: targetUserId,
        },
      }),
      this.prisma.friendship.updateMany({
        where: {
          OR: [
            { userId: currentUserId, friendId: targetUserId },
            { userId: targetUserId, friendId: currentUserId },
          ],
        },
        data: {
          status: 2,
        },
      }),
      this.prisma.friendRequest.updateMany({
        where: {
          status: 0,
          OR: [
            { fromUserId: currentUserId, toUserId: targetUserId },
            { fromUserId: targetUserId, toUserId: currentUserId },
          ],
        },
        data: {
          status: 2,
        },
      }),
    ]);

    return ResponseBuilder.success(
      {
        targetUserId,
        blocked: true,
      },
      '拉黑成功',
    );
  }

  // 分页查询黑名单
  async listBlocklist(
    currentUserId: string,
    query: typeof BlocklistQuerySchema.Type,
  ) {
    const { page = 1, limit = 20, keyword } = query;
    const skip = (page - 1) * limit;
    const where = {
      userId: currentUserId,
      ...(keyword
        ? {
            blockedUser: {
              OR: [
                {
                  username: { contains: keyword, mode: 'insensitive' as const },
                },
                { name: { contains: keyword, mode: 'insensitive' as const } },
              ],
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.blocklist.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          blockedUser: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
              status: true,
            },
          },
        },
      }),
      this.prisma.blocklist.count({ where }),
    ]);

    return ResponseBuilder.paginated(items, total, page, limit, '查询成功');
  }

  // 分页查询好友列表
  async listFriends(
    currentUserId: string,
    query: typeof FriendListQuerySchema.Type,
  ) {
    const { page = 1, limit = 20, keyword } = query;
    const skip = (page - 1) * limit;
    const where = {
      userId: currentUserId,
      status: 1,
      ...(keyword
        ? {
            OR: [
              {
                friend: {
                  username: { contains: keyword, mode: 'insensitive' as const },
                },
              },
              {
                friend: {
                  name: { contains: keyword, mode: 'insensitive' as const },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.friendship.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          friend: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
              status: true,
            },
          },
        },
      }),
      this.prisma.friendship.count({ where }),
    ]);

    return ResponseBuilder.paginated(items, total, page, limit, '查询成功');
  }

  // 查询好友申请（收到 / 发出）
  async listRequests(
    currentUserId: string,
    query: typeof FriendRequestListQuerySchema.Type,
  ) {
    const { page = 1, limit = 20, direction = 'received', status } = query;
    const skip = (page - 1) * limit;
    const where = {
      ...(direction === 'received'
        ? { toUserId: currentUserId }
        : { fromUserId: currentUserId }),
      ...(typeof status === 'number' ? { status } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.friendRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          fromUser: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
              status: true,
            },
          },
          toUser: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
              status: true,
            },
          },
        },
      }),
      this.prisma.friendRequest.count({ where }),
    ]);

    return ResponseBuilder.paginated(items, total, page, limit, '查询成功');
  }

  // 拒绝好友申请
  async rejectRequest(currentUserId: string, requestId: string) {
    const request = await this.ensureRequestOwner(currentUserId, requestId);
    if (request.status !== 0) {
      throw new BadRequestException('该申请已处理');
    }
    const updated = await this.prisma.friendRequest.update({
      where: { id: request.id },
      data: {
        status: 2,
      },
    });
    return ResponseBuilder.success(updated, '已拒绝好友申请');
  }

  // 删除好友：双向关系同时删除
  async removeFriend(currentUserId: string, friendId: string) {
    const [a, b] = await this.prisma.$transaction([
      this.prisma.friendship.deleteMany({
        where: {
          userId: currentUserId,
          friendId,
        },
      }),
      this.prisma.friendship.deleteMany({
        where: {
          userId: friendId,
          friendId: currentUserId,
        },
      }),
    ]);

    return ResponseBuilder.success(
      {
        friendId,
        removedCount: a.count + b.count,
      },
      '删除好友成功',
    );
  }

  // 发送好友申请：若存在待处理申请则仅更新留言实现幂等
  async sendRequest(
    currentUserId: string,
    body: typeof SendFriendRequestSchema.Type,
  ) {
    if (currentUserId === body.toUserId) {
      throw new BadRequestException('不能添加自己为好友');
    }
    await this.ensureUserExists(body.toUserId);
    await this.ensureNotBlocked(currentUserId, body.toUserId);

    const existingFriendship = await this.prisma.friendship.findFirst({
      where: {
        userId: currentUserId,
        friendId: body.toUserId,
        status: 1,
      },
    });
    if (existingFriendship) {
      return ResponseBuilder.success(existingFriendship, '已是好友');
    }

    const pending = await this.prisma.friendRequest.findFirst({
      where: {
        fromUserId: currentUserId,
        toUserId: body.toUserId,
        status: 0,
      },
    });

    const request = pending
      ? await this.prisma.friendRequest.update({
          where: { id: pending.id },
          data: {
            message: body.message,
          },
        })
      : await this.prisma.friendRequest.create({
          data: {
            fromUserId: currentUserId,
            toUserId: body.toUserId,
            message: body.message,
            status: 0,
          },
        });

    return ResponseBuilder.success(request, '好友申请已发送');
  }

  // 取消拉黑
  async unblockUser(currentUserId: string, targetUserId: string) {
    const deleted = await this.prisma.blocklist.deleteMany({
      where: {
        userId: currentUserId,
        blockedUserId: targetUserId,
      },
    });
    return ResponseBuilder.success(
      {
        targetUserId,
        blocked: false,
        removedCount: deleted.count,
      },
      '取消拉黑成功',
    );
  }

  // 更新好友备注（仅允许已建立好友关系）
  async updateRemark(
    currentUserId: string,
    friendId: string,
    body: typeof UpdateFriendRemarkSchema.Type,
  ) {
    const relation = await this.prisma.friendship.findUnique({
      where: {
        userId_friendId: {
          userId: currentUserId,
          friendId,
        },
      },
    });
    if (!relation || relation.status !== 1) {
      throw new NotFoundException('好友关系不存在');
    }

    const updated = await this.prisma.friendship.update({
      where: { id: relation.id },
      data: { remark: body.remark },
    });
    return ResponseBuilder.success(updated, '备注更新成功');
  }

  // 校验双方是否存在拉黑关系
  private async ensureNotBlocked(currentUserId: string, targetUserId: string) {
    const record = await this.prisma.blocklist.findFirst({
      where: {
        OR: [
          { userId: currentUserId, blockedUserId: targetUserId },
          { userId: targetUserId, blockedUserId: currentUserId },
        ],
      },
    });
    if (record) {
      throw new BadRequestException('双方存在拉黑关系，无法操作');
    }
  }

  // 校验申请存在且归属当前处理人
  private async ensureRequestOwner(currentUserId: string, requestId: string) {
    const request = await this.prisma.friendRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) {
      throw new NotFoundException('好友申请不存在');
    }
    if (request.toUserId !== currentUserId) {
      throw new BadRequestException('无权处理该好友申请');
    }
    return request;
  }

  // 校验用户存在
  private async ensureUserExists(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
  }
}
