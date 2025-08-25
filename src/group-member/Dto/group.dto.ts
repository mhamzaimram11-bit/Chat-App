import { Optional } from '@nestjs/common';
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  MaxLength,
  MinLength,
  IsEnum,
  IsInt,
} from 'class-validator';

import { GroupRole } from 'prisma/databases';

export class AddMemberDto {
  @IsNumber()
  userId: number;

  @IsOptional()
  @IsEnum(GroupRole)
  role?: GroupRole;
}

export class CreateGroupDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  createdBy: number;
  member: string; // admin userId

  @IsString()
  @IsOptional()
  groupImage?: string;
}

export class SendMessageDto {
  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  mediaUrl?: string;
}

export class RemoveMemberDto {
  @IsInt()
  userId: number;
}

export class CreateMessageDto {
  @IsNotEmpty()
  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  mediaUrl?: string;
}