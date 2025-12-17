import { IsEmail, IsNotEmpty } from 'class-validator';

export class CreateRegisterDto {
  @IsNotEmpty()
  id: number;

  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsNotEmpty()
  password: string;

  @IsNotEmpty()
  createdAt: Date;
}
