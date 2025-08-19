import { Request as ExpressRequest } from 'express';
import { IntegrationsService } from './integrations.service';
import { ConnectIntegrationDto } from './dto/connect-integration.dto';
export declare class IntegrationsController {
    private readonly integrationsService;
    constructor(integrationsService: IntegrationsService);
    getUserIntegrations(req: ExpressRequest & {
        user: any;
    }): Promise<{
        id: string;
        platform: string;
        status: import(".prisma/client").$Enums.IntegrationStatus;
        connectedAt: Date;
        lastSyncAt: Date;
        config: import("@prisma/client/runtime/library").JsonValue;
    }[]>;
    connectIntegration(connectDto: ConnectIntegrationDto, req: ExpressRequest & {
        user: any;
    }): Promise<{
        id: string;
        platform: string;
        status: import(".prisma/client").$Enums.IntegrationStatus;
        connectedAt: Date;
        config: import("@prisma/client/runtime/library").JsonValue;
    }>;
    disconnectIntegration(platform: string, req: ExpressRequest & {
        user: any;
    }): Promise<{
        message: string;
    }>;
    connectSalesforce(body: {
        accessToken: string;
        instanceUrl: string;
    }, req: ExpressRequest & {
        user: any;
    }): Promise<any>;
    connectAsana(body: {
        accessToken: string;
    }, req: ExpressRequest & {
        user: any;
    }): Promise<any>;
    connectSlack(body: {
        accessToken: string;
        teamId: string;
    }, req: ExpressRequest & {
        user: any;
    }): Promise<any>;
}
