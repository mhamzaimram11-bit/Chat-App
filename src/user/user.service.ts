import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './Dto/signup.dto';
import { messages } from './user.messages/user.messages';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: number) {
    const data = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        profileImage: true,
        isOnline: true,
        updatedAt: true,
      },
    });

    if (!data) throw new NotFoundException(messages.USER_NOT_FOUND);

    return { data, message: messages.USER_DATA };
  }

  async updateProfile(userId: number, dto: UpdateUserDto) {
    const data = await this.prisma.user.update({
      where: { id: userId },
      data: { ...dto },
      select: { id: true, username: true, profileImage: true },
    });
    return { data, messages: messages.USER_UPDATED };
  }

  async getAllUsers() {
    const data = await this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        profileImage: true,
        isOnline: true,
        password: true,
      },
    });
return { data, messages: messages.USER_DATA}  
}
}
