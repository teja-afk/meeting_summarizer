import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: string[]) => (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => void;
export declare class RbacGuard implements CanActivate {
    private reflector;
    private prisma;
    constructor(reflector: Reflector, prisma: PrismaService);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private getUserPermissions;
}
export declare const RequirePermission: (permission: string) => (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
