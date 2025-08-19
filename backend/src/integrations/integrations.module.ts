import { Module } from '@nestjs/common';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { ZoomService } from './services/zoom.service';
import { TeamsService } from './services/teams.service';
import { GoogleMeetService } from './services/google-meet.service';
import { SalesforceService } from './services/salesforce.service';
import { AsanaService } from './services/asana.service';
import { SlackService } from './services/slack.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [IntegrationsController],
  providers: [
    IntegrationsService,
    ZoomService,
    TeamsService,
    GoogleMeetService,
    SalesforceService,
    AsanaService,
    SlackService,
    PrismaService,
  ],
  exports: [IntegrationsService],
})
export class IntegrationsModule {}
