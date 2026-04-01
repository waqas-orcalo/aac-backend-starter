import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SharedModule } from '@shared';

// ─── Controllers ───────────────────────────────────────────────────────────
import { CourseController } from './controllers/course.controller';

// ─── Services ──────────────────────────────────────────────────────────────
import { CourseService } from './services/course.service';

@Module({
  imports: [
    // ─── Environment Variables ─────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // ─── Shared Library (MongoDB + Repositories) ──────────────────────────
    SharedModule,
  ],
  controllers: [
    CourseController,
  ],
  providers: [
    CourseService,
  ],
})
export class CourseSvcModule {}
