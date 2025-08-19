import { PrismaService } from '../prisma/prisma.service';
import { ZoomService } from './services/zoom.service';
import { TeamsService } from './services/teams.service';
import { GoogleMeetService } from './services/google-meet.service';
import { SalesforceService } from './services/salesforce.service';
import { AsanaService } from './services/asana.service';
import { SlackService } from './services/slack.service';
import { ConnectIntegrationDto } from './dto/connect-integration.dto';
export declare class IntegrationsService {
    private prisma;
    private zoomService;
    private teamsService;
    private googleMeetService;
    private salesforceService;
    private asanaService;
    private slackService;
    constructor(prisma: PrismaService, zoomService: ZoomService, teamsService: TeamsService, googleMeetService: GoogleMeetService, salesforceService: SalesforceService, asanaService: AsanaService, slackService: SlackService);
    getUserIntegrations(userId: string): Promise<{
        id: string;
        platform: string;
        status: import(".prisma/client").$Enums.IntegrationStatus;
        connectedAt: Date;
        lastSyncAt: Date;
        config: import("@prisma/client/runtime/library").JsonValue;
    }[]>;
    connectIntegration(connectDto: ConnectIntegrationDto, userId: string): Promise<{
        id: string;
        platform: string;
        status: import(".prisma/client").$Enums.IntegrationStatus;
        connectedAt: Date;
        config: import("@prisma/client/runtime/library").JsonValue;
    }>;
    disconnectIntegration(platform: string, userId: string): Promise<{
        message: string;
    }>;
    connectSalesforce(body: {
        accessToken: string;
        instanceUrl: string;
    }, userId: string): Promise<any>;
    connectAsana(body: {
        accessToken: string;
    }, userId: string): Promise<any>;
    connectSlack(body: {
        accessToken: string;
        teamId: string;
    }, userId: string): Promise<any>;
}
