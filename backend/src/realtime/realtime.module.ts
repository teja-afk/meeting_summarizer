import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { RealtimeGateway } from './realtime.gateway';
import { RealtimeService } from './realtime.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [HttpModule],
  providers: [RealtimeGateway, RealtimeService, PrismaService],
  exports: [RealtimeService],
})
export class RealtimeModule {}
