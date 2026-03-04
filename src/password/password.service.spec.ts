// password.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { PasswordService } from './password.service';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdatePasswordDto } from './dto/update-password.dto';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';
import { InternalServerErrorException, NotFoundException } from '@nestjs/common';

jest.mock('bcrypt');
jest.mock('nodemailer');

describe('PasswordService', () => {
  let service: PasswordService;
  let userRepository: jest.Mocked<Repository<User>>;
  let mockSendMail: jest.Mock;

  beforeEach(async () => {
    userRepository = {
      update: jest.fn(),
    } as any;

    // Mock nodemailer
    mockSendMail = jest.fn().mockResolvedValue({ messageId: '12345' });
    (nodemailer.createTransport as jest.Mock).mockReturnValue({ sendMail: mockSendMail });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PasswordService,
        { provide: Repository, useValue: userRepository },
      ],
    }).compile();

    service = module.get<PasswordService>(PasswordService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('update', () => {
    it('should hash password and update user', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      userRepository.update.mockResolvedValue({ affected: 1 });

      const dto: UpdatePasswordDto = { password: 'myPassword' } as any;
      const result = await service.update(1, dto);

      expect(bcrypt.hash).toHaveBeenCalledWith('myPassword', 10);
      expect(userRepository.update).toHaveBeenCalledWith(1, { password: 'hashedPassword' });
      expect(result).toEqual({ message: 'Utilisateur mis à jour avec succès' });
    });

    it('should throw NotFoundException if no user updated', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      userRepository.update.mockResolvedValue({ affected: 0 });

      const dto: UpdatePasswordDto = { password: 'myPassword' } as any;

      await expect(service.update(1, dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw InternalServerErrorException on error', async () => {
      userRepository.update.mockRejectedValue(new Error('DB error'));

      const dto: UpdatePasswordDto = { password: 'myPassword' } as any;
      await expect(service.update(1, dto)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('sendEmail', () => {
    it('should call transporter.sendMail with correct params', async () => {
      const result = await service.sendEmail('user@example.com', 42);

      expect(mockSendMail).toHaveBeenCalledWith({
        from: '"Forcea" <forcea@ethereal.email>',
        to: 'user@example.com',
        subject: 'Réinitialisation du mot de passe',
        text: 'Cliquez sur le lien suivant pour réinitialiser votre mot de passe: forcea/api/v1/user/password/:42',
        html: "<p>Cliquez sur le lien suivant pour réinitialiser votre mot de passe</p><br><a href='forcea/api/v1/user/password/:42'>Cliquez ici</a>",
      });

      expect(result).toEqual({ messageId: '12345' });
    });

    it('should throw InternalServerErrorException if sendMail fails', async () => {
      mockSendMail.mockRejectedValueOnce(new Error('SMTP error'));

      await expect(service.sendEmail('user@example.com', 42))
        .rejects.toThrow(InternalServerErrorException);
    });
  });
});