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
exports.SlackService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const axios_1 = require("axios");
let SlackService = class SlackService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.baseUrl = 'https://slack.com/api';
    }
    async connect(accessToken, config, userId) {
        try {
            const userInfo = await this.getUserInfo(accessToken);
            const teamInfo = await this.getTeamInfo(accessToken);
            const platform = await this.prisma.platform.findUnique({
                where: { name: 'slack' }
            });
            if (!platform) {
                throw new common_1.BadRequestException('Slack platform not configured');
            }
            return {
                platformId: platform.id,
                accessToken,
                refreshToken: null,
                config: {
                    teamId: teamInfo.team.id,
                    teamName: teamInfo.team.name,
                    userId: userInfo.user.id,
                    userName: userInfo.user.name,
                },
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to connect to Slack: ${error.message}`);
        }
    }
    async disconnect(accessToken) {
        try {
            await axios_1.default.post(`${this.baseUrl}/auth.revoke`, null, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
        }
        catch (error) {
            console.error('Error revoking Slack token:', error.message);
        }
    }
    async getUserInfo(accessToken) {
        const response = await axios_1.default.get(`${this.baseUrl}/auth.test`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        if (!response.data.ok) {
            throw new Error(response.data.error);
        }
        return response.data;
    }
    async getTeamInfo(accessToken) {
        const response = await axios_1.default.get(`${this.baseUrl}/team.info`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        if (!response.data.ok) {
            throw new Error(response.data.error);
        }
        return response.data;
    }
    async sendMessage(accessToken, channelId, message) {
        try {
            const response = await axios_1.default.post(`${this.baseUrl}/chat.postMessage`, {
                channel: channelId,
                ...message
            }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            if (!response.data.ok) {
                throw new Error(response.data.error);
            }
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to send Slack message: ${error.message}`);
        }
    }
    async syncMeetingWithSlack(userId, meetingId, meetingData) {
        try {
            const integration = await this.prisma.userIntegration.findFirst({
                where: {
                    userId,
                    platform: { name: 'slack' },
                    status: 'CONNECTED',
                },
            });
            if (!integration) {
                throw new common_1.BadRequestException('Slack integration not found');
            }
            const { accessToken } = integration;
            const message = {
                text: `Meeting Summary: ${meetingData.title}`,
                blocks: [
                    {
                        type: 'header',
                        text: {
                            type: 'plain_text',
                            text: `📋 ${meetingData.title}`,
                        },
                    },
                    {
                        type: 'section',
                        text: {
                            type: 'mrkdwn',
                            text: `*Summary:*\n${meetingData.summary}`,
                        },
                    },
                ],
            };
            const result = await this.sendMessage(accessToken, 'general', message);
            return {
                success: true,
                slackMessageId: result.ts,
            };
        }
        catch (error) {
            return {
                success: false,
                error: error.message,
            };
        }
    }
};
exports.SlackService = SlackService;
exports.SlackService = SlackService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], SlackService);
//# sourceMappingURL=slack.service.js.map