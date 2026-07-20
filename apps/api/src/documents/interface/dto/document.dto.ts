import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreateDocumentDto {
  @ApiProperty() @IsString() @MinLength(1)
  name: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  type?: string;
  @ApiProperty() @IsString()
  url: string;
  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;
  @ApiProperty() @IsString()
  opportunityId: string;
}
