import { FilesService } from './files.service';
import { UpdateFileDto } from './dto/update-file.dto';
export declare class FilesController {
    private readonly filesService;
    constructor(filesService: FilesService);
    uploadFile(file: any, req: any, body: {
        meetingId?: string;
    }): Promise<{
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
    findAll(req: any): Promise<{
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
    findOne(id: string, req: any): Promise<{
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
    getSignedUrl(id: string, req: any): Promise<string>;
    update(id: string, updateFileDto: UpdateFileDto, req: any): Promise<{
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
    remove(id: string, req: any): Promise<{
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
}
