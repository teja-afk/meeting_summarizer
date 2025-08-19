"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AsanaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const axios_1 = require("axios");
let AsanaService = class AsanaService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.baseUrl = 'https://app.asana.com/api/1.0';
    }
    async connect(accessToken, userId) {
        try {
            const userInfo = await this.getUserInfo(accessToken);
            const platform = await this.prisma.platform.findUnique({
                where: { name: 'asana' }
            });
            if (!platform) {
                throw new common_1.BadRequestException('Asana platform not configured');
            }
            return {
                platformId: platform.id,
                accessToken,
                refreshToken: null,
                config: {
                    userId: userInfo.gid,
                    userName: userInfo.name,
                    email: userInfo.email,
                    workspaces: userInfo.workspaces,
                },
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to connect to Asana: ${error.message}`);
        }
    }
    async disconnect(accessToken) {
        try {
            console.log('Asana token disconnected');
        }
        catch (error) {
            console.error('Error disconnecting Asana token:', error.message);
        }
    }
    async getUserInfo(accessToken) {
        const response = await axios_1.default.get(`${this.baseUrl}/users/me`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        return response.data.data;
    }
    async getWorkspaces(accessToken) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/workspaces`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Asana workspaces: ${error.message}`);
        }
    }
    async getProjects(accessToken, workspaceId) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/projects?workspace=${workspaceId}&opt_fields=name,team.name`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Asana projects: ${error.message}`);
        }
    }
    async createTask(accessToken, taskData) {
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
            const response = await axios_1.default.post(`${this.baseUrl}/tasks`, task, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to create Asana task: ${error.message}`);
        }
    }
    async updateTask(accessToken, taskId, updates) {
        try {
            const response = await axios_1.default.put(`${this.baseUrl}/tasks/${taskId}`, { data: updates }, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to update Asana task: ${error.message}`);
        }
    }
    async getTasks(accessToken, projectId, assignee, completed) {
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
            const response = await axios_1.default.get(url, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Asana tasks: ${error.message}`);
        }
    }
    async addCommentToTask(accessToken, taskId, comment) {
        try {
            const story = {
                data: {
                    text: comment,
                    type: 'comment',
                },
            };
            const response = await axios_1.default.post(`${this.baseUrl}/tasks/${taskId}/stories`, story, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to add comment to Asana task: ${error.message}`);
        }
    }
    async createProject(accessToken, projectData) {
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
            const response = await axios_1.default.post(`${this.baseUrl}/projects`, project, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to create Asana project: ${error.message}`);
        }
    }
    async syncActionItemsWithAsana(userId, meetingId, actionItems) {
        try {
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
                throw new common_1.BadRequestException('Asana integration not found');
            }
            const { accessToken, config } = integration;
            const asanaConfig = config;
            const workspaceId = asanaConfig.workspaces?.[0]?.gid;
            if (!workspaceId) {
                throw new common_1.BadRequestException('No Asana workspace configured');
            }
            const createdTasks = [];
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
                    await this.prisma.actionItem.updateMany({
                        where: {
                            meetingId,
                            description: actionItem.description,
                        },
                        data: {},
                    });
                }
                catch (taskError) {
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
        }
        catch (error) {
            console.error('Error syncing action items with Asana:', error);
            return {
                success: false,
                error: error.message,
            };
        }
    }
    async getTeamMembers(accessToken, teamId) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/teams/${teamId}/users?opt_fields=name,email`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data.data;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get Asana team members: ${error.message}`);
        }
    }
    async searchUsers(accessToken, workspaceId, query) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/users?workspace=${workspaceId}&opt_fields=name,email`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            const users = response.data.data.filter(user => user.name.toLowerCase().includes(query.toLowerCase()) ||
                user.email.toLowerCase().includes(query.toLowerCase()));
            return users;
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to search Asana users: ${error.message}`);
        }
    }
};
exports.AsanaService = AsanaService;
exports.AsanaService = AsanaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], AsanaService);
//# sourceMappingURL=asana.service.js.map