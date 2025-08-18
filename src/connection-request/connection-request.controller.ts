import { Controller, Post, Body, Patch, Param, Get, Req, UseGuards } from '@nestjs/common';
import { ConnectionRequestService } from './connection-request.service';
import { CreateConnectionRequestDto, UpdateConnectionRequestDto } from './dto/connection-request';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
@Controller('connection-request')
@UseGuards(JwtAuthGuard)
export class ConnectionRequestController {
  constructor(private readonly connectionRequestService: ConnectionRequestService) {}

  @Post()
  sendRequest(@Req() req, @Body() dto: CreateConnectionRequestDto) {
    return this.connectionRequestService.sendRequest(req.user.id, dto);
  }

  @Patch(':id')
  updateRequest(@Param('id') id: string, @Req() req, @Body() dto: UpdateConnectionRequestDto) {
    return this.connectionRequestService.updateRequest(Number(id), req.user.id, dto);
  }

  @Get()
  getUserRequests(@Req() req) {
    return this.connectionRequestService.getUserRequests(req.user.id);
  }
}
