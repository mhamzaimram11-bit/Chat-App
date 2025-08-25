import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Delete,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { GroupChatService } from './group-member.service';
import { CreateGroupDto, CreateMessageDto } from './Dto/group.dto';
import { AddMemberDto } from './Dto/group.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';

@Controller('group-chat')
@UseGuards(JwtAuthGuard)
export class GroupChatController {
  constructor(private readonly groupChatService: GroupChatService) {}

  @Post()
  create(@Body() dto: CreateGroupDto, @Req() req) {
    return this.groupChatService.createGroup(req.user.id, dto);
  }

  @Delete(':groupId')
  remove(@Req() req, @Param('groupId', ParseIntPipe) groupId: number) {
    return this.groupChatService.remove(groupId, req.user.id);
  }

  @Post(':groupId/members')
  addMember(
    @Req() req,
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body() dto: AddMemberDto,
  ) {
    return this.groupChatService.addMember(req.user.id, groupId, dto);
  }

  @Delete(':groupId/members/:memberId')
  removeMember(
    @Req() req,
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ) {
    return this.groupChatService.removeMember(req.user.id, groupId, memberId);
  }

  @Post(':groupId/messages')
  createMessage(
    @Req() req,
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body() dto: CreateMessageDto,
  ) {
    return this.groupChatService.createMessage(req.user.id, groupId, dto);
  }
}
