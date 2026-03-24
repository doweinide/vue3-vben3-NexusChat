import { PrismaModule } from '@/prisma/prisma.module';
import { Module } from '@nestjs/common';

import { LearningCommonController } from './learning-common.controller';
import { LearningMobileController } from './learning-mobile.controller';
import { LearningWebController } from './learning-web.controller';
import { LearningService } from './learning.service';

@Module({
  imports: [PrismaModule],
  controllers: [
    LearningCommonController,
    LearningWebController,
    LearningMobileController,
  ],
  providers: [LearningService],
  exports: [LearningService],
})
export class LearningModule {}
