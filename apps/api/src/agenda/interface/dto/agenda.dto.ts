import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsBoolean } from 'class-validator';

export class CreateEventDto {
  @ApiProperty() @IsString()
  title: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  eventType?: string;
  @ApiProperty() @IsDateString()
  startDate: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString()
  endDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isAllDay?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString()
  opportunityId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  color?: string;
}

export class UpdateEventDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  eventType?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString()
  startDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString()
  endDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isAllDay?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString()
  color?: string;
}

export class CreateReminderDto {
  @ApiProperty() @IsString()
  title: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiProperty() @IsDateString()
  remindAt: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  opportunityId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  calendarEventId?: string;
}
