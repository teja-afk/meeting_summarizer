import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
interface TeamsMeeting {
    id: string;
    subject: string;
    start: {
        dateTime: string;
        timeZone: string;
    };
    end: {
        dateTime: string;
        timeZone: string;
    };
    joinUrl?: string;
    onlineMeeting?: {
        joinUrl: string;
        conferenceId?: string;
    };
    attendees?: Array<{
        emailAddress: {
            address: string;
            name?: string;
        };
        status: {
            response: string;
        };
    }>;
}
interface TeamsChannel {
    id: string;
    displayName: string;
    description?: string;
    webUrl?: string;
}
export declare class TeamsService {
    private configService;
    private prisma;
    private readonly graphApiUrl;
    constructor(configService: ConfigService, prisma: PrismaService);
    connect(accessToken: string, userId: string): Promise<any>;
    disconnect(accessToken: string): Promise<void>;
    private getUserInfo;
    getUpcomingMeetings(accessToken: string, maxResults?: number): Promise<TeamsMeeting[]>;
    getMeetingDetails(accessToken: string, eventId: string): Promise<TeamsMeeting>;
    createMeeting(accessToken: string, meetingData: {
        subject: string;
        startTime: string;
        endTime: string;
        attendees?: string[];
        body?: string;
        isOnlineMeeting?: boolean;
    }): Promise<TeamsMeeting>;
    updateMeeting(accessToken: string, eventId: string, updates: {
        subject?: string;
        startTime?: string;
        endTime?: string;
        body?: string;
        attendees?: string[];
    }): Promise<TeamsMeeting>;
    deleteMeeting(accessToken: string, eventId: string): Promise<void>;
    getTeamsChannels(accessToken: string): Promise<TeamsChannel[]>;
    sendChannelMessage(accessToken: string, teamId: string, channelId: string, message: string): Promise<any>;
    getMeetingParticipants(accessToken: string, eventId: string): Promise<Array<{
        email: string;
        name?: string;
        responseStatus?: string;
    }>>;
    syncMeetingWithDatabase(userId: string, teamsEventId: string, meetingData: {
        title: string;
        description?: string;
        startTime: Date;
        endTime: Date;
        participants?: string[];
        meetingUrl?: string;
    }): Promise<{
        id: string;
        title: string;
        description: string | null;
        startTime: Date;
        endTime: Date | null;
        status: import(".prisma/client").$Enums.MeetingStatus;
        transcript: string | null;
        summary: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    getMyTeams(accessToken: string): Promise<any>;
    getTeamMembers(accessToken: string, teamId: string): Promise<any>;
    createChannel(accessToken: string, teamId: string, channelData: {
        displayName: string;
        description?: string;
        isPrivate?: boolean;
    }): Promise<any>;
    getOnlineMeetingInfo(accessToken: string, meetingId: string): Promise<any>;
}
export {};
