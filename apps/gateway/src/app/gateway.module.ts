import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { APP_FILTER } from '@nestjs/core';
import { RMQ_QUEUES } from '@shared/constants';

// ─── Controllers ───────────────────────────────────────────────────────────
import { AuthController } from './controllers/auth.controller';
import { CourseController } from './controllers/course.controller';

// ─── Filters ───────────────────────────────────────────────────────────────
import { AllExceptionsFilter } from './shared/filters/rpc-exception.filter';

@Module({
  imports: [
    // ─── Environment Variables ─────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // ─── RabbitMQ Clients ─────────────────────────────────────────────────
    ClientsModule.registerAsync([
      {
        name: RMQ_QUEUES.USER_SVC,
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
            queue: RMQ_QUEUES.USER_SVC,
            queueOptions: { durable: true },
          },
        }),
      },
      {
        name: RMQ_QUEUES.COURSE_SVC,
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
            queue: RMQ_QUEUES.COURSE_SVC,
            queueOptions: { durable: true },
          },
        }),
      },
    ]),
  ],
  controllers: [
    AuthController,
    CourseController,
  ],
  providers: [
    // ─── Global Exception Filter ───────────────────────────────────────────
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class GatewayModule {}
