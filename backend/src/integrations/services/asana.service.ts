import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import axios from 'axios';

interface AsanaUser {
  gid: string;
  name: string;
  email: string;
  workspaces: Array<{
    gid: string;
    name: string;
  }>;
}

interface AsanaProject {
  gid: string;
  name: string;
  team?: {
    gid: string;
    name: string;
  };
}

interface AsanaTask {
  gid: string;
  name: string;
  completed: boolean;
  due_on?: string;
  assignee?: {
    gid: string;
    name: string;
  };
  projects: Array<{
    gid: string;
    name: string;
  }>;
}

interface AsanaIntegrationConfig {
  userId: string;
  userName: string;
  email: string;
  workspaces: Array<{
    gid: string;
    name: string;
  }>;
}

@Injectable()
export class AsanaService {
  private readonly baseUrl = 'https://app.asana.com/api/1.0';

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async connect(accessToken: string, userId: string): Promise<any> {
    try {
      // Verify the access token and get user info
      const userInfo = await this.getUserInfo(accessToken);
      
      // Get platform ID for Asana
      const platform = await this.prisma.platform.findUnique({
        where: { name: 'asana' }
      });

      if (!platform) {
        throw new BadRequestException('Asana platform not configured');
      }

      return {
        platformId: platform.id,
        accessToken,
        refreshToken: null, // Asana uses long-lived personal access tokens
        config: {
          userId: userInfo.gid,
          userName: userInfo.name,
          email: userInfo.email,
          workspaces: userInfo.workspaces,
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to connect to Asana: ${error.message}`);
    }
  }

  async disconnect(accessToken: string): Promise<void> {
    try {
      // For Asana personal access tokens, we just remove the token
      // There's no revoke endpoint for personal access tokens
      console.log('Asana token disconnected');
    } catch (error) {
      console.error('Error disconnecting Asana token:', error.message);
    }
  }

  private async getUserInfo(accessToken: string): Promise<AsanaUser> {
    const response = await axios.get(`${this.baseUrl}/users/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data.data;
  }

  async getWorkspaces(accessToken: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/workspaces`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to get Asana workspaces: ${error.message}`);
    }
  }

  async getProjects(accessToken: string, workspaceId: string): Promise<AsanaProject[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/projects?workspace=${workspaceId}&opt_fields=name,team.name`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to get Asana projects: ${error.message}`);
    }
  }

  async createTask(
    accessToken: string,
    taskData: {
      name: string;
      notes?: string;
      assignee?: string;
      due_on?: string;
      projects?: string[];
      workspace: string;
    }
  ) {
    try {
      const task = {
        data: {
          name: taskData.name,
          notes: taskData.notes,
          assignee: taskData.assignee,
          due_on: taskData.due_on,
          projects: taskData.projects,
          workspace: taskData.workspace,
        },
      };

      const response = await axios.post(`${this.baseUrl}/tasks`, task, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to create Asana task: ${error.message}`);
    }
  }

  async updateTask(
    accessToken: string,
    taskId: string,
    updates: {
      name?: string;
      notes?: string;
      completed?: boolean;
      assignee?: string;
      due_on?: string;
    }
  ) {
    try {
      const response = await axios.put(
        `${this.baseUrl}/tasks/${taskId}`,
        { data: updates },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to update Asana task: ${error.message}`);
    }
  }

  async getTasks(
    accessToken: string,
    projectId?: string,
    assignee?: string,
    completed?: boolean
  ): Promise<AsanaTask[]> {
    try {
      let url = `${this.baseUrl}/tasks?opt_fields=name,completed,due_on,assignee.name,projects.name`;
      
      if (projectId) {
        url += `&project=${projectId}`;
      }
      if (assignee) {
        url += `&assignee=${assignee}`;
      }
      if (completed !== undefined) {
        url += `&completed_since=${completed ? 'now' : '2020-01-01'}`;
      }

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to get Asana tasks: ${error.message}`);
    }
  }

  async addCommentToTask(
    accessToken: string,
    taskId: string,
    comment: string
  ) {
    try {
      const story = {
        data: {
          text: comment,
          type: 'comment',
        },
      };

      const response = await axios.post(
        `${this.baseUrl}/tasks/${taskId}/stories`,
        story,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to add comment to Asana task: ${error.message}`);
    }
  }

  async createProject(
    accessToken: string,
    projectData: {
      name: string;
      notes?: string;
      team?: string;
      workspace: string;
      privacy_setting?: 'public_to_workspace' | 'public_to_team' | 'private';
    }
  ) {
    try {
      const project = {
        data: {
          name: projectData.name,
          notes: projectData.notes,
          team: projectData.team,
          workspace: projectData.workspace,
          privacy_setting: projectData.privacy_setting || 'public_to_workspace',
        },
      };

      const response = await axios.post(`${this.baseUrl}/projects`, project, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to create Asana project: ${error.message}`);
    }
  }

  async syncActionItemsWithAsana(
    userId: string,
    meetingId: string,
    actionItems: Array<{
      description: string;
      assignee?: string;
      dueDate?: string;
      priority?: string;
    }>
  ) {
    try {
      // Get user's Asana integration
      const integration = await this.prisma.userIntegration.findFirst({
        where: {
          userId,
          platform: {
            name: 'asana',
          },
          status: 'CONNECTED',
        },
        include: {
          platform: true,
        },
      });

      if (!integration) {
        throw new BadRequestException('Asana integration not found');
      }

      const { accessToken, config } = integration;
      const asanaConfig = config as unknown as AsanaIntegrationConfig;
      const workspaceId = asanaConfig.workspaces?.[0]?.gid;

      if (!workspaceId) {
        throw new BadRequestException('No Asana workspace configured');
      }

      const createdTasks = [];

      // Create tasks for each action item
      for (const actionItem of actionItems) {
        try {
          const task = await this.createTask(accessToken, {
            name: actionItem.description,
            notes: `Created from meeting: ${meetingId}\nPriority: ${actionItem.priority || 'Medium'}`,
            due_on: actionItem.dueDate,
            workspace: workspaceId,
          });

          createdTasks.push({
            actionItem: actionItem.description,
            asanaTaskId: task.gid,
            asanaTaskUrl: `https://app.asana.com/0/${task.gid}/${task.gid}`,
          });

          // Update action item in database with Asana task ID
          await this.prisma.actionItem.updateMany({
            where: {
              meetingId,
              description: actionItem.description,
            },
            data: {
              // Add Asana task ID to action item (you might need to add this field to schema)
            },
          });
        } catch (taskError) {
          console.error(`Failed to create Asana task for action item: ${actionItem.description}`, taskError);
          createdTasks.push({
            actionItem: actionItem.description,
            error: taskError.message,
          });
        }
      }

      return {
        success: true,
        createdTasks,
        totalActionItems: actionItems.length,
        successfulTasks: createdTasks.filter(task => !task.error).length,
      };
    } catch (error) {
      console.error('Error syncing action items with Asana:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async getTeamMembers(accessToken: string, teamId: string) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/teams/${teamId}/users?opt_fields=name,email`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data.data;
    } catch (error) {
      throw new BadRequestException(`Failed to get Asana team members: ${error.message}`);
    }
  }

  async searchUsers(accessToken: string, workspaceId: string, query: string) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/users?workspace=${workspaceId}&opt_fields=name,email`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      // Filter users by name or email containing the query
      const users = response.data.data.filter(user => 
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase())
      );

      return users;
    } catch (error) {
      throw new BadRequestException(`Failed to search Asana users: ${error.message}`);
    }
  }
}