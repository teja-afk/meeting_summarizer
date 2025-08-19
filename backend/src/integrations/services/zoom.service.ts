import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

interface ZoomUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  account_id: string;
  type: number;
  pmi: number;
  timezone: string;
  verified: number;
  dept: string;
  created_at: string;
  last_login_time: string;
  last_client_version: string;
  pic_url: string;
  host_key: string;
  jid: string;
  group_ids: string[];
  im_group_ids: string[];
  account_type: string;
}

interface ZoomMeeting {
  id: number;
  topic: string;
  type: number;
  start_time: string;
  duration: number;
  timezone: string;
  host_email: string;
  settings: {
    host_video: boolean;
    participant_video: boolean;
    join_before_host: boolean;
    mute_upon_entry: boolean;
    watermark: boolean;
    use_pmi: boolean;
    approval_type: number;
    audio: string;
    auto_recording: string;
    waiting_room: boolean;
  };
  start_url: string;
  join_url: string;
  password: string;
  h323_password: string;
  pstn_password: string;
  encrypted_password: string;
  status: string;
  tracking_fields: any[];
  occurrences: any[];
  recurrence: any;
}

interface ZoomRecording {
  id: string;
  meeting_id: string;
  recording_start: string;
  recording_end: string;
  file_type: string;
  file_size: number;
  play_url: string;
  download_url: string;
  status: string;
  recording_type: string;
}

interface ZoomIntegrationConfig {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  accountId: string;
  timezone: string;
}

@Injectable()
export class ZoomService {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.clientId = this.configService.get<string>('ZOOM_CLIENT_ID');
    this.clientSecret = this.configService.get<string>('ZOOM_CLIENT_SECRET');
    this.redirectUri = this.configService.get<string>('ZOOM_REDIRECT_URI');
  }

  async connect(accessToken: string, userId: string): Promise<any> {
    try {
      // Verify the access token and get user info
      const userInfo = await this.getUserInfo(accessToken);
      
      // Get platform ID for Zoom
      const platform = await this.prisma.platform.findUnique({
        where: { name: 'zoom' }
      });

      if (!platform) {
        throw new BadRequestException('Zoom platform not configured');
      }

      return {
        platformId: platform.id,
        accessToken,
        refreshToken: null, // Zoom tokens are handled differently
        config: {
          userId: userInfo.id,
          email: userInfo.email,
          firstName: userInfo.first_name,
          lastName: userInfo.last_name,
          accountId: userInfo.account_id,
          timezone: userInfo.timezone,
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to connect to Zoom: ${error.message}`);
    }
  }

  async disconnect(accessToken: string): Promise<void> {
    try {
      // Revoke the access token
      await axios.post('https://zoom.us/oauth/revoke', {
        token: accessToken,
      }, {
        auth: {
          username: this.clientId,
          password: this.clientSecret,
        },
      });
      console.log('Zoom token revoked successfully');
    } catch (error) {
      console.error('Error revoking Zoom token:', error.message);
    }
  }

  private async getUserInfo(accessToken: string): Promise<ZoomUser> {
    const response = await axios.get('https://api.zoom.us/v2/users/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    return response.data;
  }

  async getUpcomingMeetings(accessToken: string, maxResults: number = 10): Promise<ZoomMeeting[]> {
    try {
      const now = new Date();
      const from = now.toISOString();
      const to = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days from now

      const response = await axios.get(
        `https://api.zoom.us/v2/users/me/meetings?type=scheduled&from=${from}&to=${to}&page_size=${maxResults}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.meetings;
    } catch (error) {
      throw new BadRequestException(`Failed to get upcoming meetings: ${error.message}`);
    }
  }

  async getMeetingDetails(accessToken: string, meetingId: string): Promise<ZoomMeeting> {
    try {
      const response = await axios.get(
        `https://api.zoom.us/v2/meetings/${meetingId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to get meeting details: ${error.message}`);
    }
  }

  async createMeeting(
    accessToken: string,
    meetingData: {
      topic: string;
      type: number;
      startTime: string;
      duration: number;
      timezone?: string;
      password?: string;
      settings?: {
        hostVideo?: boolean;
        participantVideo?: boolean;
        joinBeforeHost?: boolean;
        muteUponEntry?: boolean;
        watermark?: boolean;
        usePmi?: boolean;
        approvalType?: number;
        audio?: string;
        autoRecording?: string;
        waitingRoom?: boolean;
      };
    }
  ): Promise<ZoomMeeting> {
    try {
      const meeting = {
        topic: meetingData.topic,
        type: meetingData.type,
        start_time: meetingData.startTime,
        duration: meetingData.duration,
        timezone: meetingData.timezone || 'UTC',
        password: meetingData.password,
        settings: {
          host_video: meetingData.settings?.hostVideo ?? true,
          participant_video: meetingData.settings?.participantVideo ?? true,
          join_before_host: meetingData.settings?.joinBeforeHost ?? false,
          mute_upon_entry: meetingData.settings?.muteUponEntry ?? false,
          watermark: meetingData.settings?.watermark ?? false,
          use_pmi: meetingData.settings?.usePmi ?? false,
          approval_type: meetingData.settings?.approvalType ?? 0,
          audio: meetingData.settings?.audio ?? 'both',
          auto_recording: meetingData.settings?.autoRecording ?? 'none',
          waiting_room: meetingData.settings?.waitingRoom ?? false,
        },
      };

      const response = await axios.post(
        'https://api.zoom.us/v2/users/me/meetings',
        meeting,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to create meeting: ${error.message}`);
    }
  }

  async updateMeeting(
    accessToken: string,
    meetingId: string,
    updates: {
      topic?: string;
      startTime?: string;
      duration?: number;
      timezone?: string;
      password?: string;
      settings?: any;
    }
  ): Promise<ZoomMeeting> {
    try {
      const response = await axios.patch(
        `https://api.zoom.us/v2/meetings/${meetingId}`,
        updates,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to update meeting: ${error.message}`);
    }
  }

  async deleteMeeting(accessToken: string, meetingId: string): Promise<void> {
    try {
      await axios.delete(
        `https://api.zoom.us/v2/meetings/${meetingId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    } catch (error) {
      throw new BadRequestException(`Failed to delete meeting: ${error.message}`);
    }
  }

  async getMeetingRecordings(accessToken: string, meetingId: string): Promise<ZoomRecording[]> {
    try {
      const response = await axios.get(
        `https://api.zoom.us/v2/meetings/${meetingId}/recordings`,
        {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        }
      );

      return response.data.recording_files;
    } catch (error) {
      throw new BadRequestException(`Failed to get meeting recordings: ${error.message}`);
    }
  }

  async getMeetingParticipants(accessToken: string, meetingId: string): Promise<any[]> {
    try {
      const response = await axios.get(
        `https://api.zoom.us/v2/report/meetings/${meetingId}/participants`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.participants;
    } catch (error) {
      throw new BadRequestException(`Failed to get meeting participants: ${error.message}`);
    }
  }

  async syncMeetingWithDatabase(
    userId: string,
    zoomMeetingId: string,
    meetingData: {
      title: string;
      description?: string;
      startTime: Date;
      endTime: Date;
      participants?: string[];
      meetingUrl?: string;
    }
  ) {
    try {
      // Check if meeting already exists by title and start time
      const existingMeeting = await this.prisma.meeting.findFirst({
        where: {
          userId,
          title: meetingData.title,
          startTime: meetingData.startTime,
        },
      });

      if (existingMeeting) {
        // Update existing meeting
        return await this.prisma.meeting.update({
          where: { id: existingMeeting.id },
          data: {
            title: meetingData.title,
            description: meetingData.description,
            startTime: meetingData.startTime,
            endTime: meetingData.endTime,
            status: 'SCHEDULED',
          },
        });
      } else {
        // Create new meeting
        return await this.prisma.meeting.create({
          data: {
            userId,
            title: meetingData.title,
            description: meetingData.description,
            startTime: meetingData.startTime,
            endTime: meetingData.endTime,
            status: 'SCHEDULED',
          },
        });
      }
    } catch (error) {
      console.error('Error syncing meeting with database:', error);
      throw new BadRequestException(`Failed to sync meeting: ${error.message}`);
    }
  }

  async createWebhook(
    accessToken: string,
    webhookUrl: string,
    events: string[] = ['meeting.started', 'meeting.ended', 'recording.completed']
  ) {
    try {
      const response = await axios.post(
        'https://api.zoom.us/v2/webhooks',
        {
        url: webhookUrl,
          events: events,
        },
        {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to create Zoom webhook: ${error.message}`);
    }
  }

  async getWebhooks(accessToken: string) {
    try {
      const response = await axios.get(
        'https://api.zoom.us/v2/webhooks',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.webhooks;
    } catch (error) {
      throw new BadRequestException(`Failed to get Zoom webhooks: ${error.message}`);
    }
  }

  async deleteWebhook(accessToken: string, webhookId: string) {
    try {
      await axios.delete(
        `https://api.zoom.us/v2/webhooks/${webhookId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    } catch (error) {
      throw new BadRequestException(`Failed to delete Zoom webhook: ${error.message}`);
    }
  }

  async getMeetingReports(accessToken: string, from: string, to: string) {
    try {
      const response = await axios.get(
        `https://api.zoom.us/v2/report/meetings?from=${from}&to=${to}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.meetings;
    } catch (error) {
      throw new BadRequestException(`Failed to get meeting reports: ${error.message}`);
    }
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      const response = await axios.post(
        'https://zoom.us/oauth/token',
        {
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
        },
        {
          auth: {
            username: this.clientId,
            password: this.clientSecret,
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to refresh Zoom token: ${error.message}`);
    }
  }
}
