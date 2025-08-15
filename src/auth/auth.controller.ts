import { Body, Controller, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
 constructor(private readonly authService: AuthService) {}

@Post('signup')
@UsePipes(new ValidationPipe({ whitelist: true }))
login(@Body()body){
    return this.authService.signup(body);
    
}

}