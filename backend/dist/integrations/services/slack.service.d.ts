import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
interface SlackConfig {
    teamId: string;
    teamName?: string;
}
export declare class SlackService {
    private configService;
    private prisma;
    private readonly baseUrl;
    constructor(configService: ConfigService, prisma: PrismaService);
    connect(accessToken: string, config: SlackConfig, userId: string): Promise<any>;
    disconnect(accessToken: string): Promise<void>;
    private getUserInfo;
    private getTeamInfo;
    sendMessage(accessToken: string, channelId: string, message: any): Promise<any>;
    syncMeetingWithSlack(userId: string, meetingId: string, meetingData: {
        title: string;
        summary: string;
        actionItems: any[];
        participants: string[];
        startTime: string;
        endTime: string;
    }): Promise<{
        success: boolean;
        slackMessageId: any;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        slackMessageId?: undefined;
    }>;
}
export {};
