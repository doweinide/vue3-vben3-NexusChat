import { PrismaModule } from '@/prisma/prisma.module';
import { Module } from '@nestjs/common';

import { FriendController } from './friend.controller';
import { FriendService } from './friend.service';

/**
 * 好友关系模块：
 * 提供好友、申请、黑名单三类 IM 社交能力。
 */
@Module({
  imports: [PrismaModule],
  controllers: [FriendController],
  providers: [FriendService],
  exports: [FriendService],
})
export class FriendModule {}
