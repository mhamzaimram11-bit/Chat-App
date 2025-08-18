import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/CreateMessageDto';
import { RequestStatus } from 'generated/prisma';
@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async startChat(userId: number, receiverId: number) {
    if (userId === receiverId) {
      throw new ForbiddenException("You can't chat with yourself.");
    }

    const connection = await this.prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId, status: RequestStatus.ACCEPTED },
          {
            senderId: receiverId,
            receiverId: userId,
            status: RequestStatus.ACCEPTED,
          },
        ],
      },
    });

    if (!connection) {
      throw new ForbiddenException('You can only chat with connected users.');
    }

    const rejected = await this.prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId, status: RequestStatus.REJECTED },
          {
            senderId: receiverId,
            receiverId: userId,
            status: RequestStatus.REJECTED,
          },
        ],
      },
    });

    if (rejected) {
      throw new ForbiddenException(
        'Connection request was rejected. Cannot start chat.',
      );
    }

    const pending = await this.prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId, status: RequestStatus.PENDING },
          {
            senderId: receiverId,
            receiverId: userId,
            status: RequestStatus.PENDING,
          },
        ],
      },
    });
    if (pending) {
      throw new ForbiddenException(
        'Connection request was rejected. Cannot start chat.',
      );
    }

    let chat = await this.prisma.oneToOneChat.findFirst({
      where: {
        OR: [
          { user1Id: userId, user2Id: receiverId },
          { user1Id: receiverId, user2Id: userId },
        ],
      },
    });

    if (!chat) {
      chat = await this.prisma.oneToOneChat.create({
        data: {
          user1Id: userId,
          user2Id: receiverId,
        },
      });
    }

    return chat;
  }


  
  async sendMessage(userId: number, chatId: number, dto: CreateMessageDto) {
    const chat = await this.prisma.oneToOneChat.findUnique({
      where: { id: chatId },
    });
    if (!chat) throw new NotFoundException('Chat not found');

    return this.prisma.message.create({
      data: {
        content: dto.content,
        mediaUrl: dto.mediaUrl,
        senderId: userId,
        chatId,
      },
    });
  }

  async getMessages(chatId: number) {
    return this.prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: 'asc' },
      include: { sender: true },
    });
  }
}
