import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { SharedModule } from '@shared';

// ─── Controllers ───────────────────────────────────────────────────────────
import { AuthController } from './controllers/auth.controller';

// ─── Services ──────────────────────────────────────────────────────────────
import { AuthService } from './services/auth.service';

@Module({
  imports: [
    // ─── Environment Variables ─────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // ─── Shared Library (MongoDB + Repositories) ──────────────────────────
    SharedModule,

    // ─── JWT ──────────────────────────────────────────────────────────────
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN', '7d'),
        },
      }),
    }),
  ],
  controllers: [
    AuthController,
  ],
  providers: [
    AuthService,
  ],
})
export class UserSvcModule {}
