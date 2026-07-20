import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../../prisma/prisma.service';
import { PERMISSIONS_KEY } from '../decorators/require-permission.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<{ module: string; action: string }[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required || required.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      throw new ForbiddenException('No authenticated user');
    }

    const userRecord = await this.prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!userRecord) {
      throw new ForbiddenException('User not found');
    }

    const roleRecord = await this.prisma.role.findUnique({
      where: { name: userRecord.role },
      include: {
        permissions: {
          include: { permission: true },
        },
      },
    });

    const userPermissions = roleRecord?.permissions.map(
      (rp) => `${rp.permission.module}:${rp.permission.action}`,
    ) || [];

    const hasAll = required.every((req) =>
      userPermissions.includes(`${req.module}:${req.action}`) ||
      userPermissions.includes(`${req.module}:manage`),
    );

    if (!hasAll) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
