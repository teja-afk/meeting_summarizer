import { IsString, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMeetingDto {
  @ApiProperty({ example: 'Weekly Team Standup' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Discuss project progress and blockers', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: '2024-01-15T10:00:00Z' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ example: '2024-01-15T11:00:00Z', required: false })
  @IsOptional()
  @IsDateString()
  endTime?: string;
}
