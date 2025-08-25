import { Module } from '@nestjs/common';
import { GroupChatController } from './group-member.controller';
import { GroupChatService } from './group-member.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GroupChatController],
  providers: [GroupChatService],
})
export class GroupChatModule {}
