import { Test, TestingModule } from '@nestjs/testing';
import { UpdatePasswordController } from './password.controller';
import { PasswordService } from './password.service';

describe('UpdatePasswordController', () => {
  let controller: UpdatePasswordController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UpdatePasswordController],
      providers: [PasswordService],
    }).compile();

    controller = module.get<UpdatePasswordController>(UpdatePasswordController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
