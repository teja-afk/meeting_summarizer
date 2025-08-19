import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ZoomService } from './services/zoom.service';
import { TeamsService } from './services/teams.service';
import { GoogleMeetService } from './services/google-meet.service';
import { SalesforceService } from './services/salesforce.service';
import { AsanaService } from './services/asana.service';
import { SlackService } from './services/slack.service';
import { ConnectIntegrationDto, IntegrationPlatform } from './dto/connect-integration.dto';

@Injectable()
export class IntegrationsService {
  constructor(
    private prisma: PrismaService,
    private zoomService: ZoomService,
    private teamsService: TeamsService,
    private googleMeetService: GoogleMeetService,
    private salesforceService: SalesforceService,
    private asanaService: AsanaService,
    private slackService: SlackService,
  ) {}

  async getUserIntegrations(userId: string) {
    const integrations = await this.prisma.userIntegration.findMany({
      where: { userId },
      include: {
        platform: true,
      },
    });

    return integrations.map(integration => ({
      id: integration.id,
      platform: integration.platform.name,
      status: integration.status,
      connectedAt: integration.connectedAt,
      lastSyncAt: integration.lastSyncAt,
      config: integration.config,
    }));
  }

  async connectIntegration(connectDto: ConnectIntegrationDto, userId: string) {
    const { platform, code, accessToken, config } = connectDto;

    // Check if integration already exists
    const existingIntegration = await this.prisma.userIntegration.findFirst({
      where: {
        userId,
        platform: {
          name: platform,
        },
      },
    });

    if (existingIntegration) {
      throw new BadRequestException(`Integration with ${platform} already exists`);
    }

    let integrationData: any = {};

    switch (platform) {
      case IntegrationPlatform.ZOOM:
        if (accessToken) {
          integrationData = await this.zoomService.connect(accessToken, userId);
        } else {
          throw new BadRequestException('Access token required for Zoom integration');
        }
        break;

      case IntegrationPlatform.TEAMS:
        if (accessToken) {
          integrationData = await this.teamsService.connect(accessToken, userId);
        } else {
          throw new BadRequestException('Access token required for Teams integration');
        }
        break;

      case IntegrationPlatform.GOOGLE_MEET:
        if (accessToken) {
          integrationData = await this.googleMeetService.connect(accessToken, userId);
        } else {
          throw new BadRequestException('Access token required for Google Meet integration');
        }
        break;

      case IntegrationPlatform.SALESFORCE:
        if (accessToken && config?.instanceUrl) {
          integrationData = await this.salesforceService.connect(accessToken, { instanceUrl: config.instanceUrl }, userId);
        } else {
          throw new BadRequestException('Access token and instance URL required for Salesforce integration');
        }
        break;

      case IntegrationPlatform.ASANA:
        if (accessToken) {
          integrationData = await this.asanaService.connect(accessToken, userId);
        } else {
          throw new BadRequestException('Access token required for Asana integration');
        }
        break;

      case IntegrationPlatform.SLACK:
    // if (accessToken) {
    //   integrationData = await this.slackService.connect(accessToken, config, userId);
    // } else {
    //   throw new BadRequestException('Access token required for Slack integration');
    // }
        break;

      default:
        throw new BadRequestException(`Unsupported platform: ${platform}`);
    }

    // Create or update integration record
    const integration = await this.prisma.userIntegration.create({
      data: {
        userId,
        platformId: integrationData.platformId,
        status: 'CONNECTED',
        accessToken: integrationData.accessToken,
        refreshToken: integrationData.refreshToken,
        config: integrationData.config || {},
        connectedAt: new Date(),
        lastSyncAt: new Date(),
      },
      include: {
        platform: true,
      },
    });

    return {
      id: integration.id,
      platform: integration.platform.name,
      status: integration.status,
      connectedAt: integration.connectedAt,
      config: integration.config,
    };
  }

  async disconnectIntegration(platform: string, userId: string) {
    const integration = await this.prisma.userIntegration.findFirst({
      where: {
        userId,
        platform: {
          name: platform,
        },
      },
    });

    if (!integration) {
      throw new NotFoundException(`Integration with ${platform} not found`);
    }

    // Disconnect from the platform
    switch (platform) {
      case IntegrationPlatform.ZOOM:
        await this.zoomService.disconnect(integration.accessToken);
        break;
      case IntegrationPlatform.TEAMS:
        await this.teamsService.disconnect(integration.accessToken);
        break;
      case IntegrationPlatform.GOOGLE_MEET:
        await this.googleMeetService.disconnect(integration.accessToken);
        break;
      case IntegrationPlatform.SALESFORCE:
        await this.salesforceService.disconnect(integration.accessToken);
        break;
      case IntegrationPlatform.ASANA:
        await this.asanaService.disconnect(integration.accessToken);
        break;
      case IntegrationPlatform.SLACK:
        await this.slackService.disconnect(integration.accessToken);
        break;
    }

    // Delete integration record
    await this.prisma.userIntegration.delete({
      where: { id: integration.id },
    });

    return { message: `Integration with ${platform} disconnected successfully` };
  }

  // OAuth flow methods are now handled directly by the frontend
  // The services now use direct access token connections

  async connectSalesforce(body: { accessToken: string; instanceUrl: string }, userId: string) {
    return this.salesforceService.connect(body.accessToken, { instanceUrl: body.instanceUrl }, userId);
  }

  async connectAsana(body: { accessToken: string }, userId: string) {
    return this.asanaService.connect(body.accessToken, userId);
  }

  async connectSlack(body: { accessToken: string; teamId: string }, userId: string) {
    return this.slackService.connect(body.accessToken, { teamId: body.teamId }, userId);
  }
}
