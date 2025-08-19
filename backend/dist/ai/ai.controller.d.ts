import { AiService } from './ai.service';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    transcribeAudio(body: {
        audioUrl: string;
        meetingId: string;
    }, req: any): Promise<{
        meetingId: string;
        transcript: any;
        confidence: any;
        duration: any;
        speakers: any;
    }>;
    generateSummary(body: {
        meetingId: string;
    }, req: any): Promise<{
        meetingId: string;
        summary: any;
        keyPoints: any;
        actionItems: any;
        decisions: any;
    }>;
    extractActionItems(body: {
        meetingId: string;
    }, req: any): Promise<{
        meetingId: string;
        actionItems: any[];
        count: number;
    }>;
    analyzeSentiment(body: {
        meetingId: string;
    }, req: any): Promise<{
        meetingId: string;
        overallSentiment: any;
        sentimentScores: any;
        emotionalTone: any;
        engagementLevel: any;
    }>;
    getMeetingInsights(meetingId: string, req: any): Promise<{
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
    startRealTimeTranscription(body: {
        meetingId: string;
    }, req: any): Promise<{
        meetingId: string;
        sessionId: any;
        status: string;
        message: string;
    }>;
    stopRealTimeTranscription(body: {
        meetingId: string;
    }, req: any): Promise<{
        meetingId: string;
        status: string;
        message: string;
    }>;
    processCustomPrompt(body: {
        meetingId: string;
        prompt: string;
    }, req: any): Promise<{
        meetingId: string;
        prompt: string;
        result: any;
        confidence: any;
    }>;
}
