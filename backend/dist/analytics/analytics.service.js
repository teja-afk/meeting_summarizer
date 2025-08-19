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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardAnalytics(userId) {
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const totalMeetings = await this.prisma.meeting.count({
            where: { userId },
        });
        const recentMeetings = await this.prisma.meeting.count({
            where: {
                userId,
                createdAt: { gte: thirtyDaysAgo },
            },
        });
        const completedMeetings = await this.prisma.meeting.count({
            where: {
                userId,
                status: 'COMPLETED',
            },
        });
        const totalActionItems = await this.prisma.actionItem.count({
            where: { userId },
        });
        const completedActionItems = await this.prisma.actionItem.count({
            where: {
                userId,
                status: 'COMPLETED',
            },
        });
        const pendingActionItems = await this.prisma.actionItem.count({
            where: {
                userId,
                status: 'PENDING',
            },
        });
        const averageMeetingDuration = await this.calculateAverageMeetingDuration(userId);
        const meetingEffectiveness = await this.calculateMeetingEffectiveness(userId);
        return {
            overview: {
                totalMeetings,
                recentMeetings,
                completedMeetings,
                completionRate: totalMeetings > 0 ? (completedMeetings / totalMeetings) * 100 : 0,
            },
            actionItems: {
                total: totalActionItems,
                completed: completedActionItems,
                pending: pendingActionItems,
                completionRate: totalActionItems > 0 ? (completedActionItems / totalActionItems) * 100 : 0,
            },
            productivity: {
                averageMeetingDuration,
                meetingEffectiveness,
                averageActionItemsPerMeeting: totalMeetings > 0 ? totalActionItems / totalMeetings : 0,
            },
        };
    }
    async getMeetingAnalytics(userId, startDate, endDate) {
        const whereClause = { userId };
        if (startDate && endDate) {
            whereClause.createdAt = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }
        const meetings = await this.prisma.meeting.findMany({
            where: whereClause,
            include: {
                actionItems: true,
                participants: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        const meetingAnalytics = meetings.map(meeting => ({
            id: meeting.id,
            title: meeting.title,
            duration: meeting.startTime && meeting.endTime
                ? new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime()
                : null,
            actionItemsCount: meeting.actionItems.length,
            participantsCount: meeting.participants.length,
            status: meeting.status,
            createdAt: meeting.createdAt,
        }));
        const totalDuration = meetingAnalytics.reduce((sum, meeting) => {
            return sum + (meeting.duration || 0);
        }, 0);
        const averageDuration = meetingAnalytics.length > 0 ? totalDuration / meetingAnalytics.length : 0;
        return {
            meetings: meetingAnalytics,
            summary: {
                totalMeetings: meetings.length,
                averageDuration,
                totalDuration,
                averageActionItems: meetingAnalytics.reduce((sum, m) => sum + m.actionItemsCount, 0) / meetings.length || 0,
                averageParticipants: meetingAnalytics.reduce((sum, m) => sum + m.participantsCount, 0) / meetings.length || 0,
            },
        };
    }
    async getTeamAnalytics(userId, startDate, endDate) {
        const whereClause = { userId };
        if (startDate && endDate) {
            whereClause.createdAt = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }
        const meetings = await this.prisma.meeting.findMany({
            where: whereClause,
            include: {
                participants: true,
                actionItems: true,
            },
        });
        const participantStats = new Map();
        meetings.forEach(meeting => {
            meeting.participants.forEach(participant => {
                if (!participantStats.has(participant.email)) {
                    participantStats.set(participant.email, {
                        email: participant.email,
                        name: participant.name,
                        meetingsAttended: 0,
                        totalDuration: 0,
                    });
                }
                const stats = participantStats.get(participant.email);
                stats.meetingsAttended += 1;
                if (meeting.startTime && meeting.endTime) {
                    const duration = new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime();
                    stats.totalDuration += duration;
                }
            });
        });
        return {
            teamMembers: Array.from(participantStats.values()),
            teamSummary: {
                totalParticipants: participantStats.size,
                averageMeetingsPerParticipant: participantStats.size > 0
                    ? meetings.length / participantStats.size
                    : 0,
                mostActiveParticipant: Array.from(participantStats.values())
                    .sort((a, b) => b.meetingsAttended - a.meetingsAttended)[0] || null,
            },
        };
    }
    async getProductivityAnalytics(userId, startDate, endDate) {
        const whereClause = { userId };
        if (startDate && endDate) {
            whereClause.createdAt = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }
        const actionItems = await this.prisma.actionItem.findMany({
            where: whereClause,
            include: {
                meeting: true,
            },
        });
        const completedItems = actionItems.filter(item => item.status === 'COMPLETED');
        const pendingItems = actionItems.filter(item => item.status === 'PENDING');
        const overdueItems = actionItems.filter(item => item.dueDate && new Date(item.dueDate) < new Date() && item.status !== 'COMPLETED');
        const averageCompletionTime = await this.calculateAverageCompletionTime(actionItems);
        return {
            actionItems: {
                total: actionItems.length,
                completed: completedItems.length,
                pending: pendingItems.length,
                overdue: overdueItems.length,
                completionRate: actionItems.length > 0 ? (completedItems.length / actionItems.length) * 100 : 0,
            },
            productivity: {
                averageCompletionTime,
                averageActionItemsPerMeeting: actionItems.length > 0 ? actionItems.length / new Set(actionItems.map(item => item.meetingId)).size : 0,
                overdueRate: actionItems.length > 0 ? (overdueItems.length / actionItems.length) * 100 : 0,
            },
        };
    }
    async getTrendAnalytics(userId, period = '30d') {
        const now = new Date();
        let startDate;
        switch (period) {
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                break;
            default:
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }
        const meetings = await this.prisma.meeting.findMany({
            where: {
                userId,
                createdAt: { gte: startDate },
            },
            orderBy: { createdAt: 'asc' },
        });
        const meetingsByDate = new Map();
        meetings.forEach(meeting => {
            const date = meeting.createdAt.toISOString().split('T')[0];
            if (!meetingsByDate.has(date)) {
                meetingsByDate.set(date, 0);
            }
            meetingsByDate.set(date, meetingsByDate.get(date) + 1);
        });
        const trendData = [];
        const currentDate = new Date(startDate);
        while (currentDate <= now) {
            const dateStr = currentDate.toISOString().split('T')[0];
            trendData.push({
                date: dateStr,
                meetings: meetingsByDate.get(dateStr) || 0,
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return {
            period,
            trendData,
            summary: {
                totalMeetings: meetings.length,
                averageMeetingsPerDay: meetings.length / trendData.length,
                trendDirection: this.calculateTrendDirection(trendData),
            },
        };
    }
    async calculateAverageMeetingDuration(userId) {
        const meetings = await this.prisma.meeting.findMany({
            where: {
                userId,
                startTime: { not: null },
                endTime: { not: null },
            },
            select: {
                startTime: true,
                endTime: true,
            },
        });
        if (meetings.length === 0)
            return 0;
        const totalDuration = meetings.reduce((sum, meeting) => {
            const duration = new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime();
            return sum + duration;
        }, 0);
        return totalDuration / meetings.length;
    }
    async calculateMeetingEffectiveness(userId) {
        const meetings = await this.prisma.meeting.findMany({
            where: { userId },
            include: {
                actionItems: true,
            },
        });
        if (meetings.length === 0)
            return 0;
        const effectivenessScores = meetings.map(meeting => {
            let score = 0;
            if (meeting.transcript)
                score += 20;
            if (meeting.summary)
                score += 20;
            if (meeting.actionItems.length > 0) {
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
            return score;
        });
        const averageScore = effectivenessScores.reduce((sum, score) => sum + score, 0) / meetings.length;
        return Math.min(averageScore, 100);
    }
    async calculateAverageCompletionTime(actionItems) {
        const completedItems = actionItems.filter(item => item.status === 'COMPLETED' && item.createdAt && item.updatedAt);
        if (completedItems.length === 0)
            return 0;
        const totalCompletionTime = completedItems.reduce((sum, item) => {
            const completionTime = new Date(item.updatedAt).getTime() - new Date(item.createdAt).getTime();
            return sum + completionTime;
        }, 0);
        return totalCompletionTime / completedItems.length;
    }
    calculateTrendDirection(trendData) {
        if (trendData.length < 2)
            return 'stable';
        const recentData = trendData.slice(-7);
        const earlierData = trendData.slice(-14, -7);
        const recentAverage = recentData.reduce((sum, item) => sum + item.meetings, 0) / recentData.length;
        const earlierAverage = earlierData.reduce((sum, item) => sum + item.meetings, 0) / earlierData.length;
        if (recentAverage > earlierAverage * 1.1)
            return 'increasing';
        if (recentAverage < earlierAverage * 0.9)
            return 'decreasing';
        return 'stable';
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map