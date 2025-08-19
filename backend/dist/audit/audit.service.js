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
exports.AuditService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AuditService = class AuditService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async logAction(entry) {
        try {
            console.log('AUDIT LOG:', {
                ...entry,
                timestamp: new Date(),
            });
            await this.prisma.$executeRaw `
        INSERT INTO audit_logs (user_id, action, resource, resource_id, metadata, ip_address, user_agent, timestamp)
        VALUES (${entry.userId}, ${entry.action}, ${entry.resource}, ${entry.resourceId || null}, ${JSON.stringify(entry.metadata || {})}, ${entry.ipAddress || null}, ${entry.userAgent || null}, ${new Date()})
      `;
        }
        catch (error) {
            console.error('Failed to log audit entry:', error);
        }
    }
    async getAuditLogs(filters) {
        try {
            return {
                logs: [
                    {
                        id: '1',
                        userId: filters.userId || 'user-123',
                        action: 'CREATE',
                        resource: 'meeting',
                        resourceId: 'meeting-456',
                        metadata: { title: 'Team Sync' },
                        ipAddress: '192.168.1.1',
                        userAgent: 'Mozilla/5.0...',
                        timestamp: new Date(),
                    },
                ],
                total: 1,
                page: 1,
                pageSize: filters.limit || 50,
            };
        }
        catch (error) {
            console.error('Failed to get audit logs:', error);
            return { logs: [], total: 0, page: 1, pageSize: 50 };
        }
    }
    async exportAuditLogs(filters) {
        try {
            const logs = await this.getAuditLogs(filters);
            if (filters.format === 'csv') {
                return this.convertToCSV(logs.logs);
            }
            return JSON.stringify(logs.logs, null, 2);
        }
        catch (error) {
            console.error('Failed to export audit logs:', error);
            throw error;
        }
    }
    convertToCSV(logs) {
        if (logs.length === 0)
            return '';
        const headers = Object.keys(logs[0]).join(',');
        const rows = logs.map(log => Object.values(log).map(value => typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value).join(','));
        return [headers, ...rows].join('\n');
    }
    async auditMeetingAction(userId, action, meetingId, metadata, request) {
        await this.logAction({
            userId,
            action,
            resource: 'meeting',
            resourceId: meetingId,
            metadata,
            ipAddress: request?.ip,
            userAgent: request?.get('User-Agent'),
        });
    }
    async auditUserAction(userId, action, targetUserId, metadata, request) {
        await this.logAction({
            userId,
            action,
            resource: 'user',
            resourceId: targetUserId,
            metadata,
            ipAddress: request?.ip,
            userAgent: request?.get('User-Agent'),
        });
    }
    async auditAuthAction(userId, action, metadata, request) {
        await this.logAction({
            userId,
            action,
            resource: 'auth',
            metadata,
            ipAddress: request?.ip,
            userAgent: request?.get('User-Agent'),
        });
    }
    async auditIntegrationAction(userId, action, integrationId, metadata, request) {
        await this.logAction({
            userId,
            action,
            resource: 'integration',
            resourceId: integrationId,
            metadata,
            ipAddress: request?.ip,
            userAgent: request?.get('User-Agent'),
        });
    }
    async auditFileAction(userId, action, fileId, metadata, request) {
        await this.logAction({
            userId,
            action,
            resource: 'file',
            resourceId: fileId,
            metadata,
            ipAddress: request?.ip,
            userAgent: request?.get('User-Agent'),
        });
    }
};
exports.AuditService = AuditService;
exports.AuditService = AuditService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditService);
//# sourceMappingURL=audit.service.js.map