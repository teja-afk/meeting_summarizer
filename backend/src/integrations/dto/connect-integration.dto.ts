import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum IntegrationPlatform {
  ZOOM = 'zoom',
  TEAMS = 'teams',
  GOOGLE_MEET = 'google_meet',
  SALESFORCE = 'salesforce',
  ASANA = 'asana',
  SLACK = 'slack',
  JIRA = 'jira',
  HUBSPOT = 'hubspot',
}

export class ConnectIntegrationDto {
  @ApiProperty({ enum: IntegrationPlatform, description: 'Platform to connect' })
  @IsEnum(IntegrationPlatform)
  platform: IntegrationPlatform;

  @ApiProperty({ description: 'OAuth code or access token', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Access token for direct connection', required: false })
  @IsOptional()
  @IsString()
  accessToken?: string;

  @ApiProperty({ description: 'Additional configuration data', required: false })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}
