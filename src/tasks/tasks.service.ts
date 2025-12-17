import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async findAllByUser(userId: number) {
    const tasks = await this.taskRepository.find({
      where: { userId },
      relations: ['category'],
      order: { dueDate: 'ASC', createdAt: 'DESC' },
    });

    return tasks.map((task) => ({
      titre: task.titre,
      description: task.description,
      dueDate: task.dueDate,
      isDone: task.isDone,
      categoryName: task.category?.name || null,
    }));
  }
}
