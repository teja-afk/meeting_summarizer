import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
interface SalesforceConfig {
    instanceUrl: string;
    refreshToken?: string;
}
interface SalesforceContact {
    Id: string;
    Name: string;
    Email: string;
    Phone?: string;
    Account?: {
        Id: string;
        Name: string;
    };
}
interface SalesforceOpportunity {
    Id: string;
    Name: string;
    StageName: string;
    Amount: number;
    CloseDate: string;
    Account: {
        Id: string;
        Name: string;
    };
}
export declare class SalesforceService {
    private configService;
    private prisma;
    constructor(configService: ConfigService, prisma: PrismaService);
    connect(accessToken: string, config: SalesforceConfig, userId: string): Promise<any>;
    disconnect(accessToken: string): Promise<void>;
    private getUserInfo;
    createActivity(accessToken: string, instanceUrl: string, meetingData: {
        subject: string;
        description: string;
        startTime: string;
        endTime: string;
        attendees: string[];
        relatedToId?: string;
    }): Promise<any>;
    updateOpportunity(accessToken: string, instanceUrl: string, opportunityId: string, updates: {
        stageName?: string;
        amount?: number;
        closeDate?: string;
        description?: string;
    }): Promise<any>;
    searchContacts(accessToken: string, instanceUrl: string, searchQuery: string): Promise<SalesforceContact[]>;
    getOpportunities(accessToken: string, instanceUrl: string, contactId?: string): Promise<SalesforceOpportunity[]>;
    createContact(accessToken: string, instanceUrl: string, contactData: {
        firstName: string;
        lastName: string;
        email: string;
        phone?: string;
        accountId?: string;
    }): Promise<any>;
    syncMeetingWithSalesforce(userId: string, meetingId: string, meetingData: {
        title: string;
        summary: string;
        actionItems: any[];
        participants: string[];
        startTime: string;
        endTime: string;
    }): Promise<{
        success: boolean;
        salesforceActivityId: any;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        salesforceActivityId?: undefined;
    }>;
    refreshAccessToken(refreshToken: string, instanceUrl: string): Promise<any>;
}
export {};
