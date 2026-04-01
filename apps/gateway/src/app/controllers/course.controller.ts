import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { RMQ_MESSAGES, RMQ_QUEUES, CreateCourseDto, UpdateCourseDto } from '@shared';

@ApiTags('Courses')
@Controller('courses')
export class CourseController {
  constructor(
    @Inject(RMQ_QUEUES.COURSE_SVC) private readonly courseSvcClient: ClientProxy,
  ) {}

  // ─────────────────────────────────────────────
  //  POST /courses
  // ─────────────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new course' })
  @ApiResponse({ status: 201, description: 'Course created successfully.' })
  create(@Body() dto: CreateCourseDto) {
    return firstValueFrom(
      this.courseSvcClient.send(RMQ_MESSAGES.COURSE.CREATE, dto),
    );
  }

  // ─────────────────────────────────────────────
  //  GET /courses
  // ─────────────────────────────────────────────
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all courses (optionally filter by instructorId)' })
  @ApiResponse({ status: 200, description: 'Returns list of courses.' })
  findAll(@Query('instructorId') instructorId?: string) {
    return firstValueFrom(
      this.courseSvcClient.send(RMQ_MESSAGES.COURSE.FIND_ALL, { instructorId }),
    );
  }

  // ─────────────────────────────────────────────
  //  GET /courses/:id
  // ─────────────────────────────────────────────
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a course by ID' })
  @ApiResponse({ status: 200, description: 'Returns the course.' })
  @ApiResponse({ status: 404, description: 'Course not found.' })
  findOne(@Param('id') id: string) {
    return firstValueFrom(
      this.courseSvcClient.send(RMQ_MESSAGES.COURSE.FIND_ONE, { id }),
    );
  }

  // ─────────────────────────────────────────────
  //  PUT /courses/:id
  // ─────────────────────────────────────────────
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a course' })
  @ApiResponse({ status: 200, description: 'Course updated successfully.' })
  @ApiResponse({ status: 404, description: 'Course not found.' })
  update(@Param('id') id: string, @Body() dto: UpdateCourseDto) {
    return firstValueFrom(
      this.courseSvcClient.send(RMQ_MESSAGES.COURSE.UPDATE, { id, dto }),
    );
  }

  // ─────────────────────────────────────────────
  //  DELETE /courses/:id
  // ─────────────────────────────────────────────
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft-delete a course' })
  @ApiResponse({ status: 200, description: 'Course deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Course not found.' })
  remove(@Param('id') id: string) {
    return firstValueFrom(
      this.courseSvcClient.send(RMQ_MESSAGES.COURSE.DELETE, { id }),
    );
  }
}
