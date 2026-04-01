import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RMQ_MESSAGES } from '@shared/constants';
import { CourseService } from '../services/course.service';
import { CreateCourseDto, UpdateCourseDto } from '@shared';

@Controller()
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @MessagePattern(RMQ_MESSAGES.COURSE.CREATE)
  create(@Payload() dto: CreateCourseDto) {
    return this.courseService.create(dto);
  }

  @MessagePattern(RMQ_MESSAGES.COURSE.FIND_ALL)
  findAll(@Payload() payload: { instructorId?: string }) {
    return this.courseService.findAll(payload?.instructorId);
  }

  @MessagePattern(RMQ_MESSAGES.COURSE.FIND_ONE)
  findOne(@Payload() payload: { id: string }) {
    return this.courseService.findOne(payload.id);
  }

  @MessagePattern(RMQ_MESSAGES.COURSE.UPDATE)
  update(@Payload() payload: { id: string; dto: UpdateCourseDto }) {
    return this.courseService.update(payload.id, payload.dto);
  }

  @MessagePattern(RMQ_MESSAGES.COURSE.DELETE)
  remove(@Payload() payload: { id: string }) {
    return this.courseService.remove(payload.id);
  }
}
