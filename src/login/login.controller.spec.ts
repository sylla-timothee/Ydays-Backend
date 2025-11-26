import { Test, TestingModule } from '@nestjs/testing';
import { LoginController } from './login.controller';
import { LoginService } from './login.service';
import { UnauthorizedException } from '@nestjs/common';

describe('LoginController', () => {
  let controller: LoginController;

  const mockLoginService = {
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LoginController],
      providers: [
        {
          provide: LoginService,
          useValue: mockLoginService,
        },
      ],
    }).compile();

    controller = module.get<LoginController>(LoginController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should return JWT token when credentials are valid', async () => {
      const loginDto = { email: 'test@example.com', password: 'password123' };
      const result = { access_token: 'jwt-token-example' };

      mockLoginService.login.mockResolvedValue(result);

      expect(await controller.login(loginDto)).toBe(result);
      expect(mockLoginService.login).toHaveBeenCalledWith(loginDto);
      expect(mockLoginService.login).toHaveBeenCalledTimes(1);
    });

    it('should call loginService.login with correct parameters', async () => {
      const loginDto = { email: 'user@test.com', password: 'securePass' };
      const result = { access_token: 'token123' };

      mockLoginService.login.mockResolvedValue(result);

      await controller.login(loginDto);

      expect(mockLoginService.login).toHaveBeenCalledWith(loginDto);
      expect(mockLoginService.login).toHaveBeenCalledWith({
        email: 'user@test.com',
        password: 'securePass',
      });
    });

    it('should throw UnauthorizedException when credentials are invalid', async () => {
      const loginDto = { email: 'test@example.com', password: 'wrongpassword' };

      mockLoginService.login.mockRejectedValue(
        new UnauthorizedException('Invalid credentials'),
      );

      await expect(controller.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(controller.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });

    it('should handle different email formats', async () => {
      const loginDto = { email: 'admin@company.co.uk', password: 'admin123' };
      const result = { access_token: 'admin-token' };

      mockLoginService.login.mockResolvedValue(result);

      const response = await controller.login(loginDto);

      expect(response).toEqual(result);
      expect(mockLoginService.login).toHaveBeenCalledWith(loginDto);
    });

    it('should propagate service errors', async () => {
      const loginDto = { email: 'test@example.com', password: 'password123' };
      const error = new Error('Database connection failed');

      mockLoginService.login.mockRejectedValue(error);

      await expect(controller.login(loginDto)).rejects.toThrow(
        'Database connection failed',
      );
    });
  });
});
