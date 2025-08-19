import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
  conferenceData?: {
    entryPoints?: Array<{
      entryPointType: string;
      uri: string;
      label?: string;
    }>;
    conferenceId?: string;
  };
  hangoutLink?: string;
  meetLink?: string;
}

interface GoogleIntegrationConfig {
  userId: string;
  userEmail: string;
  userName: string;
  userPicture?: string;
  calendarId: string;
  timezone: string;
}

@Injectable()
export class GoogleMeetService {
  private readonly baseUrl = 'https://www.googleapis.com';
  private readonly calendarApiUrl = 'https://www.googleapis.com/calendar/v3';

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async connect(accessToken: string, userId: string): Promise<any> {
    try {
      // Verify the access token and get user info
      const userInfo = await this.getUserInfo(accessToken);
      
      // Get user's calendar info
      const calendarInfo = await this.getPrimaryCalendar(accessToken);
      
      // Get platform ID for Google
      const platform = await this.prisma.platform.findUnique({
        where: { name: 'google' }
      });

      if (!platform) {
        throw new BadRequestException('Google platform not configured');
      }

      return {
        platformId: platform.id,
        accessToken,
        refreshToken: null, // Google OAuth2 tokens are handled differently
        config: {
          userId: userInfo.id,
          userEmail: userInfo.email,
          userName: userInfo.name,
          userPicture: userInfo.picture,
          calendarId: calendarInfo.id,
          timezone: calendarInfo.timeZone,
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to connect to Google: ${error.message}`);
    }
  }

  async disconnect(accessToken: string): Promise<void> {
    try {
      // Revoke the access token
      await axios.post('https://oauth2.googleapis.com/revoke', {
        token: accessToken,
      });
      console.log('Google token revoked successfully');
    } catch (error) {
      console.error('Error revoking Google token:', error.message);
    }
  }

  private async getUserInfo(accessToken: string): Promise<GoogleUser> {
    const response = await axios.get(`${this.baseUrl}/oauth2/v2/userinfo`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  }

  private async getPrimaryCalendar(accessToken: string) {
    const response = await axios.get(`${this.calendarApiUrl}/users/me/calendarList/primary`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  }

  async getUpcomingMeetings(accessToken: string, maxResults: number = 10): Promise<GoogleCalendarEvent[]> {
    try {
      const now = new Date();
      const timeMin = now.toISOString();
      const timeMax = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days from now

      const response = await axios.get(
        `${this.calendarApiUrl}/calendars/primary/events`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          params: {
            timeMin,
            timeMax,
            maxResults,
            singleEvents: true,
            orderBy: 'startTime',
            conferenceDataVersion: 1,
          },
        }
      );

      return response.data.items.filter((event: any) => 
        event.conferenceData?.entryPoints?.some((ep: any) => ep.entryPointType === 'video') ||
        event.hangoutLink ||
        event.meetLink
      );
    } catch (error) {
      throw new BadRequestException(`Failed to get upcoming meetings: ${error.message}`);
    }
  }

  async getMeetingDetails(accessToken: string, eventId: string): Promise<GoogleCalendarEvent> {
    try {
      const response = await axios.get(
        `${this.calendarApiUrl}/calendars/primary/events/${eventId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          params: {
            conferenceDataVersion: 1,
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
      summary: string;
      description?: string;
      startTime: string;
      endTime: string;
      attendees?: string[];
      timezone?: string;
    }
  ): Promise<GoogleCalendarEvent> {
    try {
      const event = {
        summary: meetingData.summary,
        description: meetingData.description,
        start: {
          dateTime: meetingData.startTime,
          timeZone: meetingData.timezone || 'UTC',
        },
        end: {
          dateTime: meetingData.endTime,
          timeZone: meetingData.timezone || 'UTC',
        },
        attendees: meetingData.attendees?.map(email => ({ email })),
        conferenceData: {
          createRequest: {
            requestId: `meeting-${Date.now()}`,
            conferenceSolutionKey: {
              type: 'hangoutsMeet',
            },
          },
        },
      };

      const response = await axios.post(
        `${this.calendarApiUrl}/calendars/primary/events`,
        event,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          params: {
            conferenceDataVersion: 1,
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
      summary?: string;
      description?: string;
      startTime?: string;
      endTime?: string;
      attendees?: string[];
    }
  ): Promise<GoogleCalendarEvent> {
    try {
      const event: any = {};
      
      if (updates.summary) event.summary = updates.summary;
      if (updates.description) event.description = updates.description;
      if (updates.startTime) event.start = { dateTime: updates.startTime };
      if (updates.endTime) event.end = { dateTime: updates.endTime };
      if (updates.attendees) event.attendees = updates.attendees.map(email => ({ email }));

      const response = await axios.patch(
        `${this.calendarApiUrl}/calendars/primary/events/${eventId}`,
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
        `${this.calendarApiUrl}/calendars/primary/events/${eventId}`,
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

  async getMeetingParticipants(accessToken: string, eventId: string): Promise<Array<{ email: string; displayName?: string; responseStatus?: string }>> {
    try {
      const event = await this.getMeetingDetails(accessToken, eventId);
      return event.attendees || [];
    } catch (error) {
      throw new BadRequestException(`Failed to get meeting participants: ${error.message}`);
    }
  }

  async syncMeetingWithDatabase(
    userId: string,
    googleEventId: string,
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

  async getCalendarList(accessToken: string) {
    try {
      const response = await axios.get(`${this.calendarApiUrl}/users/me/calendarList`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data.items;
    } catch (error) {
      throw new BadRequestException(`Failed to get calendar list: ${error.message}`);
    }
  }

  async getFreeBusy(
    accessToken: string,
    timeMin: string,
    timeMax: string,
    items: Array<{ id: string }>
  ) {
    try {
      const response = await axios.post(
        `${this.calendarApiUrl}/freeBusy`,
        {
          timeMin,
          timeMax,
          items,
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
      throw new BadRequestException(`Failed to get free/busy information: ${error.message}`);
    }
	}
}
