import { Module } from '@nestjs/common';
import { ConnectionRequestController } from './connection-request.controller';
import { ConnectionRequestService } from './connection-request.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [ConnectionRequestController],
  providers: [ConnectionRequestService, PrismaService],
})
export class ConnectionRequestModule {}
