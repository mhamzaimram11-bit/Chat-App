import { IsEmail, IsNotEmpty, MaxLength, MinLength } from 'class-validator';

export class SignupDto {
  @IsNotEmpty()
  username: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @MinLength(6)
  @MaxLength(12)
  @IsNotEmpty()
  password: string;
}
