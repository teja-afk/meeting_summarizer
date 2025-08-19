import { PrismaService } from '../prisma/prisma.service';
import { UpdateFileDto } from './dto/update-file.dto';
export declare class FilesService {
    private prisma;
    private s3;
    private readonly MAX_FILE_SIZE;
    private readonly ALLOWED_MIME_TYPES;
    constructor(prisma: PrismaService);
    uploadFile(file: any, userId: string, meetingId?: string): Promise<{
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
    }>;
    findAll(userId: string): Promise<{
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
    }[]>;
    findOne(id: string, userId: string): Promise<{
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
    }>;
    update(id: string, updateFileDto: UpdateFileDto, userId: string): Promise<{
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
    }>;
    remove(id: string, userId: string): Promise<{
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
    }>;
    getSignedUrl(fileId: string, userId: string): Promise<string>;
    private getFileType;
    private extractS3KeyFromUrl;
}
