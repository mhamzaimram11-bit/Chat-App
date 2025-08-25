import {
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './Dto/signup.dto';
import { LoginDto } from './Dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { messages } from './messages/auth.message';
import { STATUS_CODES } from 'http';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const { email, password, username, profileImage } = dto;
    const exisingUser = await this.prisma.user.findUnique({ where: { email } });

    if (exisingUser) {
      throw new UnauthorizedException(messages.USER_EMAIL_EXISTS);
    }
    const hash = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        username,
        email,
        password: hash,
        profileImage
      },
    });
    const { token } = await this.signToken(user.id, user.email);

    // const userData = {
    //   data: {
    //     token,
    //     username,
    //     email,
    //     password: hash,
    //   },
    // };

    return { token,user, message: messages.USER_CREATED };
  }

  async login(dto: LoginDto) {
    const { email, password } = dto;
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException(messages.USER_NOT_FOUND);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException(messages.INVALID_PASSWORD);
    }
    const { token } = await this.signToken(user.id, user.email);

    const data = {
      token,
      id: user.id,
      email,
      username: user.username,
      isOnline: user.isOnline,
      profileImage: user.profileImage,
      date: new Date(),
    };

    return { data, message: messages.LOGIN_SUCCESS };
  }

  private async signToken(userId: number, email: string) {
    const payload = { id : userId, email };
    const token = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '7d',
    });

    return { token: token };
  }
}

