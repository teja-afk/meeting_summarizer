import { IsString, IsOptional, IsEnum, IsNumber, IsUrl, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFileDto {
  @ApiProperty({ example: 'meeting-recording.mp3', description: 'Original file name' })
  @IsString()
  name: string;

  @ApiProperty({ 
    enum: ['AUDIO', 'VIDEO', 'DOCUMENT', 'IMAGE'], 
    description: 'File type category' 
  })
  @IsEnum(['AUDIO', 'VIDEO', 'DOCUMENT', 'IMAGE'])
  type: 'AUDIO' | 'VIDEO' | 'DOCUMENT' | 'IMAGE';

  @ApiProperty({ example: 1024000, description: 'File size in bytes' })
  @IsNumber()
  @Min(1)
  @Max(100 * 1024 * 1024) // 100MB max
  size: number;

  @ApiProperty({ example: 'https://s3.amazonaws.com/bucket/file.mp3', description: 'File URL' })
  @IsString()
  @IsUrl()
  url: string;

  @ApiProperty({ example: 'audio/mpeg', description: 'MIME type of the file' })
  @IsString()
  mimeType: string;

  @ApiProperty({ required: false, description: 'Associated meeting ID' })
  @IsOptional()
  @IsString()
  meetingId?: string;
}
