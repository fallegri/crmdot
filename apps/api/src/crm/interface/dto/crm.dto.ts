import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEmail, IsDateString, IsEnum, MinLength } from 'class-validator';

export class CreateContactDto {
  @ApiProperty() @IsString() @MinLength(2)
  firstName: string;
  @ApiProperty() @IsString() @MinLength(2)
  lastName: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  identityDocument?: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail()
  email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  alternativePhone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  province?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  country?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString()
  birthDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  gender?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  notes?: string;
}

export class UpdateContactDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  firstName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  lastName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  identityDocument?: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail()
  email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  alternativePhone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  province?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  country?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  notes?: string;
}

export class CreateOpportunityDto {
  @ApiProperty() @IsString()
  contactId: string;
  @ApiProperty() @IsString()
  programId: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  cohortId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  source?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  campaignId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  channel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  notes?: string;
}

export class TransitionStageDto {
  @ApiProperty() @IsString()
  toStageId: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  note?: string;
}

export class EnrollOpportunityDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  note?: string;
}

export class ReassignOpportunityDto {
  @ApiProperty() @IsString()
  ownerId: string;
}

export class AssignAdvisorDto {
  @ApiProperty() @IsString()
  advisorId: string;
  @ApiProperty() @IsString()
  programId: string;
}

export class UpdatePipelineStageDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;
  @ApiPropertyOptional() @IsOptional()
  displayOrder?: number;
  @ApiPropertyOptional() @IsOptional()
  isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString()
  color?: string;
}
