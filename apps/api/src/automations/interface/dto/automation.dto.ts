import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsObject, IsBoolean, MinLength } from 'class-validator';

export class CreateRuleDto {
  @ApiProperty() @IsString() @MinLength(3)
  name: string;
  @ApiProperty({ enum: ['FOLLOW_UP', 'INACTIVITY', 'AUTO_TASK'] })
  @IsString()
  trigger: string;
  @ApiProperty()
  @IsObject()
  config: Record<string, unknown>;
}

export class UpdateRuleDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;
  @ApiPropertyOptional() @IsOptional() @IsObject()
  config?: Record<string, unknown>;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isActive?: boolean;
}
