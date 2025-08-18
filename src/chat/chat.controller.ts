import { Controller, Post, Get, Param, Body, Req, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateMessageDto } from './dto/CreateMessageDto';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';

@Controller('single-chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly singleChatService: ChatService) {}

  @Post('start/:receiverId')
  startChat(@Req() req, @Param('receiverId') receiverId: number) {
    return this.singleChatService.startChat(req.user.userId, +receiverId);
  }

  @Post('message/:chatId')
  sendMessage(
    @Req() req,
    @Param('chatId') chatId: number,
    @Body() dto: CreateMessageDto,
  ) {
    return this.singleChatService.sendMessage(req.user.userId, +chatId, dto);
  }

  @Get('messages/:chatId')
  getMessages(@Param('chatId') chatId: number) {
    return this.singleChatService.getMessages(+chatId);
  }
}
