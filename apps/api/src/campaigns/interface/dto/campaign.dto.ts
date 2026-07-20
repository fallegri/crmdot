import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsDateString, MinLength } from 'class-validator';

export class CreateCampaignDto {
  @ApiProperty() @IsString() @MinLength(3)
  name: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  channel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  source?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  cost?: number;
  @ApiPropertyOptional() @IsOptional() @IsDateString()
  startDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString()
  endDate?: string;
}

export class UpdateCampaignDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  channel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  source?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  cost?: number;
  @ApiPropertyOptional() @IsOptional() @IsString()
  isActive?: string;
}
