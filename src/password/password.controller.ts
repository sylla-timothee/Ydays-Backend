import { Controller, Body, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { PasswordService } from './password.service';
import { UpdatePasswordDto } from './dto/update-password.dto';

@Controller('api/v1/user/password')
export class UpdatePasswordController {
  constructor(private readonly updatePasswordService: PasswordService) {}

  @Patch(':id')
  @HttpCode(201)
  UpdatePassword(
    @Param('id') id: number,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    return this.updatePasswordService.update(id, updatePasswordDto);
  }
}

@Controller('api/v1/auth/forget')
export class PasswordForgottenController {
  constructor(private readonly passwordForgottenService: PasswordService) {}

  @Post(':forget/:id')
  @HttpCode(201)
  async passwordForgotten(
    @Param('id') id: number,
    @Body('email') email: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const info = await this.passwordForgottenService.sendEmail(email, id);

    return {
      message: 'Email envoyé avec succès',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      mailInfo: info.messageId,
    };
  }
}
