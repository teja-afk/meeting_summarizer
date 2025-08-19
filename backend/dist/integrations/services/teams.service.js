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
exports.TeamsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const axios_1 = require("axios");
let TeamsService = class TeamsService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.graphApiUrl = 'https://graph.microsoft.com/v1.0';
    }
    async connect(accessToken, userId) {
        try {
            const userInfo = await this.getUserInfo(accessToken);
            const platform = await this.prisma.platform.findUnique({
                where: { name: 'teams' }
            });
            if (!platform) {
                throw new common_1.BadRequestException('Teams platform not configured');
            }
            return {
                platformId: platform.id,
                accessToken,
                refreshToken: null,
                config: {
                    userId: userInfo.id,
                    userEmail: userInfo.mail || userInfo.userPrincipalName,
                    userName: userInfo.displayName,
                    tenantId: userInfo.id.split('@')[1]?.split('.')[0] || '',
                    organizationId: userInfo.id,
                },
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to connect to Teams: ${error.message}`);
        }
    }
    async disconnect(accessToken) {
        try {
            await axios_1.default.post('https://login.microsoftonline.com/common/oauth2/v2.0/logout', {
                client_id: this.configService.get('MICROSOFT_CLIENT_ID'),
                post_logout_redirect_uri: this.configService.get('MICROSOFT_REDIRECT_URI'),
            });
            console.log('Teams token revoked successfully');
        }
        catch (error) {
            console.error('Error revoking Teams token:', error.message);
        }
    }
    async getUserInfo(accessToken) {
        const response = await axios_1.default.get(`${this.graphApiUrl}/me`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        return response.data;
    }
    async getUpcomingMeetings(accessToken, maxResults = 10) {
        try {
            const now = new Date();
            const timeMin = now.toISOString();
            const timeMax = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
            const response = await axios_1.default.get(`${this.graphApiUrl}/me/calendarView?startDateTime=${timeMin}&endDateTime=${timeMax}&$top=${maxResults}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.value.filter((event) => event.isOnlineMeeting ||
                event.onlineMeeting?.joinUrl ||
                event.joinUrl);
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get upcoming meetings: ${error.message}`);
        }
    }
    async getMeetingDetails(accessToken, eventId) {
        try {
            const response = await axios_1.default.get(`${this.graphApiUrl}/me/events/${eventId}`, {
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
            const event = {
                subject: meetingData.subject,
                start: {
                    dateTime: meetingData.startTime,
                    timeZone: 'UTC',
                },
                end: {
                    dateTime: meetingData.endTime,
                    timeZone: 'UTC',
                },
                body: {
                    contentType: 'HTML',
                    content: meetingData.body || '',
                },
                attendees: meetingData.attendees?.map(email => ({
                    emailAddress: {
                        address: email,
                    },
                    type: 'required',
                })),
                isOnlineMeeting: meetingData.isOnlineMeeting ?? true,
                onlineMeetingProvider: 'teamsForBusiness',
            };
            const response = await axios_1.default.post(`${this.graphApiUrl}/me/events`, event, {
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
    async updateMeeting(accessToken, eventId, updates) {
        try {
            const event = {};
            if (updates.subject)
                event.subject = updates.subject;
            if (updates.startTime)
                event.start = { dateTime: updates.startTime, timeZone: 'UTC' };
            if (updates.endTime)
                event.end = { dateTime: updates.endTime, timeZone: 'UTC' };
            if (updates.body)
                event.body = { contentType: 'HTML', content: updates.body };
            if (updates.attendees) {
                event.attendees = updates.attendees.map(email => ({
                    emailAddress: { address: email },
                    type: 'required',
                }));
            }
            const response = await axios_1.default.patch(`${this.graphApiUrl}/me/events/${eventId}`, event, {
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
    async deleteMeeting(accessToken, eventId) {
        try {
            await axios_1.default.delete(`${this.graphApiUrl}/me/events/${eventId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to delete meeting: ${error.message}`);
        }
    }
    async getTeamsChannels(accessToken) {
        try {
            const response = await axios_1.default.get(`${this.graphApiUrl}/me/joinedTeams`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            const teams = response.data.value;
            const allChannels = [];
            for (const team of teams) {
                try {
                    const channelsResponse = await axios_1.default.get(`${this.graphApiUrl}/teams/${team.id}/channels`, {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                    });
                    allChannels.push(...channelsResponse.data.value);
                }
                catch (channelError) {
                    console.error(`Failed to get channels for team ${team.id}:`, channelError.message);
                }
            }
            return allChannels;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Teams channels: ${error.message}`);
        }
    }
    async sendChannelMessage(accessToken, teamId, channelId, message) {
        try {
            const chatMessage = {
                body: {
                    content: message,
                    contentType: 'html',
                },
            };
            const response = await axios_1.default.post(`${this.graphApiUrl}/teams/${teamId}/channels/${channelId}/messages`, chatMessage, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to send channel message: ${error.message}`);
        }
    }
    async getMeetingParticipants(accessToken, eventId) {
        try {
            const event = await this.getMeetingDetails(accessToken, eventId);
            return event.attendees?.map(attendee => ({
                email: attendee.emailAddress.address,
                name: attendee.emailAddress.name,
                responseStatus: attendee.status.response,
            })) || [];
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get meeting participants: ${error.message}`);
        }
    }
    async syncMeetingWithDatabase(userId, teamsEventId, meetingData) {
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
    async getMyTeams(accessToken) {
        try {
            const response = await axios_1.default.get(`${this.graphApiUrl}/me/joinedTeams`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.value;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Teams: ${error.message}`);
        }
    }
    async getTeamMembers(accessToken, teamId) {
        try {
            const response = await axios_1.default.get(`${this.graphApiUrl}/teams/${teamId}/members`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.value;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get team members: ${error.message}`);
        }
    }
    async createChannel(accessToken, teamId, channelData) {
        try {
            const channel = {
                displayName: channelData.displayName,
                description: channelData.description,
                membershipType: channelData.isPrivate ? 'private' : 'standard',
            };
            const response = await axios_1.default.post(`${this.graphApiUrl}/teams/${teamId}/channels`, channel, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to create channel: ${error.message}`);
        }
    }
    async getOnlineMeetingInfo(accessToken, meetingId) {
        try {
            const response = await axios_1.default.get(`${this.graphApiUrl}/communications/callRecords/${meetingId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get online meeting info: ${error.message}`);
        }
    }
};
exports.TeamsService = TeamsService;
exports.TeamsService = TeamsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], TeamsService);
//# sourceMappingURL=teams.service.js.map