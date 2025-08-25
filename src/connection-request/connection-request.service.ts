import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateConnectionRequestDto,
  UpdateConnectionRequestDto,
} from './dto/connection-request';
import { RequestStatus } from 'prisma/databases';
import { messages } from './message/message.dto';
@Injectable()
export class ConnectionRequestService {
  constructor(private prisma: PrismaService) {}
  async sendRequest(senderId: number, dto: CreateConnectionRequestDto) {
    if (senderId === dto.receiverId) {
      throw new ForbiddenException(messages.REQ_ALREADY_EXISTS);
    }

    const findConnection = await this.prisma.connectionRequest.findFirst({
      where: {
        senderId,
        receiverId: dto.receiverId,
      },
    });

    if (findConnection) {
      throw new UnauthorizedException(messages.CONNECTION_REQUEST_EXISTS);
    }

    const request = await this.prisma.connectionRequest.create({
      data: {
        senderId,
        receiverId: dto.receiverId,
        status: RequestStatus.PENDING,
      },
    });
    return { request, message: messages.CONNECTION_CREATED };
  }

  async updateRequest(
    requestId: number,
    userId: number,
    dto: UpdateConnectionRequestDto,
  ) {
    const request = await this.prisma.connectionRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) throw new NotFoundException(messages.REQUEST_NOT_FOUND);
    if (
      request.receiverId !== userId
      //&& request.senderId !== userId
    )
      throw new ForbiddenException(messages.CONNECTION_NOT_EXISTS);

    const data = await this.prisma.connectionRequest.update({
      where: { id: requestId },
      data: { status: dto.status },
    });
    return { data, messages: messages.CONNECTION_UPDATED };
  }

  async getUserRequests(userId: number) {
    const sentCount = await this.prisma.connectionRequest.count({
      where: {
        senderId: userId,
      },
    });

    const receivedCount = await this.prisma.connectionRequest.count({
      where: {
        receiverId: userId,
      },
    });

    const receivedRequests = await this.prisma.connectionRequest.findMany({
      where: {
        receiverId: userId,
      },
      include: { sender: true },
    });

    const sentRequests = await this.prisma.connectionRequest.findMany({
      where: {
        senderId: userId,
      },
      include: { receiver: true },
    });

    return {
      sentCount,
      receivedCount,
      sentRequests,
      receivedRequests,
    };
  }
}
