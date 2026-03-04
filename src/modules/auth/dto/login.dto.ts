import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

/**
 * @class LoginDto
 * @description Data Transfer Object for authentication login request.
 */
export class LoginDto {
  /**
   * @description The user's email address
   */
  @IsEmail()
  @IsNotEmpty()
  mail: string;

  /**
   * @description The user's password in plain text
   */
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
