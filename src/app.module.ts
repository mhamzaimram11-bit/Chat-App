import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ConnectionRequestModule } from './connection-request/connection-request.module';
import { ChatModule } from './chat/chat.module';
import { GroupMemberModule } from './group-member/group-member.module';
import { MessageModule } from './message/message.module';

@Module({
  imports: [PrismaModule, AuthModule, UserModule, ConnectionRequestModule, ChatModule, GroupMemberModule, MessageModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
