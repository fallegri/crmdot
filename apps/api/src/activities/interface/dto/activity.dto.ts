import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, MinLength } from 'class-validator';

export enum ActivityType {
  CALL = 'CALL',
  EMAIL = 'EMAIL',
  WHATSAPP = 'WHATSAPP',
  MEETING = 'MEETING',
  NOTE = 'NOTE',
  FILE = 'FILE',
  STAGE_CHANGE = 'STAGE_CHANGE',
  ASSIGNMENT = 'ASSIGNMENT',
  ENROLLMENT = 'ENROLLMENT',
  SYSTEM = 'SYSTEM',
}

export class AddActivityDto {
  @ApiProperty({ enum: ActivityType })
  @IsString()
  type: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}
