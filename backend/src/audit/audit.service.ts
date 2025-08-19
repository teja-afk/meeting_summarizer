import { Injectable } from '@nestjs/common';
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

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async logAction(entry: Omit<AuditLogEntry, 'timestamp'>): Promise<void> {
    try {
      // In a production environment, you might want to store audit logs
      // in a separate database or external service for security
      console.log('AUDIT LOG:', {
        ...entry,
        timestamp: new Date(),
      });

      // For demo purposes, we'll store in the main database
      // In production, consider using a separate audit database
      await this.prisma.$executeRaw`
        INSERT INTO audit_logs (user_id, action, resource, resource_id, metadata, ip_address, user_agent, timestamp)
        VALUES (${entry.userId}, ${entry.action}, ${entry.resource}, ${entry.resourceId || null}, ${JSON.stringify(entry.metadata || {})}, ${entry.ipAddress || null}, ${entry.userAgent || null}, ${new Date()})
      `;
    } catch (error) {
      // Don't throw errors for audit logging failures
      // but ensure they're logged for monitoring
      console.error('Failed to log audit entry:', error);
    }
  }

  async getAuditLogs(filters: {
    userId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }) {
    try {
      // This would be implemented with proper database queries
      // For now, return mock data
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
    } catch (error) {
      console.error('Failed to get audit logs:', error);
      return { logs: [], total: 0, page: 1, pageSize: 50 };
    }
  }

  async exportAuditLogs(filters: {
    userId?: string;
    startDate?: Date;
    endDate?: Date;
    format?: 'csv' | 'json';
  }) {
    try {
      const logs = await this.getAuditLogs(filters);
      
      if (filters.format === 'csv') {
        return this.convertToCSV(logs.logs);
      }
      
      return JSON.stringify(logs.logs, null, 2);
    } catch (error) {
      console.error('Failed to export audit logs:', error);
      throw error;
    }
  }

  private convertToCSV(logs: any[]): string {
    if (logs.length === 0) return '';

    const headers = Object.keys(logs[0]).join(',');
    const rows = logs.map(log => 
      Object.values(log).map(value => 
        typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
      ).join(',')
    );

    return [headers, ...rows].join('\n');
  }

  // Specific audit methods for common actions
  async auditMeetingAction(
    userId: string,
    action: string,
    meetingId: string,
    metadata?: any,
    request?: any
  ) {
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

  async auditUserAction(
    userId: string,
    action: string,
    targetUserId?: string,
    metadata?: any,
    request?: any
  ) {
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

  async auditAuthAction(
    userId: string,
    action: string,
    metadata?: any,
    request?: any
  ) {
    await this.logAction({
      userId,
      action,
      resource: 'auth',
      metadata,
      ipAddress: request?.ip,
      userAgent: request?.get('User-Agent'),
    });
  }

  async auditIntegrationAction(
    userId: string,
    action: string,
    integrationId: string,
    metadata?: any,
    request?: any
  ) {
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

  async auditFileAction(
    userId: string,
    action: string,
    fileId: string,
    metadata?: any,
    request?: any
  ) {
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
}
