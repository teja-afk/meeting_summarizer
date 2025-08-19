import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => {
  return (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => {
    Reflect.defineMetadata(ROLES_KEY, roles, target, propertyKey);
  };
};

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true; // No roles required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Check if user has any of the required roles
    const hasRole = requiredRoles.some(role => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException(`Access denied. Required roles: ${requiredRoles.join(', ')}`);
    }

    // Additional permission checks can be added here
    // For example, checking if user has permission to access specific resources
    const permissions = await this.getUserPermissions(user.id);
    
    // Store permissions in request for use in controllers
    request.permissions = permissions;

    return true;
  }

  private async getUserPermissions(userId: string): Promise<string[]> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      if (!user) {
        return [];
      }

      // Define role-based permissions
      const rolePermissions = {
        USER: [
          'meetings:read',
          'meetings:create',
          'meetings:update:own',
          'files:read:own',
          'files:create',
          'actionItems:read:own',
          'actionItems:create',
          'actionItems:update:own',
        ],
        ADMIN: [
          'meetings:read:all',
          'meetings:create',
          'meetings:update:all',
          'meetings:delete:all',
          'files:read:all',
          'files:create',
          'files:delete:all',
          'users:read:all',
          'users:update:all',
          'actionItems:read:all',
          'actionItems:update:all',
          'analytics:read:all',
          'integrations:manage:all',
        ],
        ENTERPRISE_ADMIN: [
          'meetings:read:all',
          'meetings:create',
          'meetings:update:all',
          'meetings:delete:all',
          'files:read:all',
          'files:create',
          'files:delete:all',
          'users:read:all',
          'users:create',
          'users:update:all',
          'users:delete:all',
          'actionItems:read:all',
          'actionItems:update:all',
          'analytics:read:all',
          'integrations:manage:all',
          'security:audit',
          'security:configure',
          'billing:manage',
        ],
      };

      return rolePermissions[user.role] || [];
    } catch (error) {
      console.error('Error getting user permissions:', error);
      return [];
    }
  }
}

// Helper decorator to check specific permissions
export const RequirePermission = (permission: string) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args: any[]) {
      const request = this.request || args[0]; // Assumes request is passed as first argument
      const permissions = request.permissions || [];

      if (!permissions.includes(permission)) {
        throw new ForbiddenException(`Permission required: ${permission}`);
      }

      return originalMethod.apply(this, args);
    };

    return descriptor;
  };
};

