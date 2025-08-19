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
exports.ZoomService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const axios_1 = require("axios");
let ZoomService = class ZoomService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.clientId = this.configService.get('ZOOM_CLIENT_ID');
        this.clientSecret = this.configService.get('ZOOM_CLIENT_SECRET');
        this.redirectUri = this.configService.get('ZOOM_REDIRECT_URI');
    }
    async connect(accessToken, userId) {
        try {
            const userInfo = await this.getUserInfo(accessToken);
            const platform = await this.prisma.platform.findUnique({
                where: { name: 'zoom' }
            });
            if (!platform) {
                throw new common_1.BadRequestException('Zoom platform not configured');
            }
            return {
                platformId: platform.id,
                accessToken,
                refreshToken: null,
                config: {
                    userId: userInfo.id,
                    email: userInfo.email,
                    firstName: userInfo.first_name,
                    lastName: userInfo.last_name,
                    accountId: userInfo.account_id,
                    timezone: userInfo.timezone,
                },
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to connect to Zoom: ${error.message}`);
        }
    }
    async disconnect(accessToken) {
        try {
            await axios_1.default.post('https://zoom.us/oauth/revoke', {
                token: accessToken,
            }, {
                auth: {
                    username: this.clientId,
                    password: this.clientSecret,
                },
            });
            console.log('Zoom token revoked successfully');
        }
        catch (error) {
            console.error('Error revoking Zoom token:', error.message);
        }
    }
    async getUserInfo(accessToken) {
        const response = await axios_1.default.get('https://api.zoom.us/v2/users/me', {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        return response.data;
    }
    async getUpcomingMeetings(accessToken, maxResults = 10) {
        try {
            const now = new Date();
            const from = now.toISOString();
            const to = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
            const response = await axios_1.default.get(`https://api.zoom.us/v2/users/me/meetings?type=scheduled&from=${from}&to=${to}&page_size=${maxResults}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.meetings;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get upcoming meetings: ${error.message}`);
        }
    }
    async getMeetingDetails(accessToken, meetingId) {
        try {
            const response = await axios_1.default.get(`https://api.zoom.us/v2/meetings/${meetingId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get meeting details: ${error.message}`);
        }
    }
    async createMeeting(accessToken, meetingData) {
        try {
            const meeting = {
                topic: meetingData.topic,
                type: meetingData.type,
                start_time: meetingData.startTime,
                duration: meetingData.duration,
                timezone: meetingData.timezone || 'UTC',
                password: meetingData.password,
                settings: {
                    host_video: meetingData.settings?.hostVideo ?? true,
                    participant_video: meetingData.settings?.participantVideo ?? true,
                    join_before_host: meetingData.settings?.joinBeforeHost ?? false,
                    mute_upon_entry: meetingData.settings?.muteUponEntry ?? false,
                    watermark: meetingData.settings?.watermark ?? false,
                    use_pmi: meetingData.settings?.usePmi ?? false,
                    approval_type: meetingData.settings?.approvalType ?? 0,
                    audio: meetingData.settings?.audio ?? 'both',
                    auto_recording: meetingData.settings?.autoRecording ?? 'none',
                    waiting_room: meetingData.settings?.waitingRoom ?? false,
                },
            };
            const response = await axios_1.default.post('https://api.zoom.us/v2/users/me/meetings', meeting, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to create meeting: ${error.message}`);
        }
    }
    async updateMeeting(accessToken, meetingId, updates) {
        try {
            const response = await axios_1.default.patch(`https://api.zoom.us/v2/meetings/${meetingId}`, updates, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to update meeting: ${error.message}`);
        }
    }
    async deleteMeeting(accessToken, meetingId) {
        try {
            await axios_1.default.delete(`https://api.zoom.us/v2/meetings/${meetingId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to delete meeting: ${error.message}`);
        }
    }
    async getMeetingRecordings(accessToken, meetingId) {
        try {
            const response = await axios_1.default.get(`https://api.zoom.us/v2/meetings/${meetingId}/recordings`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.recording_files;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get meeting recordings: ${error.message}`);
        }
    }
    async getMeetingParticipants(accessToken, meetingId) {
        try {
            const response = await axios_1.default.get(`https://api.zoom.us/v2/report/meetings/${meetingId}/participants`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.participants;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get meeting participants: ${error.message}`);
        }
    }
    async syncMeetingWithDatabase(userId, zoomMeetingId, meetingData) {
        try {
            const existingMeeting = await this.prisma.meeting.findFirst({
                where: {
                    userId,
                    title: meetingData.title,
                    startTime: meetingData.startTime,
                },
            });
            if (existingMeeting) {
                return await this.prisma.meeting.update({
                    where: { id: existingMeeting.id },
                    data: {
                        title: meetingData.title,
                        description: meetingData.description,
                        startTime: meetingData.startTime,
                        endTime: meetingData.endTime,
                        status: 'SCHEDULED',
                    },
                });
            }
            else {
                return await this.prisma.meeting.create({
                    data: {
                        userId,
                        title: meetingData.title,
                        description: meetingData.description,
                        startTime: meetingData.startTime,
                        endTime: meetingData.endTime,
                        status: 'SCHEDULED',
                    },
                });
            }
        }
        catch (error) {
            console.error('Error syncing meeting with database:', error);
            throw new common_1.BadRequestException(`Failed to sync meeting: ${error.message}`);
        }
    }
    async createWebhook(accessToken, webhookUrl, events = ['meeting.started', 'meeting.ended', 'recording.completed']) {
        try {
            const response = await axios_1.default.post('https://api.zoom.us/v2/webhooks', {
                url: webhookUrl,
                events: events,
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to create Zoom webhook: ${error.message}`);
        }
    }
    async getWebhooks(accessToken) {
        try {
            const response = await axios_1.default.get('https://api.zoom.us/v2/webhooks', {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.webhooks;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Zoom webhooks: ${error.message}`);
        }
    }
    async deleteWebhook(accessToken, webhookId) {
        try {
            await axios_1.default.delete(`https://api.zoom.us/v2/webhooks/${webhookId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to delete Zoom webhook: ${error.message}`);
        }
    }
    async getMeetingReports(accessToken, from, to) {
        try {
            const response = await axios_1.default.get(`https://api.zoom.us/v2/report/meetings?from=${from}&to=${to}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.meetings;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get meeting reports: ${error.message}`);
        }
    }
    async refreshAccessToken(refreshToken) {
        try {
            const response = await axios_1.default.post('https://zoom.us/oauth/token', {
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
            }, {
                auth: {
                    username: this.clientId,
                    password: this.clientSecret,
                },
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to refresh Zoom token: ${error.message}`);
        }
    }
};
exports.ZoomService = ZoomService;
exports.ZoomService = ZoomService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], ZoomService);
//# sourceMappingURL=zoom.service.js.map