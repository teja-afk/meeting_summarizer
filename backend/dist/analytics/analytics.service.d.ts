import { PrismaService } from '../prisma/prisma.service';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboardAnalytics(userId: string): Promise<{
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
    getMeetingAnalytics(userId: string, startDate?: string, endDate?: string): Promise<{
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
    getTeamAnalytics(userId: string, startDate?: string, endDate?: string): Promise<{
        teamMembers: any[];
        teamSummary: {
            totalParticipants: number;
            averageMeetingsPerParticipant: number;
            mostActiveParticipant: any;
        };
    }>;
    getProductivityAnalytics(userId: string, startDate?: string, endDate?: string): Promise<{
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
    getTrendAnalytics(userId: string, period?: string): Promise<{
        period: string;
        trendData: any[];
        summary: {
            totalMeetings: number;
            averageMeetingsPerDay: number;
            trendDirection: "increasing" | "decreasing" | "stable";
        };
    }>;
    private calculateAverageMeetingDuration;
    private calculateMeetingEffectiveness;
    private calculateAverageCompletionTime;
    private calculateTrendDirection;
}
