import { Test, TestingModule } from '@nestjs/testing';
import {
  UpdatePasswordController,
  PasswordForgottenController,
} from './password.controller';
import { PasswordService } from './password.service';

const mockPasswordService = {
  update: jest.fn(),
  sendEmail: jest.fn(),
};

describe('UpdatePasswordController', () => {
  let controller: UpdatePasswordController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UpdatePasswordController],
      providers: [{ provide: PasswordService, useValue: mockPasswordService }],
    }).compile();

    controller = module.get<UpdatePasswordController>(UpdatePasswordController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

describe('PasswordForgottenController', () => {
  let controller: PasswordForgottenController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PasswordForgottenController],
      providers: [{ provide: PasswordService, useValue: mockPasswordService }],
    }).compile();

    controller = module.get<PasswordForgottenController>(
      PasswordForgottenController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
