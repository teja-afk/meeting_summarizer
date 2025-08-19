import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TranscriptionService } from './services/transcription.service';
import { SummarizationService } from './services/summarization.service';
import { ActionItemService } from './services/action-item.service';
import { SentimentService } from './services/sentiment.service';

@Injectable()
export class AiService {
  constructor(
    private prisma: PrismaService,
    private transcriptionService: TranscriptionService,
    private summarizationService: SummarizationService,
    private actionItemService: ActionItemService,
    private sentimentService: SentimentService,
  ) {}

  async transcribeAudio(audioUrl: string, meetingId: string, userId: string) {
    // Verify meeting exists and user has access
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    // Start transcription process
    const transcription = await this.transcriptionService.transcribeAudio(audioUrl);

    // Update meeting with transcript
    await this.prisma.meeting.update({
      where: { id: meetingId },
      data: { transcript: transcription.text },
    });

    return {
      meetingId,
      transcript: transcription.text,
      confidence: transcription.confidence,
      duration: transcription.duration,
      speakers: transcription.speakers,
    };
  }

  async generateSummary(meetingId: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
      include: { actionItems: true },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    if (!meeting.transcript) {
      throw new BadRequestException('No transcript available for summarization');
    }

    // Generate summary using AI
    const summary = await this.summarizationService.generateSummary(meeting.transcript);

    // Update meeting with summary
    await this.prisma.meeting.update({
      where: { id: meetingId },
      data: { summary: summary.text },
    });

    return {
      meetingId,
      summary: summary.text,
      keyPoints: summary.keyPoints,
      actionItems: summary.actionItems,
      decisions: summary.decisions,
    };
  }

  async extractActionItems(meetingId: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    if (!meeting.transcript) {
      throw new BadRequestException('No transcript available for action item extraction');
    }

    // Extract action items using AI
    const actionItems = await this.actionItemService.extractActionItems(meeting.transcript);

    // Save action items to database
    const savedActionItems = await Promise.all(
      actionItems.map(item =>
        this.prisma.actionItem.create({
          data: {
            description: item.description,
            assignee: item.assignee,
            dueDate: item.dueDate ? new Date(item.dueDate) : null,
            priority: item.priority || 'MEDIUM',
            status: 'PENDING',
            userId,
            meetingId,
          },
        }),
      ),
    );

    return {
      meetingId,
      actionItems: savedActionItems,
      count: savedActionItems.length,
    };
  }

  async analyzeSentiment(meetingId: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    if (!meeting.transcript) {
      throw new BadRequestException('No transcript available for sentiment analysis');
    }

    // Analyze sentiment using AI
    const sentiment = await this.sentimentService.analyzeSentiment(meeting.transcript);

    return {
      meetingId,
      overallSentiment: sentiment.overall,
      sentimentScores: sentiment.scores,
      emotionalTone: sentiment.emotionalTone,
      engagementLevel: sentiment.engagementLevel,
    };
  }

  async getMeetingInsights(meetingId: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
      include: {
        actionItems: true,
        participants: true,
      },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    // Generate comprehensive insights
    const insights = await this.generateInsights(meeting);

    return {
      meetingId,
      insights,
      summary: meeting.summary,
      actionItems: meeting.actionItems,
      participants: meeting.participants,
      duration: meeting.endTime && meeting.startTime 
        ? new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime()
        : null,
    };
  }

  async startRealTimeTranscription(meetingId: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    // Start real-time transcription
    const session = await this.transcriptionService.startRealTimeSession(meetingId);

    return {
      meetingId,
      sessionId: session.id,
      status: 'started',
      message: 'Real-time transcription started successfully',
    };
  }

  async stopRealTimeTranscription(meetingId: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    // Stop real-time transcription
    await this.transcriptionService.stopRealTimeSession(meetingId);

    return {
      meetingId,
      status: 'stopped',
      message: 'Real-time transcription stopped successfully',
    };
  }

  async processCustomPrompt(meetingId: string, prompt: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id: meetingId, userId },
    });

    if (!meeting) {
      throw new NotFoundException('Meeting not found or access denied');
    }

    if (!meeting.transcript) {
      throw new BadRequestException('No transcript available for processing');
    }

    // Process custom prompt using AI
    const result = await this.summarizationService.processCustomPrompt(meeting.transcript, prompt);

    return {
      meetingId,
      prompt,
      result: result.response,
      confidence: result.confidence,
    };
  }

  private async generateInsights(meeting: any) {
    const insights = {
      keyTopics: [],
      participantEngagement: {},
      decisionPoints: [],
      followUpRequired: false,
      meetingEffectiveness: 0,
    };

    if (meeting.transcript) {
      // Analyze transcript for insights
      const topicAnalysis = await this.summarizationService.extractTopics(meeting.transcript);
      insights.keyTopics = topicAnalysis.topics;

      const engagementAnalysis = await this.sentimentService.analyzeParticipantEngagement(meeting.transcript);
      insights.participantEngagement = engagementAnalysis;

      const decisionAnalysis = await this.summarizationService.extractDecisions(meeting.transcript);
      insights.decisionPoints = decisionAnalysis.decisions;

      insights.followUpRequired = meeting.actionItems.length > 0;
      insights.meetingEffectiveness = this.calculateMeetingEffectiveness(meeting);
    }

    return insights;
  }

  private calculateMeetingEffectiveness(meeting: any): number {
    let score = 0;

    // Base score for having a transcript
    if (meeting.transcript) score += 20;

    // Score for having a summary
    if (meeting.summary) score += 20;

    // Score for action items
    if (meeting.actionItems && meeting.actionItems.length > 0) {
      score += Math.min(meeting.actionItems.length * 10, 30);
    }

    // Score for meeting duration (optimal 30-60 minutes)
    if (meeting.startTime && meeting.endTime) {
      const duration = new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime();
      const durationMinutes = duration / (1000 * 60);
      
      if (durationMinutes >= 30 && durationMinutes <= 60) {
        score += 20;
      } else if (durationMinutes > 60) {
        score += 10;
      } else {
        score += 5;
      }
    }

    // Score for participant engagement
    if (meeting.participants && meeting.participants.length > 1) {
      score += 10;
    }

    return Math.min(score, 100);
  }
}
