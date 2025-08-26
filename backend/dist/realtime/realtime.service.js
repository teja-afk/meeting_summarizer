"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const prisma_service_1 = require("../prisma/prisma.service");
let RealtimeService = class RealtimeService {
    constructor(prisma, http) {
        this.prisma = prisma;
        this.http = http;
        this.activeMeetings = new Map();
        this.userSockets = new Map();
        this.server = null;
    }
    setServer(server) {
        this.server = server;
    }
    async addUserToRoom(client, userId) {
        this.userSockets.set(userId, client);
        client.join(`user:${userId}`);
    }
    async removeUserFromRoom(client, userId) {
        this.userSockets.delete(userId);
        client.leave(`user:${userId}`);
    }
    async joinMeeting(client, userId, meetingId) {
        let meeting = null;
        try {
            meeting = await this.prisma.meeting.findFirst({
                where: { id: meetingId, userId },
            });
        }
        catch (e) {
        }
        client.join(`meeting:${meetingId}`);
        if (!this.activeMeetings.has(meetingId)) {
            this.activeMeetings.set(meetingId, new Set());
        }
        this.activeMeetings.get(meetingId)?.add(userId);
        client.to(`meeting:${meetingId}`).emit('user-joined', {
            userId,
            meetingId,
            timestamp: new Date(),
        });
    }
    async leaveMeeting(client, userId, meetingId) {
        client.leave(`meeting:${meetingId}`);
        const activeUsers = this.activeMeetings.get(meetingId);
        if (activeUsers) {
            activeUsers.delete(userId);
            if (activeUsers.size === 0) {
                this.activeMeetings.delete(meetingId);
            }
        }
        client.to(`meeting:${meetingId}`).emit('user-left', {
            userId,
            meetingId,
            timestamp: new Date(),
        });
    }
    async startTranscription(client, userId, meetingId) {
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
        }
        catch (e) {
        }
        client.to(`meeting:${meetingId}`).emit('transcription-started', {
            meetingId,
            startedBy: userId,
            timestamp: new Date(),
        });
    }
    async stopTranscription(client, userId, meetingId) {
        try {
            await this.prisma.meeting.update({
                where: { id: meetingId },
                data: { status: 'COMPLETED' },
            });
        }
        catch (e) {
        }
        client.to(`meeting:${meetingId}`).emit('transcription-stopped', {
            meetingId,
            stoppedBy: userId,
            timestamp: new Date(),
        });
    }
    async processAudioChunk(client, userId, data) {
        const { meetingId, audioData, timestamp } = data;
        console.log('🎵 Processing audio chunk:', {
            meetingId,
            userId,
            audioSize: audioData?.length || 0,
            timestamp
        });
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
        setTimeout(() => {
            console.log('📤 Emitting transcription update to meeting:', meetingId);
            this.server?.to(`meeting:${meetingId}`).emit('transcription-update', {
                meetingId,
                transcript: randomText,
                speaker: `Speaker ${userId.slice(-2)}`,
                timestamp,
            });
        }, 500 + Math.random() * 1000);
    }
    async broadcastTranscriptionUpdate(meetingId, data) {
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
    async handleMeetingAction(client, userId, data) {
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
        client.to(`meeting:${meetingId}`).emit('meeting-action', {
            meetingId,
            action,
            payload,
            userId,
            timestamp: new Date(),
        });
    }
    async handleAddActionItem(meetingId, payload) {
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
    async handleUpdateActionItem(meetingId, payload) {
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
    async handleAddNote(meetingId, payload) {
        console.log('Adding note to meeting:', meetingId, payload);
    }
    getServer() {
        return this.server;
    }
    async getActiveMeetings(userId) {
        const activeMeetings = [];
        for (const [meetingId, users] of this.activeMeetings.entries()) {
            if (users.has(userId)) {
                activeMeetings.push(meetingId);
            }
        }
        return activeMeetings;
    }
};
exports.RealtimeService = RealtimeService;
exports.RealtimeService = RealtimeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, axios_1.HttpService])
], RealtimeService);
//# sourceMappingURL=realtime.service.js.map