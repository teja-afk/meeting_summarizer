import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
interface ZoomMeeting {
    id: number;
    topic: string;
    type: number;
    start_time: string;
    duration: number;
    timezone: string;
    host_email: string;
    settings: {
        host_video: boolean;
        participant_video: boolean;
        join_before_host: boolean;
        mute_upon_entry: boolean;
        watermark: boolean;
        use_pmi: boolean;
        approval_type: number;
        audio: string;
        auto_recording: string;
        waiting_room: boolean;
    };
    start_url: string;
    join_url: string;
    password: string;
    h323_password: string;
    pstn_password: string;
    encrypted_password: string;
    status: string;
    tracking_fields: any[];
    occurrences: any[];
    recurrence: any;
}
interface ZoomRecording {
    id: string;
    meeting_id: string;
    recording_start: string;
    recording_end: string;
    file_type: string;
    file_size: number;
    play_url: string;
    download_url: string;
    status: string;
    recording_type: string;
}
export declare class ZoomService {
    private configService;
    private prisma;
    private readonly clientId;
    private readonly clientSecret;
    private readonly redirectUri;
    constructor(configService: ConfigService, prisma: PrismaService);
    connect(accessToken: string, userId: string): Promise<any>;
    disconnect(accessToken: string): Promise<void>;
    private getUserInfo;
    getUpcomingMeetings(accessToken: string, maxResults?: number): Promise<ZoomMeeting[]>;
    getMeetingDetails(accessToken: string, meetingId: string): Promise<ZoomMeeting>;
    createMeeting(accessToken: string, meetingData: {
        topic: string;
        type: number;
        startTime: string;
        duration: number;
        timezone?: string;
        password?: string;
        settings?: {
            hostVideo?: boolean;
            participantVideo?: boolean;
            joinBeforeHost?: boolean;
            muteUponEntry?: boolean;
            watermark?: boolean;
            usePmi?: boolean;
            approvalType?: number;
            audio?: string;
            autoRecording?: string;
            waitingRoom?: boolean;
        };
    }): Promise<ZoomMeeting>;
    updateMeeting(accessToken: string, meetingId: string, updates: {
        topic?: string;
        startTime?: string;
        duration?: number;
        timezone?: string;
        password?: string;
        settings?: any;
    }): Promise<ZoomMeeting>;
    deleteMeeting(accessToken: string, meetingId: string): Promise<void>;
    getMeetingRecordings(accessToken: string, meetingId: string): Promise<ZoomRecording[]>;
    getMeetingParticipants(accessToken: string, meetingId: string): Promise<any[]>;
    syncMeetingWithDatabase(userId: string, zoomMeetingId: string, meetingData: {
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
    createWebhook(accessToken: string, webhookUrl: string, events?: string[]): Promise<any>;
    getWebhooks(accessToken: string): Promise<any>;
    deleteWebhook(accessToken: string, webhookId: string): Promise<void>;
    getMeetingReports(accessToken: string, from: string, to: string): Promise<any>;
    refreshAccessToken(refreshToken: string): Promise<any>;
}
export {};
