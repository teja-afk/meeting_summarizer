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
exports.IntegrationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const zoom_service_1 = require("./services/zoom.service");
const teams_service_1 = require("./services/teams.service");
const google_meet_service_1 = require("./services/google-meet.service");
const salesforce_service_1 = require("./services/salesforce.service");
const asana_service_1 = require("./services/asana.service");
const slack_service_1 = require("./services/slack.service");
const connect_integration_dto_1 = require("./dto/connect-integration.dto");
let IntegrationsService = class IntegrationsService {
    constructor(prisma, zoomService, teamsService, googleMeetService, salesforceService, asanaService, slackService) {
        this.prisma = prisma;
        this.zoomService = zoomService;
        this.teamsService = teamsService;
        this.googleMeetService = googleMeetService;
        this.salesforceService = salesforceService;
        this.asanaService = asanaService;
        this.slackService = slackService;
    }
    async getUserIntegrations(userId) {
        const integrations = await this.prisma.userIntegration.findMany({
            where: { userId },
            include: {
                platform: true,
            },
        });
        return integrations.map(integration => ({
            id: integration.id,
            platform: integration.platform.name,
            status: integration.status,
            connectedAt: integration.connectedAt,
            lastSyncAt: integration.lastSyncAt,
            config: integration.config,
        }));
    }
    async connectIntegration(connectDto, userId) {
        const { platform, code, accessToken, config } = connectDto;
        const existingIntegration = await this.prisma.userIntegration.findFirst({
            where: {
                userId,
                platform: {
                    name: platform,
                },
            },
        });
        if (existingIntegration) {
            throw new common_1.BadRequestException(`Integration with ${platform} already exists`);
        }
        let integrationData = {};
        switch (platform) {
            case connect_integration_dto_1.IntegrationPlatform.ZOOM:
                if (accessToken) {
                    integrationData = await this.zoomService.connect(accessToken, userId);
                }
                else {
                    throw new common_1.BadRequestException('Access token required for Zoom integration');
                }
                break;
            case connect_integration_dto_1.IntegrationPlatform.TEAMS:
                if (accessToken) {
                    integrationData = await this.teamsService.connect(accessToken, userId);
                }
                else {
                    throw new common_1.BadRequestException('Access token required for Teams integration');
                }
                break;
            case connect_integration_dto_1.IntegrationPlatform.GOOGLE_MEET:
                if (accessToken) {
                    integrationData = await this.googleMeetService.connect(accessToken, userId);
                }
                else {
                    throw new common_1.BadRequestException('Access token required for Google Meet integration');
                }
                break;
            case connect_integration_dto_1.IntegrationPlatform.SALESFORCE:
                if (accessToken && config?.instanceUrl) {
                    integrationData = await this.salesforceService.connect(accessToken, { instanceUrl: config.instanceUrl }, userId);
                }
                else {
                    throw new common_1.BadRequestException('Access token and instance URL required for Salesforce integration');
                }
                break;
            case connect_integration_dto_1.IntegrationPlatform.ASANA:
                if (accessToken) {
                    integrationData = await this.asanaService.connect(accessToken, userId);
                }
                else {
                    throw new common_1.BadRequestException('Access token required for Asana integration');
                }
                break;
            case connect_integration_dto_1.IntegrationPlatform.SLACK:
                break;
            default:
                throw new common_1.BadRequestException(`Unsupported platform: ${platform}`);
        }
        const integration = await this.prisma.userIntegration.create({
            data: {
                userId,
                platformId: integrationData.platformId,
                status: 'CONNECTED',
                accessToken: integrationData.accessToken,
                refreshToken: integrationData.refreshToken,
                config: integrationData.config || {},
                connectedAt: new Date(),
                lastSyncAt: new Date(),
            },
            include: {
                platform: true,
            },
        });
        return {
            id: integration.id,
            platform: integration.platform.name,
            status: integration.status,
            connectedAt: integration.connectedAt,
            config: integration.config,
        };
    }
    async disconnectIntegration(platform, userId) {
        const integration = await this.prisma.userIntegration.findFirst({
            where: {
                userId,
                platform: {
                    name: platform,
                },
            },
        });
        if (!integration) {
            throw new common_1.NotFoundException(`Integration with ${platform} not found`);
        }
        switch (platform) {
            case connect_integration_dto_1.IntegrationPlatform.ZOOM:
                await this.zoomService.disconnect(integration.accessToken);
                break;
            case connect_integration_dto_1.IntegrationPlatform.TEAMS:
                await this.teamsService.disconnect(integration.accessToken);
                break;
            case connect_integration_dto_1.IntegrationPlatform.GOOGLE_MEET:
                await this.googleMeetService.disconnect(integration.accessToken);
                break;
            case connect_integration_dto_1.IntegrationPlatform.SALESFORCE:
                await this.salesforceService.disconnect(integration.accessToken);
                break;
            case connect_integration_dto_1.IntegrationPlatform.ASANA:
                await this.asanaService.disconnect(integration.accessToken);
                break;
            case connect_integration_dto_1.IntegrationPlatform.SLACK:
                await this.slackService.disconnect(integration.accessToken);
                break;
        }
        await this.prisma.userIntegration.delete({
            where: { id: integration.id },
        });
        return { message: `Integration with ${platform} disconnected successfully` };
    }
    async connectSalesforce(body, userId) {
        return this.salesforceService.connect(body.accessToken, { instanceUrl: body.instanceUrl }, userId);
    }
    async connectAsana(body, userId) {
        return this.asanaService.connect(body.accessToken, userId);
    }
    async connectSlack(body, userId) {
        return this.slackService.connect(body.accessToken, { teamId: body.teamId }, userId);
    }
};
exports.IntegrationsService = IntegrationsService;
exports.IntegrationsService = IntegrationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        zoom_service_1.ZoomService,
        teams_service_1.TeamsService,
        google_meet_service_1.GoogleMeetService,
        salesforce_service_1.SalesforceService,
        asana_service_1.AsanaService,
        slack_service_1.SlackService])
], IntegrationsService);
//# sourceMappingURL=integrations.service.js.map