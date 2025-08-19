import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

interface SalesforceConfig {
  instanceUrl: string;
  refreshToken?: string;
}

interface SalesforceContact {
  Id: string;
  Name: string;
  Email: string;
  Phone?: string;
  Account?: {
    Id: string;
    Name: string;
  };
}

interface SalesforceOpportunity {
  Id: string;
  Name: string;
  StageName: string;
  Amount: number;
  CloseDate: string;
  Account: {
    Id: string;
    Name: string;
  };
}

@Injectable()
export class SalesforceService {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async connect(accessToken: string, config: SalesforceConfig, userId: string): Promise<any> {
    try {
      // Verify the access token and get user info
      const userInfo = await this.getUserInfo(accessToken, config.instanceUrl);
      
      // Get platform ID for Salesforce
      const platform = await this.prisma.platform.findUnique({
        where: { name: 'salesforce' }
      });

      if (!platform) {
        throw new BadRequestException('Salesforce platform not configured');
      }

      return {
        platformId: platform.id,
        accessToken,
        refreshToken: config.refreshToken,
        config: {
          instanceUrl: config.instanceUrl,
          organizationId: userInfo.organization_id,
          userId: userInfo.user_id,
          username: userInfo.username,
          displayName: userInfo.display_name,
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to connect to Salesforce: ${error.message}`);
    }
  }

  async disconnect(accessToken: string): Promise<void> {
    try {
      // Revoke the access token
      await axios.post('https://login.salesforce.com/services/oauth2/revoke', 
        `token=${accessToken}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
    } catch (error) {
      // Log error but don't throw - token might already be revoked
      console.error('Error revoking Salesforce token:', error.message);
    }
  }

  private async getUserInfo(accessToken: string, instanceUrl: string) {
    const response = await axios.get(`${instanceUrl}/services/oauth2/userinfo`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  }

  async createActivity(
    accessToken: string, 
    instanceUrl: string, 
    meetingData: {
      subject: string;
      description: string;
      startTime: string;
      endTime: string;
      attendees: string[];
      relatedToId?: string;
    }
  ) {
    try {
      const activity = {
        Subject: meetingData.subject,
        Description: meetingData.description,
        ActivityDate: meetingData.startTime,
        Type: 'Meeting',
        Status: 'Completed',
        WhatId: meetingData.relatedToId, // Related opportunity or account
      };

      const response = await axios.post(
        `${instanceUrl}/services/data/v57.0/sobjects/Task`,
        activity,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to create Salesforce activity: ${error.message}`);
    }
  }

  async updateOpportunity(
    accessToken: string,
    instanceUrl: string,
    opportunityId: string,
    updates: {
      stageName?: string;
      amount?: number;
      closeDate?: string;
      description?: string;
    }
  ) {
    try {
      const response = await axios.patch(
        `${instanceUrl}/services/data/v57.0/sobjects/Opportunity/${opportunityId}`,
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
      throw new BadRequestException(`Failed to update Salesforce opportunity: ${error.message}`);
    }
  }

  async searchContacts(
    accessToken: string,
    instanceUrl: string,
    searchQuery: string
  ): Promise<SalesforceContact[]> {
    try {
      const soql = `SELECT Id, Name, Email, Phone, Account.Id, Account.Name FROM Contact WHERE Email LIKE '%${searchQuery}%' OR Name LIKE '%${searchQuery}%' LIMIT 10`;
      
      const response = await axios.get(
        `${instanceUrl}/services/data/v57.0/query?q=${encodeURIComponent(soql)}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.records;
    } catch (error) {
      throw new BadRequestException(`Failed to search Salesforce contacts: ${error.message}`);
    }
  }

  async getOpportunities(
    accessToken: string,
    instanceUrl: string,
    contactId?: string
  ): Promise<SalesforceOpportunity[]> {
    try {
      let soql = `SELECT Id, Name, StageName, Amount, CloseDate, Account.Id, Account.Name FROM Opportunity`;
      
      if (contactId) {
        soql += ` WHERE AccountId IN (SELECT AccountId FROM Contact WHERE Id = '${contactId}')`;
      }
      
      soql += ` ORDER BY LastModifiedDate DESC LIMIT 20`;

      const response = await axios.get(
        `${instanceUrl}/services/data/v57.0/query?q=${encodeURIComponent(soql)}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return response.data.records;
    } catch (error) {
      throw new BadRequestException(`Failed to get Salesforce opportunities: ${error.message}`);
    }
  }

  async createContact(
    accessToken: string,
    instanceUrl: string,
    contactData: {
      firstName: string;
      lastName: string;
      email: string;
      phone?: string;
      accountId?: string;
    }
  ) {
    try {
      const contact = {
        FirstName: contactData.firstName,
        LastName: contactData.lastName,
        Email: contactData.email,
        Phone: contactData.phone,
        AccountId: contactData.accountId,
      };

      const response = await axios.post(
        `${instanceUrl}/services/data/v57.0/sobjects/Contact`,
        contact,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to create Salesforce contact: ${error.message}`);
    }
  }

  async syncMeetingWithSalesforce(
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
      // Get user's Salesforce integration
      const integration = await this.prisma.userIntegration.findFirst({
        where: {
          userId,
          platform: {
            name: 'salesforce',
          },
          status: 'CONNECTED',
        },
        include: {
          platform: true,
        },
      });

      if (!integration) {
        throw new BadRequestException('Salesforce integration not found');
      }

      const { accessToken, config } = integration;
      const salesforceConfig = config as unknown as SalesforceConfig;
      const instanceUrl = salesforceConfig.instanceUrl;

      // Create activity in Salesforce
      const activity = await this.createActivity(
        accessToken,
        instanceUrl,
        {
          subject: meetingData.title,
          description: `${meetingData.summary}\n\nAction Items:\n${meetingData.actionItems.map(item => `- ${item.description}`).join('\n')}`,
          startTime: meetingData.startTime,
          endTime: meetingData.endTime,
          attendees: meetingData.participants,
        }
      );

      // Update meeting record with Salesforce activity ID
      await this.prisma.meeting.update({
        where: { id: meetingId },
        data: {
          insights: {
            ...meetingData,
            salesforceActivityId: activity.id,
          },
        },
      });

      return {
        success: true,
        salesforceActivityId: activity.id,
      };
    } catch (error) {
      console.error('Error syncing meeting with Salesforce:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async refreshAccessToken(refreshToken: string, instanceUrl: string) {
    try {
      const clientId = this.configService.get<string>('SALESFORCE_CLIENT_ID');
      const clientSecret = this.configService.get<string>('SALESFORCE_CLIENT_SECRET');

      const response = await axios.post(
        `${instanceUrl}/services/oauth2/token`,
        `grant_type=refresh_token&refresh_token=${refreshToken}&client_id=${clientId}&client_secret=${clientSecret}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(`Failed to refresh Salesforce token: ${error.message}`);
    }
  }
}