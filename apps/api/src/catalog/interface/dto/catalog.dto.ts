import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsNumber, IsEnum, MinLength } from 'class-validator';

export class CreateFacultyDto {
  @ApiProperty() @IsString() @MinLength(2)
  name: string;
  @ApiProperty() @IsString() @MinLength(2)
  code: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
}

export class UpdateFacultyDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  code?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isActive?: boolean;
}

export class CreateProgramDto {
  @ApiProperty() @IsString()
  facultyId: string;
  @ApiProperty() @IsString() @MinLength(2)
  name: string;
  @ApiProperty() @IsString() @MinLength(2)
  code: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiProperty({ enum: ['PRESENTIAL', 'ONLINE', 'HYBRID'] }) @IsString()
  modality: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  duration?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  price?: number;
  @ApiPropertyOptional() @IsOptional() @IsString()
  currency?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  hasScholarship?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString()
  scholarshipInfo?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  quota?: number;
}

export class UpdateProgramDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  code?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiPropertyOptional({ enum: ['PRESENTIAL', 'ONLINE', 'HYBRID'] }) @IsOptional() @IsString()
  modality?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  duration?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  price?: number;
  @ApiPropertyOptional() @IsOptional() @IsString()
  currency?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  hasScholarship?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString()
  scholarshipInfo?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  quota?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isActive?: boolean;
}

export class CreateCohortDto {
  @ApiProperty() @IsString()
  programId: string;
  @ApiProperty() @IsString() @MinLength(2)
  name: string;
  @ApiProperty() @IsString() @MinLength(2)
  code: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  startDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  endDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  enrollmentEnd?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  quota?: number;
}

export class UpdateCohortDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  code?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  startDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  endDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  enrollmentEnd?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber()
  quota?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isActive?: boolean;
}
