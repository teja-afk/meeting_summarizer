import { Controller, Post, Body, UseGuards, Request, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('ai')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('transcribe')
  @ApiOperation({ summary: 'Transcribe audio file' })
  @ApiResponse({ status: 200, description: 'Transcription completed successfully' })
  async transcribeAudio(@Body() body: { audioUrl: string; meetingId: string }, @Request() req) {
    return this.aiService.transcribeAudio(body.audioUrl, body.meetingId, req.user.id);
  }

  @Post('summarize')
  @ApiOperation({ summary: 'Generate meeting summary' })
  @ApiResponse({ status: 200, description: 'Summary generated successfully' })
  async generateSummary(@Body() body: { meetingId: string }, @Request() req) {
    return this.aiService.generateSummary(body.meetingId, req.user.id);
  }

  @Post('extract-action-items')
  @ApiOperation({ summary: 'Extract action items from meeting' })
  @ApiResponse({ status: 200, description: 'Action items extracted successfully' })
  async extractActionItems(@Body() body: { meetingId: string }, @Request() req) {
    return this.aiService.extractActionItems(body.meetingId, req.user.id);
  }

  @Post('analyze-sentiment')
  @ApiOperation({ summary: 'Analyze meeting sentiment' })
  @ApiResponse({ status: 200, description: 'Sentiment analysis completed successfully' })
  async analyzeSentiment(@Body() body: { meetingId: string }, @Request() req) {
    return this.aiService.analyzeSentiment(body.meetingId, req.user.id);
  }

  @Get('meeting/:id/insights')
  @ApiOperation({ summary: 'Get comprehensive meeting insights' })
  @ApiResponse({ status: 200, description: 'Insights retrieved successfully' })
  async getMeetingInsights(@Param('id') meetingId: string, @Request() req) {
    return this.aiService.getMeetingInsights(meetingId, req.user.id);
  }

  @Post('real-time-transcribe')
  @ApiOperation({ summary: 'Start real-time transcription' })
  @ApiResponse({ status: 200, description: 'Real-time transcription started successfully' })
  async startRealTimeTranscription(@Body() body: { meetingId: string }, @Request() req) {
    return this.aiService.startRealTimeTranscription(body.meetingId, req.user.id);
  }

  @Post('stop-real-time-transcribe')
  @ApiOperation({ summary: 'Stop real-time transcription' })
  @ApiResponse({ status: 200, description: 'Real-time transcription stopped successfully' })
  async stopRealTimeTranscription(@Body() body: { meetingId: string }, @Request() req) {
    return this.aiService.stopRealTimeTranscription(body.meetingId, req.user.id);
  }

  @Post('custom-prompt')
  @ApiOperation({ summary: 'Process custom AI prompt' })
  @ApiResponse({ status: 200, description: 'Custom prompt processed successfully' })
  async processCustomPrompt(@Body() body: { meetingId: string; prompt: string }, @Request() req) {
    return this.aiService.processCustomPrompt(body.meetingId, body.prompt, req.user.id);
  }
}
