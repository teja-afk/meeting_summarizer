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
exports.SalesforceService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const axios_1 = require("axios");
let SalesforceService = class SalesforceService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
    }
    async connect(accessToken, config, userId) {
        try {
            const userInfo = await this.getUserInfo(accessToken, config.instanceUrl);
            const platform = await this.prisma.platform.findUnique({
                where: { name: 'salesforce' }
            });
            if (!platform) {
                throw new common_1.BadRequestException('Salesforce platform not configured');
            }
            return {
                platformId: platform.id,
                accessToken,
                refreshToken: config.refreshToken,
                config: {
                    instanceUrl: config.instanceUrl,
                    organizationId: userInfo.organization_id,
                    userId: userInfo.user_id,
                    username: userInfo.username,
                    displayName: userInfo.display_name,
                },
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to connect to Salesforce: ${error.message}`);
        }
    }
    async disconnect(accessToken) {
        try {
            await axios_1.default.post('https://login.salesforce.com/services/oauth2/revoke', `token=${accessToken}`, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
        }
        catch (error) {
            console.error('Error revoking Salesforce token:', error.message);
        }
    }
    async getUserInfo(accessToken, instanceUrl) {
        const response = await axios_1.default.get(`${instanceUrl}/services/oauth2/userinfo`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        return response.data;
    }
    async createActivity(accessToken, instanceUrl, meetingData) {
        try {
            const activity = {
                Subject: meetingData.subject,
                Description: meetingData.description,
                ActivityDate: meetingData.startTime,
                Type: 'Meeting',
                Status: 'Completed',
                WhatId: meetingData.relatedToId,
            };
            const response = await axios_1.default.post(`${instanceUrl}/services/data/v57.0/sobjects/Task`, activity, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to create Salesforce activity: ${error.message}`);
        }
    }
    async updateOpportunity(accessToken, instanceUrl, opportunityId, updates) {
        try {
            const response = await axios_1.default.patch(`${instanceUrl}/services/data/v57.0/sobjects/Opportunity/${opportunityId}`, updates, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to update Salesforce opportunity: ${error.message}`);
        }
    }
    async searchContacts(accessToken, instanceUrl, searchQuery) {
        try {
            const soql = `SELECT Id, Name, Email, Phone, Account.Id, Account.Name FROM Contact WHERE Email LIKE '%${searchQuery}%' OR Name LIKE '%${searchQuery}%' LIMIT 10`;
            const response = await axios_1.default.get(`${instanceUrl}/services/data/v57.0/query?q=${encodeURIComponent(soql)}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.records;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to search Salesforce contacts: ${error.message}`);
        }
    }
    async getOpportunities(accessToken, instanceUrl, contactId) {
        try {
            let soql = `SELECT Id, Name, StageName, Amount, CloseDate, Account.Id, Account.Name FROM Opportunity`;
            if (contactId) {
                soql += ` WHERE AccountId IN (SELECT AccountId FROM Contact WHERE Id = '${contactId}')`;
            }
            soql += ` ORDER BY LastModifiedDate DESC LIMIT 20`;
            const response = await axios_1.default.get(`${instanceUrl}/services/data/v57.0/query?q=${encodeURIComponent(soql)}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.records;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Salesforce opportunities: ${error.message}`);
        }
    }
    async createContact(accessToken, instanceUrl, contactData) {
        try {
            const contact = {
                FirstName: contactData.firstName,
                LastName: contactData.lastName,
                Email: contactData.email,
                Phone: contactData.phone,
                AccountId: contactData.accountId,
            };
            const response = await axios_1.default.post(`${instanceUrl}/services/data/v57.0/sobjects/Contact`, contact, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to create Salesforce contact: ${error.message}`);
        }
    }
    async syncMeetingWithSalesforce(userId, meetingId, meetingData) {
        try {
            const integration = await this.prisma.userIntegration.findFirst({
                where: {
                    userId,
                    platform: {
                        name: 'salesforce',
                    },
                    status: 'CONNECTED',
                },
                include: {
                    platform: true,
                },
            });
            if (!integration) {
                throw new common_1.BadRequestException('Salesforce integration not found');
            }
            const { accessToken, config } = integration;
            const salesforceConfig = config;
            const instanceUrl = salesforceConfig.instanceUrl;
            const activity = await this.createActivity(accessToken, instanceUrl, {
                subject: meetingData.title,
                description: `${meetingData.summary}\n\nAction Items:\n${meetingData.actionItems.map(item => `- ${item.description}`).join('\n')}`,
                startTime: meetingData.startTime,
                endTime: meetingData.endTime,
                attendees: meetingData.participants,
            });
            await this.prisma.meeting.update({
                where: { id: meetingId },
                data: {
                    insights: {
                        ...meetingData,
                        salesforceActivityId: activity.id,
                    },
                },
            });
            return {
                success: true,
                salesforceActivityId: activity.id,
            };
        }
        catch (error) {
            console.error('Error syncing meeting with Salesforce:', error);
            return {
                success: false,
                error: error.message,
            };
        }
    }
    async refreshAccessToken(refreshToken, instanceUrl) {
        try {
            const clientId = this.configService.get('SALESFORCE_CLIENT_ID');
            const clientSecret = this.configService.get('SALESFORCE_CLIENT_SECRET');
            const response = await axios_1.default.post(`${instanceUrl}/services/oauth2/token`, `grant_type=refresh_token&refresh_token=${refreshToken}&client_id=${clientId}&client_secret=${clientSecret}`, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to refresh Salesforce token: ${error.message}`);
        }
    }
};
exports.SalesforceService = SalesforceService;
exports.SalesforceService = SalesforceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], SalesforceService);
//# sourceMappingURL=salesforce.service.js.map