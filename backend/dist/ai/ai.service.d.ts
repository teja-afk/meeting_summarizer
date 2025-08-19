import { PrismaService } from '../prisma/prisma.service';
import { TranscriptionService } from './services/transcription.service';
import { SummarizationService } from './services/summarization.service';
import { ActionItemService } from './services/action-item.service';
import { SentimentService } from './services/sentiment.service';
export declare class AiService {
    private prisma;
    private transcriptionService;
    private summarizationService;
    private actionItemService;
    private sentimentService;
    constructor(prisma: PrismaService, transcriptionService: TranscriptionService, summarizationService: SummarizationService, actionItemService: ActionItemService, sentimentService: SentimentService);
    transcribeAudio(audioUrl: string, meetingId: string, userId: string): Promise<{
        meetingId: string;
        transcript: any;
        confidence: any;
        duration: any;
        speakers: any;
    }>;
    generateSummary(meetingId: string, userId: string): Promise<{
        meetingId: string;
        summary: any;
        keyPoints: any;
        actionItems: any;
        decisions: any;
    }>;
    extractActionItems(meetingId: string, userId: string): Promise<{
        meetingId: string;
        actionItems: any[];
        count: number;
    }>;
    analyzeSentiment(meetingId: string, userId: string): Promise<{
        meetingId: string;
        overallSentiment: any;
        sentimentScores: any;
        emotionalTone: any;
        engagementLevel: any;
    }>;
    getMeetingInsights(meetingId: string, userId: string): Promise<{
        meetingId: string;
        insights: {
            keyTopics: any[];
            participantEngagement: {};
            decisionPoints: any[];
            followUpRequired: boolean;
            meetingEffectiveness: number;
        };
        summary: string;
        actionItems: {
            id: string;
            userId: string;
            status: import(".prisma/client").$Enums.ActionStatus;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            meetingId: string;
            assignee: string | null;
            dueDate: Date | null;
            priority: import(".prisma/client").$Enums.Priority;
        }[];
        participants: {
            id: string;
            createdAt: Date;
            name: string | null;
            email: string;
            role: string | null;
            meetingId: string;
            joinedAt: Date | null;
            leftAt: Date | null;
        }[];
        duration: number;
    }>;
    startRealTimeTranscription(meetingId: string, userId: string): Promise<{
        meetingId: string;
        sessionId: any;
        status: string;
        message: string;
    }>;
    stopRealTimeTranscription(meetingId: string, userId: string): Promise<{
        meetingId: string;
        status: string;
        message: string;
    }>;
    processCustomPrompt(meetingId: string, prompt: string, userId: string): Promise<{
        meetingId: string;
        prompt: string;
        result: any;
        confidence: any;
    }>;
    private generateInsights;
    private calculateMeetingEffectiveness;
}
