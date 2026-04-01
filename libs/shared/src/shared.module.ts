import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

// ─── Schemas ───────────────────────────────────────────────────────────────
import { User, UserSchema } from './schema/user-account/user.schema';
import { Course, CourseSchema } from './schema/course/course.schema';

// ─── Repositories ──────────────────────────────────────────────────────────
import { UserRepository } from './repositories/user.repository';
import { CourseRepository } from './repositories/course.repository';

// ─── Services ──────────────────────────────────────────────────────────────
import { S3Service } from './services/s3.service';

// ─── Config ────────────────────────────────────────────────────────────────
import { mongoConfig } from './config/mongo.config';

@Global()
@Module({
  imports: [
    // ─── Environment Variables ─────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // ─── MongoDB ───────────────────────────────────────────────────────────
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: mongoConfig,
    }),

    // ─── Mongoose Models ───────────────────────────────────────────────────
    MongooseModule.forFeature([
      { name: User.name,   schema: UserSchema },
      { name: Course.name, schema: CourseSchema },
    ]),
  ],
  providers: [
    // ─── Repositories ──────────────────────────────────────────────────────
    UserRepository,
    CourseRepository,

    // ─── Services ──────────────────────────────────────────────────────────
    S3Service,
  ],
  exports: [
    // ─── Repositories ──────────────────────────────────────────────────────
    UserRepository,
    CourseRepository,

    // ─── Services ──────────────────────────────────────────────────────────
    S3Service,
  ],
})
export class SharedModule {}
