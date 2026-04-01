import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractRepository } from './abstract.repository';
import { Course, CourseDocument } from '../schema/course/course.schema';

@Injectable()
export class CourseRepository extends AbstractRepository<CourseDocument> {
  constructor(
    @InjectModel(Course.name) private readonly courseModel: Model<CourseDocument>,
  ) {
    super(courseModel);
  }

  async findByInstructor(instructorId: string): Promise<CourseDocument[]> {
    return this.model
      .find({ instructor: instructorId, isDeleted: { $ne: true } })
      .lean<CourseDocument[]>(true);
  }
}
