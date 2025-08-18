import { Controller, Get, Patch, Query, Body, UseGuards, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { UpdateUserDto } from './Dto/signup.dto';
@UseGuards(JwtAuthGuard)
@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('me')
  getProfile(@Req() req) {
    return this.userService.getProfile(req.user.id);
  }

  @Patch('update')
  updateProfile(@Req() req, @Body() dto: UpdateUserDto) {
    return this.userService.updateProfile(req.user.id, dto);
  }

  @Get('all')
  getAllUsers() {
    return this.userService.getAllUsers();
  }
}