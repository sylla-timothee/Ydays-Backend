import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  const mockAppService = {
    getHello: jest.fn(),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AppService,
          useValue: mockAppService,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(appController).toBeDefined();
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      mockAppService.getHello.mockReturnValue('Hello World!');

      expect(appController.getHello()).toBe('Hello World!');
      expect(mockAppService.getHello).toHaveBeenCalled();
      expect(mockAppService.getHello).toHaveBeenCalledTimes(1);
    });

    it('should call appService.getHello', () => {
      mockAppService.getHello.mockReturnValue('Hello World!');

      appController.getHello();

      expect(mockAppService.getHello).toHaveBeenCalled();
    });

    it('should return the value from appService', () => {
      const customMessage = 'Custom greeting';
      mockAppService.getHello.mockReturnValue(customMessage);

      const result = appController.getHello();

      expect(result).toBe(customMessage);
      expect(mockAppService.getHello).toHaveBeenCalled();
    });

    it('should return string type', () => {
      mockAppService.getHello.mockReturnValue('Hello World!');

      const result = appController.getHello();

      expect(typeof result).toBe('string');
    });

    it('should handle multiple calls correctly', () => {
      mockAppService.getHello.mockReturnValue('Hello World!');

      appController.getHello();
      appController.getHello();
      appController.getHello();

      expect(mockAppService.getHello).toHaveBeenCalledTimes(3);
    });
  });
});
