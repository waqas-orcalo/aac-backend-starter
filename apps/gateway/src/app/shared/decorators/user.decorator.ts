import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extract the authenticated user (or a specific field) from the request.
 *
 * @example
 * // Get entire user object
 * @CurrentUser() user: UserDocument
 *
 * // Get only the _id field
 * @CurrentUser('_id') userId: string
 */
export const CurrentUser = createParamDecorator(
  (field: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return field ? user?.[field] : user;
  },
);
