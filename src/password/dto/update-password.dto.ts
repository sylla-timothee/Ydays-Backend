import { IsEmail, IsNotEmpty } from 'class-validator';

export class UpdatePasswordDto {
  id!: number;

  @IsEmail()
  email!: string;

  @IsNotEmpty()
  password!: string;
}
