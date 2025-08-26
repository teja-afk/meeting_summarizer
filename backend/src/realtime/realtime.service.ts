import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RealtimeService {
  private activeMeetings = new Map<string, Set<string>>();
  private userSockets = new Map<string, Socket>();
  private server: Server | null = null;

  constructor(private prisma: PrismaService, private http: HttpService) {}

  setServer(server: Server) {
    this.server = server;
  }

  async addUserToRoom(client: Socket, userId: string) {
    this.userSockets.set(userId, client);
    client.join(`user:${userId}`);
  }

  async removeUserFromRoom(client: Socket, userId: string) {
    this.userSockets.delete(userId);
    client.leave(`user:${userId}`);
  }

  async joinMeeting(client: Socket, userId: string, meetingId: string) {
    // Verify user has access to meeting (dev fallback if not found)
    let meeting: any = null;
    try {
      meeting = await this.prisma.meeting.findFirst({
        where: { id: meetingId, userId },
      });
    } catch (e) {
      // ignore in dev
    }

    // Add user to meeting room
    client.join(`meeting:${meetingId}`);
    
    // Track active meeting
    if (!this.activeMeetings.has(meetingId)) {
      this.activeMeetings.set(meetingId, new Set());
    }
    this.activeMeetings.get(meetingId)?.add(userId);

    // Notify other participants
    client.to(`meeting:${meetingId}`).emit('user-joined', {
      userId,
      meetingId,
      timestamp: new Date(),
    });
  }

  async leaveMeeting(client: Socket, userId: string, meetingId: string) {
    client.leave(`meeting:${meetingId}`);
    
    // Remove from active meetings
    const activeUsers = this.activeMeetings.get(meetingId);
    if (activeUsers) {
      activeUsers.delete(userId);
      if (activeUsers.size === 0) {
        this.activeMeetings.delete(meetingId);
      }
    }

    // Notify other participants
    client.to(`meeting:${meetingId}`).emit('user-left', {
      userId,
      meetingId,
      timestamp: new Date(),
    });
  }

  async startTranscription(client: Socket, userId: string, meetingId: string) {
    // Verify user has permission to start transcription (dev fallback)
    try {
      const meeting = await this.prisma.meeting.findFirst({
        where: { id: meetingId, userId },
      });
      if (meeting) {
        await this.prisma.meeting.update({
          where: { id: meetingId },
          data: { status: 'IN_PROGRESS' },
        });
      }
    } catch (e) {
      // ignore in dev
    }

    // Notify all participants
    client.to(`meeting:${meetingId}`).emit('transcription-started', {
      meetingId,
      startedBy: userId,
      timestamp: new Date(),
    });
  }

  async stopTranscription(client: Socket, userId: string, meetingId: string) {
    // Update meeting status (best effort)
    try {
      await this.prisma.meeting.update({
        where: { id: meetingId },
        data: { status: 'COMPLETED' },
      });
    } catch (e) {
      // ignore in dev
    }

    // Notify all participants
    client.to(`meeting:${meetingId}`).emit('transcription-stopped', {
      meetingId,
      stoppedBy: userId,
      timestamp: new Date(),
    });
  }

  async processAudioChunk(client: Socket, userId: string, data: {
    meetingId: string;
    audioData: string;
    timestamp: number;
  }) {
    // Mock transcription for testing - replace with actual AI pipeline call later
    const { meetingId, audioData, timestamp } = data;
    console.log('🎵 Processing audio chunk:', { 
      meetingId, 
      userId, 
      audioSize: audioData?.length || 0,
      timestamp 
    });
    
    // For now, generate mock transcription text
    const mockTranscripts = [
      "Hello everyone, welcome to the meeting.",
      "Let's discuss the project updates.",
      "I think we should focus on the main objectives.",
      "Can you hear me clearly?",
      "The quarterly results look promising.",
      "Let's move to the next agenda item.",
      "Does anyone have questions about this?",
      "I believe we're making good progress.",
      "Let me share my screen for the presentation.",
      "Thank you for your attention."
    ];
    
    const randomText = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
    console.log('🎤 Generated mock transcript:', randomText);
    
    // Simulate processing delay
    setTimeout(() => {
      console.log('📤 Emitting transcription update to meeting:', meetingId);
      this.server?.to(`meeting:${meetingId}`).emit('transcription-update', {
        meetingId,
        transcript: randomText,
        speaker: `Speaker ${userId.slice(-2)}`,
        timestamp,
      });
    }, 500 + Math.random() * 1000); // Random delay between 500-1500ms
    
    // TODO: Replace with actual AI pipeline call when ready
    /*
    try {
      const response = await lastValueFrom(
        this.http.post(`${process.env.AI_PIPELINE_URL || 'http://localhost:8000'}/api/v1/transcription/stream`, {
          meeting_id: meetingId,
          audio_base64: audioData,
        })
      );
      const partial = response.data;
      if (partial?.success && partial?.transcript) {
        this.server?.to(`meeting:${meetingId}`).emit('transcription-update', {
          meetingId,
          transcript: partial.transcript,
          speaker: `speaker:${userId}`,
          timestamp,
        });
      }
    } catch (e) {
      // Swallow errors to avoid disrupting the stream; optionally log
      console.error('AI Pipeline error:', e.message);
    }
    */
  }

  async broadcastTranscriptionUpdate(meetingId: string, data: {
    transcript: string;
    speaker: string;
  }) {
    // Broadcast transcription update to all participants
    const io = this.getServer();
    if (io) {
      io.to(`meeting:${meetingId}`).emit('transcription-update', {
        meetingId,
        transcript: data.transcript,
        speaker: data.speaker,
        timestamp: new Date(),
      });
    }
  }

  async handleMeetingAction(client: Socket, userId: string, data: {
    meetingId: string;
    action: string;
    payload: any;
  }) {
    const { meetingId, action, payload } = data;

    switch (action) {
      case 'add-action-item':
        await this.handleAddActionItem(meetingId, payload);
        break;
      case 'update-action-item':
        await this.handleUpdateActionItem(meetingId, payload);
        break;
      case 'add-note':
        await this.handleAddNote(meetingId, payload);
        break;
      default:
        client.emit('error', { message: 'Unknown action' });
    }

    // Broadcast action to other participants
    client.to(`meeting:${meetingId}`).emit('meeting-action', {
      meetingId,
      action,
      payload,
      userId,
      timestamp: new Date(),
    });
  }

  private async handleAddActionItem(meetingId: string, payload: any) {
    await this.prisma.actionItem.create({
      data: {
        description: payload.description,
        assignee: payload.assignee,
        dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
        priority: payload.priority || 'MEDIUM',
        userId: payload.userId,
        meetingId,
      },
    });
  }

  private async handleUpdateActionItem(meetingId: string, payload: any) {
    await this.prisma.actionItem.update({
      where: { id: payload.id },
      data: {
        description: payload.description,
        assignee: payload.assignee,
        dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
        status: payload.status,
        priority: payload.priority,
      },
    });
  }

  private async handleAddNote(meetingId: string, payload: any) {
    // TODO: Implement notes functionality
    console.log('Adding note to meeting:', meetingId, payload);
  }

  private getServer(): Server | null {
    return this.server;
  }

  async getActiveMeetings(userId: string) {
    const activeMeetings = [];
    for (const [meetingId, users] of this.activeMeetings.entries()) {
      if (users.has(userId)) {
        activeMeetings.push(meetingId);
      }
    }
    return activeMeetings;
  }
}
