import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateGroupDto,
  AddMemberDto,
  CreateMessageDto,
} from './Dto/group.dto';
import { GroupRole } from 'prisma/databases';
import { messages } from './messages/message';
@Injectable()
export class GroupChatService {
  constructor(private readonly prisma: PrismaService) {}

  async createGroup(userId: number, dto: CreateGroupDto) {
    const { name, createdBy, groupImage } = dto;
    const groupData = await this.prisma.group.create({
      data: {
        name,
        createdBy,
        groupImage,
        members: {
          create: {
            userId,
            role: GroupRole.ADMIN,
          },
        },
      },
      include: {
        members: {
          select: {
            userId: true,
            role: true,
          },
        },
      },
    });

    return { groupData, message: messages.GROUP_CREATED };
  }
  async remove(groupId: number, userId: number) {
    const group = await this.prisma.group.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException(messages.GROUP_NOT_FOUND);

    const user = await this.prisma.groupMember.findFirst({
      where: {
        groupId,
        userId,
      },
    });

    if (!user) {
      throw new ForbiddenException(messages.YOU_ARE_NOT_IN_THIS_GROUP);
    }

    const member = await this.prisma.groupMember.findFirst({
      where: {
        groupId,
        userId,
        role: GroupRole.ADMIN,
      },
    });

    if (!member) {
      throw new ForbiddenException(messages.ONLY_ADMIN_DELETE_GROUP);
    }
    await this.prisma.group.delete({ where: { id: groupId } });
    return { messages: messages.GROUP_DELETED };
  }

  async addMember(userId: number, groupId: number, dto: AddMemberDto) {
    const user = await this.prisma.groupMember.findFirst({
      where: {
        groupId,
        userId,
      },
    });

    if (!user) {
      throw new ForbiddenException(messages.YOU_ARE_NOT_IN_THIS_GROUP);
    }
    if (user.role !== GroupRole.ADMIN) {
      throw new ForbiddenException(messages.ADMINS_CAN_EDIT);
    }
    const group = await this.prisma.group.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException(messages.GROUP_NOT_FOUND);
    const existingMember = await this.prisma.groupMember.findFirst({
      where: {
        groupId,
        userId: dto.userId,
      },
    });
    if (existingMember) {
      throw new ForbiddenException(messages.USER_ALREADY_EXISTS);
    }
    const data = await this.prisma.groupMember.create({
      data: {
        groupId,
        userId: dto.userId,
        role: dto.role ?? GroupRole.MEMBER,
      },
    });
    return { data, message: messages.MEMBER_ADDED };
  }

  async removeMember(requesterId: number, groupId: number, memberId: number) {
    const requester = await this.prisma.groupMember.findFirst({
      where: { groupId, userId: requesterId },
    });

    if (!requester || requester.role !== GroupRole.ADMIN) {
      throw new ForbiddenException(messages.ADMIN_REMOVE_MEMBER);
    }

    const member = await this.prisma.groupMember.findFirst({
      where: { groupId, userId: memberId },
    });

    if (!member) {
      throw new NotFoundException(messages.GROUP_MEMBER_NOT_FOUND);
    }

    await this.prisma.groupMember.delete({
      where: { id: member.id },
    });

    return { message: messages.MEMBER_REMOVED };
  }

  async createMessage(userId: number, groupId: number, dto: CreateMessageDto) {
    const member = await this.prisma.groupMember.findFirst({
      where: { groupId, userId },
    });

    if (!member) {
      throw new ForbiddenException(messages.YOU_ARE_NOT_IN_THIS_GROUP);
    }

    const message = await this.prisma.message.create({
      data: {
        content: dto.content,
        mediaUrl: dto.mediaUrl,
        senderId: userId,
        groupId,
      },
      select: {
        id: true,
        content: true,
        mediaUrl: true,
        groupId: true,
        createdAt: true,
        sender: {
          select: {
            id: true,
            email: true,
            username: true,
            profileImage: true,
            isOnline: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    return { message, status: messages.MESSAGE_SENT_SUCCESSFULLY };
  }
}
