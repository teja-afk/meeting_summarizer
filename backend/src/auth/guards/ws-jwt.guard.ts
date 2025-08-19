import { CanActivate, ExecutionContext } from '@nestjs/common';

export class WsJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // Placeholder guard logic
    return true;
  }
}
