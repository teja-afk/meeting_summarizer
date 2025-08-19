import { Request as ExpressRequest } from 'express';
import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboardAnalytics(req: ExpressRequest & {
        user: any;
    }): Promise<{
        overview: {
            totalMeetings: number;
            recentMeetings: number;
            completedMeetings: number;
            completionRate: number;
        };
        actionItems: {
            total: number;
            completed: number;
            pending: number;
            completionRate: number;
        };
        productivity: {
            averageMeetingDuration: number;
            meetingEffectiveness: number;
            averageActionItemsPerMeeting: number;
        };
    }>;
    getMeetingAnalytics(startDate: string, endDate: string, req: ExpressRequest & {
        user: any;
    }): Promise<{
        meetings: {
            id: string;
            title: string;
            duration: number;
            actionItemsCount: number;
            participantsCount: number;
            status: import(".prisma/client").$Enums.MeetingStatus;
            createdAt: Date;
        }[];
        summary: {
            totalMeetings: number;
            averageDuration: number;
            totalDuration: number;
            averageActionItems: number;
            averageParticipants: number;
        };
    }>;
    getTeamAnalytics(startDate: string, endDate: string, req: ExpressRequest & {
        user: any;
    }): Promise<{
        teamMembers: any[];
        teamSummary: {
            totalParticipants: number;
            averageMeetingsPerParticipant: number;
            mostActiveParticipant: any;
        };
    }>;
    getProductivityAnalytics(startDate: string, endDate: string, req: ExpressRequest & {
        user: any;
    }): Promise<{
        actionItems: {
            total: number;
            completed: number;
            pending: number;
            overdue: number;
            completionRate: number;
        };
        productivity: {
            averageCompletionTime: number;
            averageActionItemsPerMeeting: number;
            overdueRate: number;
        };
    }>;
    getTrendAnalytics(period: string, req: ExpressRequest & {
        user: any;
    }): Promise<{
        period: string;
        trendData: any[];
        summary: {
            totalMeetings: number;
            averageMeetingsPerDay: number;
            trendDirection: "increasing" | "decreasing" | "stable";
        };
    }>;
}
