import { MeetingsService } from './meetings.service';
import { CreateMeetingDto } from './dto/create-meeting.dto';
import { UpdateMeetingDto } from './dto/update-meeting.dto';
export declare class MeetingsController {
    private readonly meetingsService;
    constructor(meetingsService: MeetingsService);
    create(createMeetingDto: CreateMeetingDto, req: any): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        actionItems: {
            id: string;
            userId: string;
            status: import(".prisma/client").$Enums.ActionStatus;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            meetingId: string;
            assignee: string | null;
            dueDate: Date | null;
            priority: import(".prisma/client").$Enums.Priority;
        }[];
        participants: {
            id: string;
            createdAt: Date;
            name: string | null;
            email: string;
            role: string | null;
            meetingId: string;
            joinedAt: Date | null;
            leftAt: Date | null;
        }[];
    } & {
        id: string;
        userId: string;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        summary: string | null;
        title: string;
        startTime: Date;
        endTime: Date | null;
        transcript: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    findAll(req: any): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        actionItems: {
            id: string;
            userId: string;
            status: import(".prisma/client").$Enums.ActionStatus;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            meetingId: string;
            assignee: string | null;
            dueDate: Date | null;
            priority: import(".prisma/client").$Enums.Priority;
        }[];
        participants: {
            id: string;
            createdAt: Date;
            name: string | null;
            email: string;
            role: string | null;
            meetingId: string;
            joinedAt: Date | null;
            leftAt: Date | null;
        }[];
    } & {
        id: string;
        userId: string;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        summary: string | null;
        title: string;
        startTime: Date;
        endTime: Date | null;
        transcript: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
    })[]>;
    findOne(id: string, req: any): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        files: {
            id: string;
            userId: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            type: import(".prisma/client").$Enums.FileType;
            size: number;
            url: string;
            mimeType: string;
            meetingId: string | null;
        }[];
        actionItems: {
            id: string;
            userId: string;
            status: import(".prisma/client").$Enums.ActionStatus;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            meetingId: string;
            assignee: string | null;
            dueDate: Date | null;
            priority: import(".prisma/client").$Enums.Priority;
        }[];
        participants: {
            id: string;
            createdAt: Date;
            name: string | null;
            email: string;
            role: string | null;
            meetingId: string;
            joinedAt: Date | null;
            leftAt: Date | null;
        }[];
    } & {
        id: string;
        userId: string;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        summary: string | null;
        title: string;
        startTime: Date;
        endTime: Date | null;
        transcript: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    update(id: string, updateMeetingDto: UpdateMeetingDto, req: any): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        actionItems: {
            id: string;
            userId: string;
            status: import(".prisma/client").$Enums.ActionStatus;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            meetingId: string;
            assignee: string | null;
            dueDate: Date | null;
            priority: import(".prisma/client").$Enums.Priority;
        }[];
        participants: {
            id: string;
            createdAt: Date;
            name: string | null;
            email: string;
            role: string | null;
            meetingId: string;
            joinedAt: Date | null;
            leftAt: Date | null;
        }[];
    } & {
        id: string;
        userId: string;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        summary: string | null;
        title: string;
        startTime: Date;
        endTime: Date | null;
        transcript: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    remove(id: string, req: any): Promise<{
        id: string;
        userId: string;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        summary: string | null;
        title: string;
        startTime: Date;
        endTime: Date | null;
        transcript: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    updateTranscript(id: string, body: {
        transcript: string;
    }, req: any): Promise<{
        id: string;
        userId: string;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        summary: string | null;
        title: string;
        startTime: Date;
        endTime: Date | null;
        transcript: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    updateSummary(id: string, body: {
        summary: string;
    }, req: any): Promise<{
        id: string;
        userId: string;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        summary: string | null;
        title: string;
        startTime: Date;
        endTime: Date | null;
        transcript: string | null;
        audioUrl: string | null;
        videoUrl: string | null;
        insights: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
}
