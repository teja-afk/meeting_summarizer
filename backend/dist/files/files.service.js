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
exports.FilesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const AWS = require("aws-sdk");
const uuid_1 = require("uuid");
let FilesService = class FilesService {
    constructor(prisma) {
        this.prisma = prisma;
        this.MAX_FILE_SIZE = 100 * 1024 * 1024;
        this.ALLOWED_MIME_TYPES = [
            'audio/mpeg',
            'audio/wav',
            'audio/mp4',
            'audio/ogg',
            'video/mp4',
            'video/avi',
            'video/mov',
            'video/wmv',
            'image/jpeg',
            'image/png',
            'image/gif',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
        ];
        this.s3 = new AWS.S3({
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            region: process.env.AWS_REGION,
        });
    }
    async uploadFile(file, userId, meetingId) {
        try {
            if (!file) {
                throw new common_1.BadRequestException('No file provided');
            }
            if (!file.originalname) {
                throw new common_1.BadRequestException('Invalid file name');
            }
            if (!file.mimetype) {
                throw new common_1.BadRequestException('Invalid file type');
            }
            if (!file.buffer) {
                throw new common_1.BadRequestException('Invalid file content');
            }
            if (file.size > this.MAX_FILE_SIZE) {
                throw new common_1.BadRequestException(`File size exceeds maximum limit of ${this.MAX_FILE_SIZE / (1024 * 1024)}MB`);
            }
            if (!this.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
                throw new common_1.BadRequestException(`File type ${file.mimetype} is not allowed`);
            }
            const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
            if (!fileExtension) {
                throw new common_1.BadRequestException('Invalid file extension');
            }
            const fileName = `${(0, uuid_1.v4)()}.${fileExtension}`;
            const uploadParams = {
                Bucket: process.env.AWS_S3_BUCKET,
                Key: `uploads/${userId}/${fileName}`,
                Body: file.buffer,
                ContentType: file.mimetype,
                ACL: 'private',
            };
            const uploadResult = await this.s3.upload(uploadParams).promise();
            const fileRecord = await this.prisma.file.create({
                data: {
                    name: file.originalname,
                    type: this.getFileType(file.mimetype),
                    size: file.size,
                    url: uploadResult.Location,
                    mimeType: file.mimetype,
                    userId,
                    meetingId,
                },
            });
            return fileRecord;
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.BadRequestException(`File upload failed: ${error.message}`);
        }
    }
    async findAll(userId) {
        return this.prisma.file.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id, userId) {
        const file = await this.prisma.file.findFirst({
            where: { id, userId },
        });
        if (!file) {
            throw new common_1.BadRequestException('File not found');
        }
        return file;
    }
    async update(id, updateFileDto, userId) {
        await this.findOne(id, userId);
        return this.prisma.file.update({
            where: { id },
            data: updateFileDto,
        });
    }
    async remove(id, userId) {
        const file = await this.findOne(id, userId);
        try {
            const key = this.extractS3KeyFromUrl(file.url);
            if (key) {
                await this.s3.deleteObject({
                    Bucket: process.env.AWS_S3_BUCKET,
                    Key: key,
                }).promise();
            }
        }
        catch (error) {
            console.error('Failed to delete file from S3:', error);
        }
        return this.prisma.file.delete({
            where: { id },
        });
    }
    async getSignedUrl(fileId, userId) {
        const file = await this.findOne(fileId, userId);
        const key = this.extractS3KeyFromUrl(file.url);
        if (!key) {
            throw new common_1.BadRequestException('Invalid file URL');
        }
        const params = {
            Bucket: process.env.AWS_S3_BUCKET,
            Key: key,
            Expires: 3600,
        };
        return this.s3.getSignedUrl('getObject', params);
    }
    getFileType(mimeType) {
        if (mimeType.startsWith('audio/'))
            return 'AUDIO';
        if (mimeType.startsWith('video/'))
            return 'VIDEO';
        if (mimeType.startsWith('image/'))
            return 'IMAGE';
        return 'DOCUMENT';
    }
    extractS3KeyFromUrl(url) {
        try {
            const urlObj = new URL(url);
            const pathParts = urlObj.pathname.split('/');
            const keyParts = pathParts.slice(1);
            return keyParts.join('/');
        }
        catch (error) {
            console.error('Failed to extract S3 key from URL:', error);
            return null;
        }
    }
};
exports.FilesService = FilesService;
exports.FilesService = FilesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FilesService);
//# sourceMappingURL=files.service.js.map