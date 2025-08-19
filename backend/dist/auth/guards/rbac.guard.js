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
exports.RequirePermission = exports.RbacGuard = exports.Roles = exports.ROLES_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const prisma_service_1 = require("../../prisma/prisma.service");
exports.ROLES_KEY = 'roles';
const Roles = (...roles) => {
    return (target, propertyKey, descriptor) => {
        Reflect.defineMetadata(exports.ROLES_KEY, roles, target, propertyKey);
    };
};
exports.Roles = Roles;
let RbacGuard = class RbacGuard {
    constructor(reflector, prisma) {
        this.reflector = reflector;
        this.prisma = prisma;
    }
    async canActivate(context) {
        const requiredRoles = this.reflector.getAllAndOverride(exports.ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredRoles) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('User not authenticated');
        }
        const hasRole = requiredRoles.some(role => user.role === role);
        if (!hasRole) {
            throw new common_1.ForbiddenException(`Access denied. Required roles: ${requiredRoles.join(', ')}`);
        }
        const permissions = await this.getUserPermissions(user.id);
        request.permissions = permissions;
        return true;
    }
    async getUserPermissions(userId) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                select: { role: true },
            });
            if (!user) {
                return [];
            }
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
        }
        catch (error) {
            console.error('Error getting user permissions:', error);
            return [];
        }
    }
};
exports.RbacGuard = RbacGuard;
exports.RbacGuard = RbacGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        prisma_service_1.PrismaService])
], RbacGuard);
const RequirePermission = (permission) => {
    return (target, propertyKey, descriptor) => {
        const originalMethod = descriptor.value;
        descriptor.value = function (...args) {
            const request = this.request || args[0];
            const permissions = request.permissions || [];
            if (!permissions.includes(permission)) {
                throw new common_1.ForbiddenException(`Permission required: ${permission}`);
            }
            return originalMethod.apply(this, args);
        };
        return descriptor;
    };
};
exports.RequirePermission = RequirePermission;
//# sourceMappingURL=rbac.guard.js.map