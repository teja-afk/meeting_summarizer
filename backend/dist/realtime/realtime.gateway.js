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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const ws_jwt_guard_1 = require("../auth/guards/ws-jwt.guard");
const realtime_service_1 = require("./realtime.service");
let RealtimeGateway = class RealtimeGateway {
    constructor(realtimeService) {
        this.realtimeService = realtimeService;
    }
    afterInit() {
        this.realtimeService.setServer(this.server);
    }
    async handleConnection(client) {
        console.log('🔌 New client connected:', client.id);
        try {
            const user = client.handshake.auth.user || { id: 'demo-user' };
            console.log('👤 User from auth:', user);
            if (user) {
                await this.realtimeService.addUserToRoom(client, user.id);
                console.log('✅ User added to room:', user.id);
                client.emit('connected', { message: 'Connected to real-time service' });
            }
        }
        catch (error) {
            console.error('❌ Connection error:', error);
            client.disconnect();
        }
    }
    async handleDisconnect(client) {
        try {
            const user = client.handshake.auth.user;
            if (user) {
                await this.realtimeService.removeUserFromRoom(client, user.id);
            }
        }
        catch (error) {
            console.error('Error handling disconnect:', error);
        }
    }
    async handleJoinMeeting(data, client) {
        console.log('🏠 Join meeting request:', data);
        const user = client.handshake.auth.user || { id: 'demo-user' };
        console.log('👤 User joining meeting:', user);
        if (user) {
            await this.realtimeService.joinMeeting(client, user.id, data.meetingId);
            console.log('✅ User joined meeting:', data.meetingId);
            client.emit('joined-meeting', { meetingId: data.meetingId });
        }
    }
    async handleLeaveMeeting(data, client) {
        const user = client.handshake.auth.user;
        if (user) {
            await this.realtimeService.leaveMeeting(client, user.id, data.meetingId);
            client.emit('left-meeting', { meetingId: data.meetingId });
        }
    }
    async handleStartTranscription(data, client) {
        console.log('🎤 Start transcription request:', data);
        const user = client.handshake.auth.user || { id: 'demo-user' };
        console.log('👤 User starting transcription:', user);
        if (user) {
            await this.realtimeService.startTranscription(client, user.id, data.meetingId);
            console.log('✅ Transcription started for meeting:', data.meetingId);
            client.emit('transcription-started', { meetingId: data.meetingId });
        }
    }
    async handleStopTranscription(data, client) {
        const user = client.handshake.auth.user;
        if (user) {
            await this.realtimeService.stopTranscription(client, user.id, data.meetingId);
            client.emit('transcription-stopped', { meetingId: data.meetingId });
        }
    }
    async handleAudioChunk(data, client) {
        console.log('🎵 Audio chunk received:', {
            meetingId: data.meetingId,
            audioSize: data.audioData ? data.audioData.length : 0,
            timestamp: data.timestamp
        });
        const user = client.handshake.auth.user || { id: 'demo-user' };
        console.log('👤 User sending audio:', user);
        if (user) {
            console.log('📤 Processing audio chunk for user:', user.id);
            await this.realtimeService.processAudioChunk(client, user.id, data);
        }
    }
    async handleTranscriptionUpdate(data, client) {
        const user = client.handshake.auth.user;
        if (user) {
            await this.realtimeService.broadcastTranscriptionUpdate(data.meetingId, data);
        }
    }
    async handleMeetingAction(data, client) {
        const user = client.handshake.auth.user;
        if (user) {
            await this.realtimeService.handleMeetingAction(client, user.id, data);
        }
    }
};
exports.RealtimeGateway = RealtimeGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], RealtimeGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join-meeting'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleJoinMeeting", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leave-meeting'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleLeaveMeeting", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('start-transcription'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleStartTranscription", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('stop-transcription'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleStopTranscription", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('audio-chunk'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleAudioChunk", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('transcription-update'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleTranscriptionUpdate", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('meeting-action'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleMeetingAction", null);
exports.RealtimeGateway = RealtimeGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3000',
            credentials: true,
        },
        namespace: '/realtime',
    }),
    (0, common_1.UseGuards)(ws_jwt_guard_1.WsJwtGuard),
    __metadata("design:paramtypes", [realtime_service_1.RealtimeService])
], RealtimeGateway);
//# sourceMappingURL=realtime.gateway.js.map