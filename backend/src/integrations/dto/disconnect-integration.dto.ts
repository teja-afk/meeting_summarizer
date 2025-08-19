import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IntegrationPlatform } from './connect-integration.dto';

export class DisconnectIntegrationDto {
  @ApiProperty({ enum: IntegrationPlatform, description: 'Platform to disconnect' })
  @IsEnum(IntegrationPlatform)
  platform: IntegrationPlatform;

  @ApiProperty({ description: 'Reason for disconnection', required: false })
  @IsString()
  reason?: string;
}
