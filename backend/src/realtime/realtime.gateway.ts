import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';
import { RealtimeService } from './realtime.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/realtime',
})
@UseGuards(WsJwtGuard)
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly realtimeService: RealtimeService) {}

  afterInit() {
    this.realtimeService.setServer(this.server);
  }

  async handleConnection(client: Socket) {
    try {
      const user = client.handshake.auth.user;
      if (user) {
        await this.realtimeService.addUserToRoom(client, user.id);
        client.emit('connected', { message: 'Connected to real-time service' });
      }
    } catch (error) {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    try {
      const user = client.handshake.auth.user;
      if (user) {
        await this.realtimeService.removeUserFromRoom(client, user.id);
      }
    } catch (error) {
      console.error('Error handling disconnect:', error);
    }
  }

  @SubscribeMessage('join-meeting')
  async handleJoinMeeting(
    @MessageBody() data: { meetingId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.handshake.auth.user;
    if (user) {
      await this.realtimeService.joinMeeting(client, user.id, data.meetingId);
      client.emit('joined-meeting', { meetingId: data.meetingId });
    }
  }

  @SubscribeMessage('leave-meeting')
  async handleLeaveMeeting(
    @MessageBody() data: { meetingId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.handshake.auth.user;
    if (user) {
      await this.realtimeService.leaveMeeting(client, user.id, data.meetingId);
      client.emit('left-meeting', { meetingId: data.meetingId });
    }
  }

  @SubscribeMessage('start-transcription')
  async handleStartTranscription(
    @MessageBody() data: { meetingId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.handshake.auth.user;
    if (user) {
      await this.realtimeService.startTranscription(client, user.id, data.meetingId);
      client.emit('transcription-started', { meetingId: data.meetingId });
    }
  }

  @SubscribeMessage('stop-transcription')
  async handleStopTranscription(
    @MessageBody() data: { meetingId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.handshake.auth.user;
    if (user) {
      await this.realtimeService.stopTranscription(client, user.id, data.meetingId);
      client.emit('transcription-stopped', { meetingId: data.meetingId });
    }
  }

  @SubscribeMessage('audio-chunk')
  async handleAudioChunk(
    @MessageBody() data: { meetingId: string; audioData: string; timestamp: number },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.handshake.auth.user;
    if (user) {
      await this.realtimeService.processAudioChunk(client, user.id, data);
    }
  }

  @SubscribeMessage('transcription-update')
  async handleTranscriptionUpdate(
    @MessageBody() data: { meetingId: string; transcript: string; speaker: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.handshake.auth.user;
    if (user) {
      await this.realtimeService.broadcastTranscriptionUpdate(data.meetingId, data);
    }
  }

  @SubscribeMessage('meeting-action')
  async handleMeetingAction(
    @MessageBody() data: { meetingId: string; action: string; payload: any },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.handshake.auth.user;
    if (user) {
      await this.realtimeService.handleMeetingAction(client, user.id, data);
    }
  }
}
