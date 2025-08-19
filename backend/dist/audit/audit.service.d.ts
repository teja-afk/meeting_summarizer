import { PrismaService } from '../prisma/prisma.service';
export interface AuditLogEntry {
    userId: string;
    action: string;
    resource: string;
    resourceId?: string;
    metadata?: any;
    ipAddress?: string;
    userAgent?: string;
    timestamp: Date;
}
export declare class AuditService {
    private prisma;
    constructor(prisma: PrismaService);
    logAction(entry: Omit<AuditLogEntry, 'timestamp'>): Promise<void>;
    getAuditLogs(filters: {
        userId?: string;
        action?: string;
        resource?: string;
        startDate?: Date;
        endDate?: Date;
        limit?: number;
        offset?: number;
    }): Promise<{
        logs: {
            id: string;
            userId: string;
            action: string;
            resource: string;
            resourceId: string;
            metadata: {
                title: string;
            };
            ipAddress: string;
            userAgent: string;
            timestamp: Date;
        }[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    exportAuditLogs(filters: {
        userId?: string;
        startDate?: Date;
        endDate?: Date;
        format?: 'csv' | 'json';
    }): Promise<string>;
    private convertToCSV;
    auditMeetingAction(userId: string, action: string, meetingId: string, metadata?: any, request?: any): Promise<void>;
    auditUserAction(userId: string, action: string, targetUserId?: string, metadata?: any, request?: any): Promise<void>;
    auditAuthAction(userId: string, action: string, metadata?: any, request?: any): Promise<void>;
    auditIntegrationAction(userId: string, action: string, integrationId: string, metadata?: any, request?: any): Promise<void>;
    auditFileAction(userId: string, action: string, fileId: string, metadata?: any, request?: any): Promise<void>;
}
