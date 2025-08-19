import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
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
export declare class AsanaService {
    private configService;
    private prisma;
    private readonly baseUrl;
    constructor(configService: ConfigService, prisma: PrismaService);
    connect(accessToken: string, userId: string): Promise<any>;
    disconnect(accessToken: string): Promise<void>;
    private getUserInfo;
    getWorkspaces(accessToken: string): Promise<any>;
    getProjects(accessToken: string, workspaceId: string): Promise<AsanaProject[]>;
    createTask(accessToken: string, taskData: {
        name: string;
        notes?: string;
        assignee?: string;
        due_on?: string;
        projects?: string[];
        workspace: string;
    }): Promise<any>;
    updateTask(accessToken: string, taskId: string, updates: {
        name?: string;
        notes?: string;
        completed?: boolean;
        assignee?: string;
        due_on?: string;
    }): Promise<any>;
    getTasks(accessToken: string, projectId?: string, assignee?: string, completed?: boolean): Promise<AsanaTask[]>;
    addCommentToTask(accessToken: string, taskId: string, comment: string): Promise<any>;
    createProject(accessToken: string, projectData: {
        name: string;
        notes?: string;
        team?: string;
        workspace: string;
        privacy_setting?: 'public_to_workspace' | 'public_to_team' | 'private';
    }): Promise<any>;
    syncActionItemsWithAsana(userId: string, meetingId: string, actionItems: Array<{
        description: string;
        assignee?: string;
        dueDate?: string;
        priority?: string;
    }>): Promise<{
        success: boolean;
        createdTasks: any[];
        totalActionItems: number;
        successfulTasks: number;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        createdTasks?: undefined;
        totalActionItems?: undefined;
        successfulTasks?: undefined;
    }>;
    getTeamMembers(accessToken: string, teamId: string): Promise<any>;
    searchUsers(accessToken: string, workspaceId: string, query: string): Promise<any>;
}
export {};
