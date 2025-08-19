import { HttpService } from '@nestjs/axios';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
export declare class RealtimeService {
    private prisma;
    private http;
    private activeMeetings;
    private userSockets;
    private server;
    constructor(prisma: PrismaService, http: HttpService);
    setServer(server: Server): void;
    addUserToRoom(client: Socket, userId: string): Promise<void>;
    removeUserFromRoom(client: Socket, userId: string): Promise<void>;
    joinMeeting(client: Socket, userId: string, meetingId: string): Promise<void>;
    leaveMeeting(client: Socket, userId: string, meetingId: string): Promise<void>;
    startTranscription(client: Socket, userId: string, meetingId: string): Promise<void>;
    stopTranscription(client: Socket, userId: string, meetingId: string): Promise<void>;
    processAudioChunk(client: Socket, userId: string, data: {
        meetingId: string;
        audioData: string;
        timestamp: number;
    }): Promise<void>;
    broadcastTranscriptionUpdate(meetingId: string, data: {
        transcript: string;
        speaker: string;
    }): Promise<void>;
    handleMeetingAction(client: Socket, userId: string, data: {
        meetingId: string;
        action: string;
        payload: any;
    }): Promise<void>;
    private handleAddActionItem;
    private handleUpdateActionItem;
    private handleAddNote;
    private getServer;
    getActiveMeetings(userId: string): Promise<any[]>;
}
