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
exports.GoogleMeetService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const axios_1 = require("axios");
let GoogleMeetService = class GoogleMeetService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.baseUrl = 'https://www.googleapis.com';
        this.calendarApiUrl = 'https://www.googleapis.com/calendar/v3';
    }
    async connect(accessToken, userId) {
        try {
            const userInfo = await this.getUserInfo(accessToken);
            const calendarInfo = await this.getPrimaryCalendar(accessToken);
            const platform = await this.prisma.platform.findUnique({
                where: { name: 'google' }
            });
            if (!platform) {
                throw new common_1.BadRequestException('Google platform not configured');
            }
            return {
                platformId: platform.id,
                accessToken,
                refreshToken: null,
                config: {
                    userId: userInfo.id,
                    userEmail: userInfo.email,
                    userName: userInfo.name,
                    userPicture: userInfo.picture,
                    calendarId: calendarInfo.id,
                    timezone: calendarInfo.timeZone,
                },
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to connect to Google: ${error.message}`);
        }
    }
    async disconnect(accessToken) {
        try {
            await axios_1.default.post('https://oauth2.googleapis.com/revoke', {
                token: accessToken,
            });
            console.log('Google token revoked successfully');
        }
        catch (error) {
            console.error('Error revoking Google token:', error.message);
        }
    }
    async getUserInfo(accessToken) {
        const response = await axios_1.default.get(`${this.baseUrl}/oauth2/v2/userinfo`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        return response.data;
    }
    async getPrimaryCalendar(accessToken) {
        const response = await axios_1.default.get(`${this.calendarApiUrl}/users/me/calendarList/primary`, {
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
            const response = await axios_1.default.get(`${this.calendarApiUrl}/calendars/primary/events`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                params: {
                    timeMin,
                    timeMax,
                    maxResults,
                    singleEvents: true,
                    orderBy: 'startTime',
                    conferenceDataVersion: 1,
                },
            });
            return response.data.items.filter((event) => event.conferenceData?.entryPoints?.some((ep) => ep.entryPointType === 'video') ||
                event.hangoutLink ||
                event.meetLink);
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get upcoming meetings: ${error.message}`);
        }
    }
    async getMeetingDetails(accessToken, eventId) {
        try {
            const response = await axios_1.default.get(`${this.calendarApiUrl}/calendars/primary/events/${eventId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                params: {
                    conferenceDataVersion: 1,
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
                summary: meetingData.summary,
                description: meetingData.description,
                start: {
                    dateTime: meetingData.startTime,
                    timeZone: meetingData.timezone || 'UTC',
                },
                end: {
                    dateTime: meetingData.endTime,
                    timeZone: meetingData.timezone || 'UTC',
                },
                attendees: meetingData.attendees?.map(email => ({ email })),
                conferenceData: {
                    createRequest: {
                        requestId: `meeting-${Date.now()}`,
                        conferenceSolutionKey: {
                            type: 'hangoutsMeet',
                        },
                    },
                },
            };
            const response = await axios_1.default.post(`${this.calendarApiUrl}/calendars/primary/events`, event, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                params: {
                    conferenceDataVersion: 1,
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
            if (updates.summary)
                event.summary = updates.summary;
            if (updates.description)
                event.description = updates.description;
            if (updates.startTime)
                event.start = { dateTime: updates.startTime };
            if (updates.endTime)
                event.end = { dateTime: updates.endTime };
            if (updates.attendees)
                event.attendees = updates.attendees.map(email => ({ email }));
            const response = await axios_1.default.patch(`${this.calendarApiUrl}/calendars/primary/events/${eventId}`, event, {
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
            await axios_1.default.delete(`${this.calendarApiUrl}/calendars/primary/events/${eventId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to delete meeting: ${error.message}`);
        }
    }
    async getMeetingParticipants(accessToken, eventId) {
        try {
            const event = await this.getMeetingDetails(accessToken, eventId);
            return event.attendees || [];
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get meeting participants: ${error.message}`);
        }
    }
    async syncMeetingWithDatabase(userId, googleEventId, meetingData) {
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
    async getCalendarList(accessToken) {
        try {
            const response = await axios_1.default.get(`${this.calendarApiUrl}/users/me/calendarList`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.items;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get calendar list: ${error.message}`);
        }
    }
    async getFreeBusy(accessToken, timeMin, timeMax, items) {
        try {
            const response = await axios_1.default.post(`${this.calendarApiUrl}/freeBusy`, {
                timeMin,
                timeMax,
                items,
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get free/busy information: ${error.message}`);
        }
    }
};
exports.GoogleMeetService = GoogleMeetService;
exports.GoogleMeetService = GoogleMeetService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], GoogleMeetService);
//# sourceMappingURL=google-meet.service.js.map