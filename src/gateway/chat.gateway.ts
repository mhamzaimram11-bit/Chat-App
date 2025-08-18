import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
import * as jwt from 'jsonwebtoken';

interface MyJwtPayload {
  sub: number | string;
  email?: string;
}

@WebSocketGateway({ namespace: '/chat', cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private prisma: PrismaService) {}

  private getUserIdFromSocket(socket: Socket): number | null {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) return null;

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as MyJwtPayload;
      const userId =
        typeof payload.sub === 'string' ? Number(payload.sub) : payload.sub;

      return Number.isNaN(userId) ? null : userId;
    } catch {
      return null;
    }
  }

  async handleConnection(socket: Socket) {
    const userId = this.getUserIdFromSocket(socket);
    if (!userId) return socket.disconnect();

    await this.prisma.user.update({
      where: { id: userId },
      data: { isOnline: true },
    });

    this.server.emit('user_online', { userId });
    console.log(`User ${userId} connected`);
  }

  async handleDisconnect(socket: Socket) {
    const userId = this.getUserIdFromSocket(socket);
    if (!userId) return;

    await this.prisma.user.update({
      where: { id: userId },
      data: { isOnline: false },
    });

    this.server.emit('user_offline', { userId });
    console.log(`User ${userId} disconnected`);
  }
}
