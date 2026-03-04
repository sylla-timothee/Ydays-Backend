import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

describe('UsersController', () => {
  let controller: UsersController;
  let service: jest.Mocked<UsersService>;

  beforeEach(async () => {
    const mockUsersService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get(UsersService);
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  describe('create()', () => {
    it('devrait créer un nouvel utilisateur', async () => {
      const createUserDto: CreateUserDto = {};
      const expectedUser = { id: 'uuid', email: 'test@example.com' } as User;

      service.create.mockResolvedValue(expectedUser);

      const result = await controller.create(createUserDto);

      expect(service.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(expectedUser);
    });
  });

  describe('findAll()', () => {
    it("devrait retourner un tableau d'utilisateurs", async () => {
      const expectedUsers = [{ id: 'uuid', email: 'test@example.com' } as User];
      service.findAll.mockResolvedValue(expectedUsers);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalledWith();
      expect(result).toEqual(expectedUsers);
    });
  });

  describe('findOne()', () => {
    it('devrait retourner un utilisateur spécifique', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';
      const expectedUser = { id, email: 'test@example.com' } as User;

      service.findOne.mockResolvedValue(expectedUser);

      const result = await controller.findOne(id);

      expect(service.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(expectedUser);
    });
  });

  describe('update()', () => {
    it('devrait mettre à jour un utilisateur', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {};
      const expectedUser = { id, email: 'test-updated@example.com' } as User;

      service.update.mockResolvedValue(expectedUser);

      const result = await controller.update(id, updateUserDto);

      expect(service.update).toHaveBeenCalledWith(id, updateUserDto);
      expect(result).toEqual(expectedUser);
    });
  });

  describe('remove()', () => {
    it('devrait supprimer un utilisateur', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';

      service.remove.mockResolvedValue(undefined);

      const result = await controller.remove(id);

      expect(service.remove).toHaveBeenCalledWith(id);
      expect(result).toBeUndefined();
    });
  });
});
