import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RealtimeService } from './realtime.service';
export declare class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly realtimeService;
    server: Server;
    constructor(realtimeService: RealtimeService);
    afterInit(): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): Promise<void>;
    handleJoinMeeting(data: {
        meetingId: string;
    }, client: Socket): Promise<void>;
    handleLeaveMeeting(data: {
        meetingId: string;
    }, client: Socket): Promise<void>;
    handleStartTranscription(data: {
        meetingId: string;
    }, client: Socket): Promise<void>;
    handleStopTranscription(data: {
        meetingId: string;
    }, client: Socket): Promise<void>;
    handleAudioChunk(data: {
        meetingId: string;
        audioData: string;
        timestamp: number;
    }, client: Socket): Promise<void>;
    handleTranscriptionUpdate(data: {
        meetingId: string;
        transcript: string;
        speaker: string;
    }, client: Socket): Promise<void>;
    handleMeetingAction(data: {
        meetingId: string;
        action: string;
        payload: any;
    }, client: Socket): Promise<void>;
}
