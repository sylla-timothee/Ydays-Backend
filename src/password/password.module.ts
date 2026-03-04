import { Module } from '@nestjs/common';
import { PasswordService } from './password.service';
import {
  PasswordForgottenController,
  UpdatePasswordController,
} from './password.controller';

@Module({
  controllers: [UpdatePasswordController, PasswordForgottenController],
  providers: [PasswordService],
  exports: [PasswordService],
})
export class PasswordModule {}
