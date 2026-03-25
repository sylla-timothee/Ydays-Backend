import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const mockAuthService = {
      login: jest.fn(),
      validateUser: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  describe('login()', () => {
    it('devrait retourner un token JWT en cas de succès', async () => {
      const loginDto: LoginDto = {
        mail: 'test@test.com',
        password: 'password123',
      };
      const expectedResult = { access_token: 'fake-jwt-token' };

      authService.login.mockResolvedValue(expectedResult);

      const result = await controller.login(loginDto);

      expect(authService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toEqual(expectedResult);
    });

    it('devrait lancer une UnauthorizedException si le login échoue', async () => {
      const loginDto: LoginDto = {
        mail: 'wrong@test.com',
        password: 'wrongpassword',
      };
      const error = new UnauthorizedException('Identifiants incorrects');

      authService.login.mockRejectedValue(error);

      await expect(controller.login(loginDto)).rejects.toThrow(error);
    });
  });
});
