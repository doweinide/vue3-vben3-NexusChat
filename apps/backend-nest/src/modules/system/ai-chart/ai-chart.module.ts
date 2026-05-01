import { PrismaModule } from '@/prisma/prisma.module';
import { Module } from '@nestjs/common';

import { AiChartController } from './ai-chart.controller';
import { AiChartService } from './ai-chart.service';

@Module({
  imports: [PrismaModule],
  controllers: [AiChartController],
  providers: [AiChartService],
  exports: [AiChartService],
})
export class AiChartModule {}
