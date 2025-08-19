"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const transcription_service_1 = require("./services/transcription.service");
const summarization_service_1 = require("./services/summarization.service");
const action_item_service_1 = require("./services/action-item.service");
const sentiment_service_1 = require("./services/sentiment.service");
let AiService = class AiService {
    constructor(prisma, transcriptionService, summarizationService, actionItemService, sentimentService) {
        this.prisma = prisma;
        this.transcriptionService = transcriptionService;
        this.summarizationService = summarizationService;
        this.actionItemService = actionItemService;
        this.sentimentService = sentimentService;
    }
    async transcribeAudio(audioUrl, meetingId, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
        const transcription = await this.transcriptionService.transcribeAudio(audioUrl);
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
    async generateSummary(meetingId, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
            include: { actionItems: true },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
        if (!meeting.transcript) {
            throw new common_1.BadRequestException('No transcript available for summarization');
        }
        const summary = await this.summarizationService.generateSummary(meeting.transcript);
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
    async extractActionItems(meetingId, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
        if (!meeting.transcript) {
            throw new common_1.BadRequestException('No transcript available for action item extraction');
        }
        const actionItems = await this.actionItemService.extractActionItems(meeting.transcript);
        const savedActionItems = await Promise.all(actionItems.map(item => this.prisma.actionItem.create({
            data: {
                description: item.description,
                assignee: item.assignee,
                dueDate: item.dueDate ? new Date(item.dueDate) : null,
                priority: item.priority || 'MEDIUM',
                status: 'PENDING',
                userId,
                meetingId,
            },
        })));
        return {
            meetingId,
            actionItems: savedActionItems,
            count: savedActionItems.length,
        };
    }
    async analyzeSentiment(meetingId, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
        if (!meeting.transcript) {
            throw new common_1.BadRequestException('No transcript available for sentiment analysis');
        }
        const sentiment = await this.sentimentService.analyzeSentiment(meeting.transcript);
        return {
            meetingId,
            overallSentiment: sentiment.overall,
            sentimentScores: sentiment.scores,
            emotionalTone: sentiment.emotionalTone,
            engagementLevel: sentiment.engagementLevel,
        };
    }
    async getMeetingInsights(meetingId, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
            include: {
                actionItems: true,
                participants: true,
            },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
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
    async startRealTimeTranscription(meetingId, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
        const session = await this.transcriptionService.startRealTimeSession(meetingId);
        return {
            meetingId,
            sessionId: session.id,
            status: 'started',
            message: 'Real-time transcription started successfully',
        };
    }
    async stopRealTimeTranscription(meetingId, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
        await this.transcriptionService.stopRealTimeSession(meetingId);
        return {
            meetingId,
            status: 'stopped',
            message: 'Real-time transcription stopped successfully',
        };
    }
    async processCustomPrompt(meetingId, prompt, userId) {
        const meeting = await this.prisma.meeting.findFirst({
            where: { id: meetingId, userId },
        });
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found or access denied');
        }
        if (!meeting.transcript) {
            throw new common_1.BadRequestException('No transcript available for processing');
        }
        const result = await this.summarizationService.processCustomPrompt(meeting.transcript, prompt);
        return {
            meetingId,
            prompt,
            result: result.response,
            confidence: result.confidence,
        };
    }
    async generateInsights(meeting) {
        const insights = {
            keyTopics: [],
            participantEngagement: {},
            decisionPoints: [],
            followUpRequired: false,
            meetingEffectiveness: 0,
        };
        if (meeting.transcript) {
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
    calculateMeetingEffectiveness(meeting) {
        let score = 0;
        if (meeting.transcript)
            score += 20;
        if (meeting.summary)
            score += 20;
        if (meeting.actionItems && meeting.actionItems.length > 0) {
            score += Math.min(meeting.actionItems.length * 10, 30);
        }
        if (meeting.startTime && meeting.endTime) {
            const duration = new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime();
            const durationMinutes = duration / (1000 * 60);
            if (durationMinutes >= 30 && durationMinutes <= 60) {
                score += 20;
            }
            else if (durationMinutes > 60) {
                score += 10;
            }
            else {
                score += 5;
            }
        }
        if (meeting.participants && meeting.participants.length > 1) {
            score += 10;
        }
        return Math.min(score, 100);
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        transcription_service_1.TranscriptionService,
        summarization_service_1.SummarizationService,
        action_item_service_1.ActionItemService,
        sentiment_service_1.SentimentService])
], AiService);
//# sourceMappingURL=ai.service.js.map