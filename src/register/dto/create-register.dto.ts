import { IsEmail, IsNotEmpty } from 'class-validator';

export class CreateRegisterDto {
  @IsNotEmpty()
  name!: string;

  @IsEmail()
  email!: string;

  @IsNotEmpty()
  password!: string;
}
