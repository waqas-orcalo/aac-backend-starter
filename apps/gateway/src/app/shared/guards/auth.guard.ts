// AuthGuard is not active — no protected routes exist yet.
// When adding protected endpoints, restore this guard and add
// RMQ_MESSAGES.AUTH.VERIFY_TOKEN to rmq-messages.ts, then
// re-register { provide: APP_GUARD, useClass: AuthGuard } in gateway.module.ts.

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    return true;
  }
}
