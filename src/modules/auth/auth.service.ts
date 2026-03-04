import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  /**
   * @function validateUser
   * @description Checks if a user exists with matching email and validates password.
   * @param mail The user's email
   * @param pass The user's plain-text password
   * @returns Clean user object without password if successful, null otherwise
   */
  async validateUser(mail: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(mail);
    if (!user) {
      return null;
    }

    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) {
      return null;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = user;
    return result;
  }

  /**
   * @function login
   * @description Handles logic for user login and signs access token.
   * @param loginDto login payload containing mail and password
   * @returns object containing the access token
   */
  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.mail, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Identifiants incorrects');
    }

    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
