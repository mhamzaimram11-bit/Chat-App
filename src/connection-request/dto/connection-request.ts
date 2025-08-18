import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { RequestStatus } from 'prisma/databases'; 

export class CreateConnectionRequestDto {
  @IsNumber()
  @IsNotEmpty()
  receiverId: number;
}



export class UpdateConnectionRequestDto {
  @IsEnum(RequestStatus, {
    message: 'Status must be either ACCEPTED or REJECTED',
  })
  @IsNotEmpty()
  status: RequestStatus;
}
