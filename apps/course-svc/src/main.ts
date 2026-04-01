import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { CourseSvcModule } from './app/course-svc.module';
import { RMQ_QUEUES } from '@shared/constants';

async function bootstrap() {
  const logger = new Logger('CourseSvc');

  // Create a temporary app to access ConfigService before wiring transport
  const appContext = await NestFactory.createApplicationContext(CourseSvcModule);
  const configService = appContext.get(ConfigService);
  const rabbitmqUrl = configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672');
  await appContext.close();

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CourseSvcModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [rabbitmqUrl],
        queue: RMQ_QUEUES.COURSE_SVC,
        queueOptions: { durable: true },
        noAck: false,
        prefetchCount: 10,
      },
    },
  );

  // ─── Global Validation Pipe ────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  await app.listen();
  logger.log(`🎯 Course-Svc microservice is listening on queue: ${RMQ_QUEUES.COURSE_SVC}`);
}

bootstrap();
