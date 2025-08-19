import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

interface MicrosoftUser {
  id: string;
  displayName: string;
  mail: string;
  userPrincipalName: string;
}

interface TeamsMeeting {
  id: string;
  subject: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  joinUrl?: string;
  onlineMeeting?: {
    joinUrl: string;
    conferenceId?: string;
  };
  attendees?: Array<{
    emailAddress: {
      address: string;
      name?: string;
    };
    status: {
      response: string;
    };
  }>;
}

interface TeamsChannel {
  id: string;
  displayName: string;
  description?: string;
  webUrl?: string;
}

interface TeamsIntegrationConfig {
  userId: string;
  userEmail: string;
  userName: string;
  tenantId: string;
  organizationId: string;
}

@Injectable()
export class TeamsService {
  private readonly graphApiUrl = 'https://graph.microsoft.com/v1.0';

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async connect(accessToken: string, userId: string): Promise<any> {
    try {
      // Verify the access token and get user info
      const userInfo = await this.getUserInfo(accessToken);
      
      // Get platform ID for Teams
      const platform = await this.prisma.platform.findUnique({
        where: { name: 'teams' }
      });

      if (!platform) {
        throw new BadRequestException('Teams platform not configured');
      }

      return {
        platformId: platform.id,
        accessToken,
        refreshToken: null, // Microsoft Graph tokens are handled differently
        config: {
          userId: userInfo.id,
          userEmail: userInfo.mail || userInfo.userPrincipalName,
          userName: userInfo.displayName,
          tenantId: userInfo.id.split('@')[1]?.split('.')[0] || '',
          organizationId: userInfo.id,
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to connect to Teams: ${error.message}`);
    }
  }

  async disconnect(accessToken: string): Promise<void> {
    try {
      // Revoke the access token
      await axios.post('https://login.microsoftonline.com/common/oauth2/v2.0/logout', {
        client_id: this.configService.get<string>('MICROSOFT_CLIENT_ID'),
        post_logout_redirect_uri: this.configService.get<string>('MICROSOFT_REDIRECT_URI'),
      });
      console.log('Teams token revoked successfully');
    } catch (error) {
      console.error('Error revoking Teams token:', error.message);
    }
  }

  private async getUserInfo(accessToken: string): Promise<MicrosoftUser> {
    const response = await axios.get(`${this.graphApiUrl}/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  }

  async getUpcomingMeetings(accessToken: string, maxResults: number = 10): Promise<TeamsMeeting[]> {
    try {
      const now = new Date();
      const timeMin = now.toISOString();
      const timeMax = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days from now

      const response = await axios.get(
        `${this.graphApiUrl}/me/calendarView?startDateTime=${timeMin}&endDateTime=${timeMax}&$top=${maxResults}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.value.filter((event: any) => 
        event.isOnlineMeeting || 
        event.onlineMeeting?.joinUrl ||
        event.joinUrl
      );
    } catch (error) {
      throw new BadRequestException(`Failed to get upcoming meetings: ${error.message}`);
    }
  }

  async getMeetingDetails(accessToken: string, eventId: string): Promise<TeamsMeeting> {
    try {
      const response = await axios.get(
        `${this.graphApiUrl}/me/events/${eventId}`,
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
      subject: string;
      startTime: string;
      endTime: string;
      attendees?: string[];
      body?: string;
      isOnlineMeeting?: boolean;
    }
  ): Promise<TeamsMeeting> {
    try {
      const event = {
        subject: meetingData.subject,
        start: {
          dateTime: meetingData.startTime,
          timeZone: 'UTC',
        },
        end: {
          dateTime: meetingData.endTime,
          timeZone: 'UTC',
        },
        body: {
          contentType: 'HTML',
          content: meetingData.body || '',
        },
        attendees: meetingData.attendees?.map(email => ({
          emailAddress: {
            address: email,
          },
          type: 'required',
        })),
        isOnlineMeeting: meetingData.isOnlineMeeting ?? true,
        onlineMeetingProvider: 'teamsForBusiness',
      };

      const response = await axios.post(
        `${this.graphApiUrl}/me/events`,
        event,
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
    eventId: string,
    updates: {
      subject?: string;
      startTime?: string;
      endTime?: string;
      body?: string;
      attendees?: string[];
    }
  ): Promise<TeamsMeeting> {
    try {
      const event: any = {};
      
      if (updates.subject) event.subject = updates.subject;
      if (updates.startTime) event.start = { dateTime: updates.startTime, timeZone: 'UTC' };
      if (updates.endTime) event.end = { dateTime: updates.endTime, timeZone: 'UTC' };
      if (updates.body) event.body = { contentType: 'HTML', content: updates.body };
      if (updates.attendees) {
        event.attendees = updates.attendees.map(email => ({
          emailAddress: { address: email },
          type: 'required',
        }));
      }

      const response = await axios.patch(
        `${this.graphApiUrl}/me/events/${eventId}`,
        event,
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

  async deleteMeeting(accessToken: string, eventId: string): Promise<void> {
    try {
      await axios.delete(
        `${this.graphApiUrl}/me/events/${eventId}`,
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

  async getTeamsChannels(accessToken: string): Promise<TeamsChannel[]> {
    try {
      const response = await axios.get(
        `${this.graphApiUrl}/me/joinedTeams`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const teams = response.data.value;
      const allChannels: TeamsChannel[] = [];

      for (const team of teams) {
        try {
          const channelsResponse = await axios.get(
            `${this.graphApiUrl}/teams/${team.id}/channels`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );
          allChannels.push(...channelsResponse.data.value);
        } catch (channelError) {
          console.error(`Failed to get channels for team ${team.id}:`, channelError.message);
        }
      }

      return allChannels;
    } catch (error) {
      throw new BadRequestException(`Failed to get Teams channels: ${error.message}`);
    }
  }

  async sendChannelMessage(
    accessToken: string,
    teamId: string,
    channelId: string,
    message: string
  ) {
    try {
      const chatMessage = {
        body: {
          content: message,
          contentType: 'html',
        },
      };

      const response = await axios.post(
        `${this.graphApiUrl}/teams/${teamId}/channels/${channelId}/messages`,
        chatMessage,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to send channel message: ${error.message}`);
    }
  }

  async getMeetingParticipants(accessToken: string, eventId: string): Promise<Array<{ email: string; name?: string; responseStatus?: string }>> {
    try {
      const event = await this.getMeetingDetails(accessToken, eventId);
      return event.attendees?.map(attendee => ({
        email: attendee.emailAddress.address,
        name: attendee.emailAddress.name,
        responseStatus: attendee.status.response,
      })) || [];
    } catch (error) {
      throw new BadRequestException(`Failed to get meeting participants: ${error.message}`);
    }
  }

  async syncMeetingWithDatabase(
    userId: string,
    teamsEventId: string,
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

  async getMyTeams(accessToken: string) {
    try {
      const response = await axios.get(
        `${this.graphApiUrl}/me/joinedTeams`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data.value;
    } catch (error) {
      throw new BadRequestException(`Failed to get Teams: ${error.message}`);
    }
  }

  async getTeamMembers(accessToken: string, teamId: string) {
    try {
      const response = await axios.get(
        `${this.graphApiUrl}/teams/${teamId}/members`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data.value;
    } catch (error) {
      throw new BadRequestException(`Failed to get team members: ${error.message}`);
    }
  }

  async createChannel(
    accessToken: string,
    teamId: string,
    channelData: {
      displayName: string;
      description?: string;
      isPrivate?: boolean;
    }
  ) {
    try {
      const channel = {
        displayName: channelData.displayName,
        description: channelData.description,
        membershipType: channelData.isPrivate ? 'private' : 'standard',
      };

      const response = await axios.post(
        `${this.graphApiUrl}/teams/${teamId}/channels`,
        channel,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to create channel: ${error.message}`);
    }
  }

  async getOnlineMeetingInfo(accessToken: string, meetingId: string) {
    try {
      const response = await axios.get(
        `${this.graphApiUrl}/communications/callRecords/${meetingId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to get online meeting info: ${error.message}`);
    }
  }
}
