import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

interface SlackConfig {
  teamId: string;
  teamName?: string;
}

@Injectable()
export class SlackService {
  private readonly baseUrl = 'https://slack.com/api';

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async connect(accessToken: string, config: SlackConfig, userId: string): Promise<any> {
    try {
      const userInfo = await this.getUserInfo(accessToken);
      const teamInfo = await this.getTeamInfo(accessToken);
      
      const platform = await this.prisma.platform.findUnique({
        where: { name: 'slack' }
      });

      if (!platform) {
        throw new BadRequestException('Slack platform not configured');
      }

      return {
        platformId: platform.id,
        accessToken,
        refreshToken: null,
        config: {
          teamId: teamInfo.team.id,
          teamName: teamInfo.team.name,
          userId: userInfo.user.id,
          userName: userInfo.user.name,
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to connect to Slack: ${error.message}`);
    }
  }

  async disconnect(accessToken: string): Promise<void> {
    try {
      await axios.post(`${this.baseUrl}/auth.revoke`, null, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } catch (error) {
      console.error('Error revoking Slack token:', error.message);
    }
  }

  private async getUserInfo(accessToken: string): Promise<any> {
    const response = await axios.get(`${this.baseUrl}/auth.test`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error);
    }

    return response.data;
  }

  private async getTeamInfo(accessToken: string): Promise<any> {
    const response = await axios.get(`${this.baseUrl}/team.info`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error);
    }

    return response.data;
  }

  async sendMessage(accessToken: string, channelId: string, message: any): Promise<any> {
    try {
      const response = await axios.post(`${this.baseUrl}/chat.postMessage`, {
        channel: channelId,
        ...message
      }, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.data.ok) {
        throw new Error(response.data.error);
      }

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to send Slack message: ${error.message}`);
    }
  }

  async syncMeetingWithSlack(
    userId: string,
    meetingId: string,
    meetingData: {
      title: string;
      summary: string;
      actionItems: any[];
      participants: string[];
      startTime: string;
      endTime: string;
    }
  ) {
    try {
      const integration = await this.prisma.userIntegration.findFirst({
        where: {
          userId,
          platform: { name: 'slack' },
          status: 'CONNECTED',
        },
      });

      if (!integration) {
        throw new BadRequestException('Slack integration not found');
      }

      const { accessToken } = integration;
      
      const message = {
        text: `Meeting Summary: ${meetingData.title}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: `📋 ${meetingData.title}`,
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Summary:*\n${meetingData.summary}`,
            },
          },
        ],
      };

      const result = await this.sendMessage(accessToken, 'general', message);

      return {
        success: true,
        slackMessageId: result.ts,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
