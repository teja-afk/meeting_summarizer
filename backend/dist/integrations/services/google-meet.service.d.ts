import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
interface GoogleCalendarEvent {
    id: string;
    summary: string;
    description?: string;
    start: {
        dateTime: string;
        timeZone: string;
    };
    end: {
        dateTime: string;
        timeZone: string;
    };
    attendees?: Array<{
        email: string;
        displayName?: string;
        responseStatus?: string;
    }>;
    conferenceData?: {
        entryPoints?: Array<{
            entryPointType: string;
            uri: string;
            label?: string;
        }>;
        conferenceId?: string;
    };
    hangoutLink?: string;
    meetLink?: string;
}
export declare class GoogleMeetService {
    private configService;
    private prisma;
    private readonly baseUrl;
    private readonly calendarApiUrl;
    constructor(configService: ConfigService, prisma: PrismaService);
    connect(accessToken: string, userId: string): Promise<any>;
    disconnect(accessToken: string): Promise<void>;
    private getUserInfo;
    private getPrimaryCalendar;
    getUpcomingMeetings(accessToken: string, maxResults?: number): Promise<GoogleCalendarEvent[]>;
    getMeetingDetails(accessToken: string, eventId: string): Promise<GoogleCalendarEvent>;
    createMeeting(accessToken: string, meetingData: {
        summary: string;
        description?: string;
        startTime: string;
        endTime: string;
        attendees?: string[];
        timezone?: string;
    }): Promise<GoogleCalendarEvent>;
    updateMeeting(accessToken: string, eventId: string, updates: {
        summary?: string;
        description?: string;
        startTime?: string;
        endTime?: string;
        attendees?: string[];
    }): Promise<GoogleCalendarEvent>;
    deleteMeeting(accessToken: string, eventId: string): Promise<void>;
    getMeetingParticipants(accessToken: string, eventId: string): Promise<Array<{
        email: string;
        displayName?: string;
        responseStatus?: string;
    }>>;
    syncMeetingWithDatabase(userId: string, googleEventId: string, meetingData: {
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
    getCalendarList(accessToken: string): Promise<any>;
    getFreeBusy(accessToken: string, timeMin: string, timeMax: string, items: Array<{
        id: string;
    }>): Promise<any>;
}
export {};
