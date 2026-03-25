import { IsEmail, IsNotEmpty } from 'class-validator';

export class UpdatePasswordDto {
  id!: string;

  @IsEmail()
  email!: string;

  @IsNotEmpty()
  password!: string;
}
