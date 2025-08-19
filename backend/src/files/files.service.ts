import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFileDto } from './dto/create-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import * as AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  private s3: AWS.S3;
  private readonly MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
  private readonly ALLOWED_MIME_TYPES = [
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

  constructor(private prisma: PrismaService) {
    this.s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION,
    });
  }

  async uploadFile(file: any, userId: string, meetingId?: string) {
    try {
      // Validate file
      if (!file) {
        throw new BadRequestException('No file provided');
      }

      if (!file.originalname) {
        throw new BadRequestException('Invalid file name');
      }

      if (!file.mimetype) {
        throw new BadRequestException('Invalid file type');
      }

      if (!file.buffer) {
        throw new BadRequestException('Invalid file content');
      }

      // Check file size
      if (file.size > this.MAX_FILE_SIZE) {
        throw new BadRequestException(`File size exceeds maximum limit of ${this.MAX_FILE_SIZE / (1024 * 1024)}MB`);
      }

      // Check file type
      if (!this.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        throw new BadRequestException(`File type ${file.mimetype} is not allowed`);
      }

      // Generate unique filename
      const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
      if (!fileExtension) {
        throw new BadRequestException('Invalid file extension');
      }

      const fileName = `${uuidv4()}.${fileExtension}`;
      
      // Upload to S3
      const uploadParams = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: `uploads/${userId}/${fileName}`,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'private',
      };

      const uploadResult = await this.s3.upload(uploadParams).promise();

      // Save file record to database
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
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`File upload failed: ${error.message}`);
    }
  }

  async findAll(userId: string) {
    return this.prisma.file.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id, userId },
    });

    if (!file) {
      throw new BadRequestException('File not found');
    }

    return file;
  }

  async update(id: string, updateFileDto: UpdateFileDto, userId: string) {
    await this.findOne(id, userId);

    return this.prisma.file.update({
      where: { id },
      data: updateFileDto,
    });
  }

  async remove(id: string, userId: string) {
    const file = await this.findOne(id, userId);

    // Delete from S3
    try {
      const key = this.extractS3KeyFromUrl(file.url);
      if (key) {
        await this.s3.deleteObject({
          Bucket: process.env.AWS_S3_BUCKET,
          Key: key,
        }).promise();
      }
    } catch (error) {
      console.error('Failed to delete file from S3:', error);
      // Continue with database deletion even if S3 deletion fails
    }

    // Delete from database
    return this.prisma.file.delete({
      where: { id },
    });
  }

  async getSignedUrl(fileId: string, userId: string) {
    const file = await this.findOne(fileId, userId);

    const key = this.extractS3KeyFromUrl(file.url);
    if (!key) {
      throw new BadRequestException('Invalid file URL');
    }

    const params = {
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      Expires: 3600, // 1 hour
    };

    return this.s3.getSignedUrl('getObject', params);
  }

  private getFileType(mimeType: string): 'AUDIO' | 'VIDEO' | 'DOCUMENT' | 'IMAGE' {
    if (mimeType.startsWith('audio/')) return 'AUDIO';
    if (mimeType.startsWith('video/')) return 'VIDEO';
    if (mimeType.startsWith('image/')) return 'IMAGE';
    return 'DOCUMENT';
  }

  private extractS3KeyFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      // Remove the first empty element and get the key
      const keyParts = pathParts.slice(1);
      return keyParts.join('/');
    } catch (error) {
      console.error('Failed to extract S3 key from URL:', error);
      return null;
    }
  }
}
