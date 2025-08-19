import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { TranscriptionService } from './services/transcription.service';
import { SummarizationService } from './services/summarization.service';
import { ActionItemService } from './services/action-item.service';
import { SentimentService } from './services/sentiment.service';
import { PrismaService } from '../prisma/prisma.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [AiController],
  providers: [
    AiService,
    TranscriptionService,
    SummarizationService,
    ActionItemService,
    SentimentService,
    PrismaService,
  ],
  exports: [AiService],
})
export class AiModule {}
