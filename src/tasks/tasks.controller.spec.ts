import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../login/guards/jwt-auth.guard';

describe('TasksController', () => {
  let controller: TasksController;

  const mockTasksService = {
    findAllByUser: jest.fn(),
  };

  const mockJwtAuthGuard = {
    canActivate: jest.fn(() => true),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: mockTasksService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    controller = module.get<TasksController>(TasksController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all tasks for authenticated user', async () => {
      const mockRequest = { user: { userId: 1, username: 'test' } };
      const mockTasks = [
        {
          titre: 'Task 1',
          description: 'Description 1',
          dueDate: new Date('2025-12-20'),
          isDone: false,
          categoryName: 'Work',
        },
        {
          titre: 'Task 2',
          description: 'Description 2',
          dueDate: new Date('2025-12-25'),
          isDone: true,
          categoryName: 'Personal',
        },
      ];

      mockTasksService.findAllByUser.mockResolvedValue(mockTasks);

      const result = await controller.findAll(mockRequest);

      expect(result).toEqual(mockTasks);
      expect(mockTasksService.findAllByUser).toHaveBeenCalledWith(1);
      expect(mockTasksService.findAllByUser).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when user has no tasks', async () => {
      const mockRequest = { user: { userId: 2, username: 'newuser' } };

      mockTasksService.findAllByUser.mockResolvedValue([]);

      const result = await controller.findAll(mockRequest);

      expect(result).toEqual([]);
      expect(mockTasksService.findAllByUser).toHaveBeenCalledWith(2);
    });

    it('should handle tasks without categories', async () => {
      const mockRequest = { user: { userId: 3, username: 'user3' } };
      const mockTasks = [
        {
          titre: 'Uncategorized Task',
          description: 'No category',
          dueDate: new Date('2025-12-18'),
          isDone: false,
          categoryName: null,
        },
      ];

      mockTasksService.findAllByUser.mockResolvedValue(mockTasks);

      const result = await controller.findAll(mockRequest);

      expect(result).toEqual(mockTasks);
      expect(result[0].categoryName).toBeNull();
    });

    it('should call service with correct userId from JWT payload', async () => {
      const mockRequest = { user: { userId: 42, username: 'testuser' } };

      mockTasksService.findAllByUser.mockResolvedValue([]);

      await controller.findAll(mockRequest);

      expect(mockTasksService.findAllByUser).toHaveBeenCalledWith(42);
    });

    it('should handle multiple tasks with same category', async () => {
      const mockRequest = { user: { userId: 5, username: 'user5' } };
      const mockTasks = [
        {
          titre: 'Task A',
          description: 'First work task',
          dueDate: new Date('2025-12-20'),
          isDone: false,
          categoryName: 'Work',
        },
        {
          titre: 'Task B',
          description: 'Second work task',
          dueDate: new Date('2025-12-21'),
          isDone: false,
          categoryName: 'Work',
        },
      ];

      mockTasksService.findAllByUser.mockResolvedValue(mockTasks);

      const result = await controller.findAll(mockRequest);

      expect(result).toHaveLength(2);
      expect(result[0].categoryName).toBe('Work');
      expect(result[1].categoryName).toBe('Work');
    });

    it('should propagate service errors', async () => {
      const mockRequest = { user: { userId: 1, username: 'test' } };
      const error = new Error('Database connection failed');

      mockTasksService.findAllByUser.mockRejectedValue(error);

      await expect(controller.findAll(mockRequest)).rejects.toThrow(
        'Database connection failed',
      );
    });

    it('should return tasks with correct format', async () => {
      const mockRequest = { user: { userId: 1, username: 'test' } };
      const mockTasks = [
        {
          titre: 'Complete project',
          description: 'Finish the backend API',
          dueDate: new Date('2025-12-31'),
          isDone: false,
          categoryName: 'Development',
        },
      ];

      mockTasksService.findAllByUser.mockResolvedValue(mockTasks);

      const result = await controller.findAll(mockRequest);

      expect(result[0]).toHaveProperty('titre');
      expect(result[0]).toHaveProperty('description');
      expect(result[0]).toHaveProperty('dueDate');
      expect(result[0]).toHaveProperty('isDone');
      expect(result[0]).toHaveProperty('categoryName');
    });
  });
});
