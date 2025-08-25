import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/CreateMessageDto';
import { RequestStatus } from 'prisma/databases';
import { messages } from './messages/chat.message';
@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async startChat(id: number, receiverId: number) {
    if (id === receiverId) {
      throw new ForbiddenException("You can't chat with yourself.");
    }

    const connection = await this.prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { senderId: id, receiverId, status: RequestStatus.ACCEPTED },
          {
            senderId: receiverId,
            receiverId: id,
            status: RequestStatus.ACCEPTED,
          },
        ],
      },
    });

    if (!connection) {
      throw new ForbiddenException(messages.USER_CONNECTION);
    }

    const rejected = await this.prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { senderId: id, receiverId, status: RequestStatus.REJECTED },
          {
            senderId: receiverId,
            receiverId: id,
            status: RequestStatus.REJECTED,
          },
        ],
      },
    });

    if (rejected) {
      throw new ForbiddenException(messages.USER_CONNECTIO_REJECT);
    }

    const pending = await this.prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { senderId: id, receiverId, status: RequestStatus.PENDING },
          {
            senderId: receiverId,
            receiverId: id,
            status: RequestStatus.PENDING,
          },
        ],
      },
    });
    if (pending) {
      throw new ForbiddenException(messages.USER_CONNECTIO_PENDING);
    }

    let chat = await this.prisma.oneToOneChat.findFirst({
      where: {
        OR: [
          { user1Id: id, user2Id: receiverId },
          { user1Id: receiverId, user2Id: id },
        ],
      },
    });

    if (!chat) {
      chat = await this.prisma.oneToOneChat.create({
        data: {
          user1Id: id,
          user2Id: receiverId,
        },
      });
    }

    return { chat, messgae: messages.CHAT_STARTED };
  }

  async sendMessage(id: number, chatId: number, dto: CreateMessageDto) {
    const chat = await this.prisma.oneToOneChat.findUnique({
      where: { id: chatId },
    });
    if (!chat) throw new NotFoundException(messages.CHAT_NOT_FOUND);

    return this.prisma.message.create({
      data: {
        content: dto.content,
        mediaUrl: dto.mediaUrl,
        senderId: id,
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
