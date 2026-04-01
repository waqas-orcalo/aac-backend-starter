import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import {
  CourseRepository,
  CreateCourseDto,
  UpdateCourseDto,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
} from '@shared';

@Injectable()
export class CourseService {
  private readonly logger = new Logger(CourseService.name);

  constructor(private readonly courseRepository: CourseRepository) {}

  // ─────────────────────────────────────────────
  //  Create
  // ─────────────────────────────────────────────
  async create(dto: CreateCourseDto) {
    try {
      const course = await this.courseRepository.create(dto as any);
      return {
        success: true,
        message: SUCCESS_MESSAGES.COURSE_CREATED,
        data: course,
      };
    } catch (err) {
      this.logger.error('create course error', err);
      throw new RpcException(err);
    }
  }

  // ─────────────────────────────────────────────
  //  Find All (optionally filter by instructor)
  // ─────────────────────────────────────────────
  async findAll(instructorId?: string) {
    try {
      const courses = instructorId
        ? await this.courseRepository.findByInstructor(instructorId)
        : await this.courseRepository.find({ isDeleted: { $ne: true } });

      return {
        success: true,
        message: SUCCESS_MESSAGES.COURSES_FETCHED,
        data: courses,
      };
    } catch (err) {
      this.logger.error('findAll courses error', err);
      throw new RpcException(err);
    }
  }

  // ─────────────────────────────────────────────
  //  Find One
  // ─────────────────────────────────────────────
  async findOne(id: string) {
    try {
      const course = await this.courseRepository.findById(id);
      if (!course) {
        throw new NotFoundException(ERROR_MESSAGES.COURSE_NOT_FOUND);
      }
      return {
        success: true,
        message: SUCCESS_MESSAGES.COURSE_FETCHED,
        data: course,
      };
    } catch (err) {
      this.logger.error('findOne course error', err);
      throw new RpcException(err);
    }
  }

  // ─────────────────────────────────────────────
  //  Update
  // ─────────────────────────────────────────────
  async update(id: string, dto: UpdateCourseDto) {
    try {
      const course = await this.courseRepository.findById(id);
      if (!course) {
        throw new NotFoundException(ERROR_MESSAGES.COURSE_NOT_FOUND);
      }
      const updated = await this.courseRepository.updateById(id, dto as any);
      return {
        success: true,
        message: SUCCESS_MESSAGES.COURSE_UPDATED,
        data: updated,
      };
    } catch (err) {
      this.logger.error('update course error', err);
      throw new RpcException(err);
    }
  }

  // ─────────────────────────────────────────────
  //  Soft Delete
  // ─────────────────────────────────────────────
  async remove(id: string) {
    try {
      const course = await this.courseRepository.findById(id);
      if (!course) {
        throw new NotFoundException(ERROR_MESSAGES.COURSE_NOT_FOUND);
      }
      await this.courseRepository.softDelete({ _id: id });
      return {
        success: true,
        message: SUCCESS_MESSAGES.COURSE_DELETED,
        data: null,
      };
    } catch (err) {
      this.logger.error('remove course error', err);
      throw new RpcException(err);
    }
  }
}
