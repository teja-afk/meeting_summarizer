import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from './files.service';
import { CreateFileDto } from './dto/create-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';

@ApiTags('files')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a file' })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file or file too large' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 100 * 1024 * 1024, // 100MB
      },
      fileFilter: (req, file, cb) => {
        // Check file type
        const allowedMimeTypes = [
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

        if (allowedMimeTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException(`File type ${file.mimetype} is not allowed`), false);
        }
      },
    })
  )
  async uploadFile(
    @UploadedFile() file: any,
    @Request() req,
    @Body() body: { meetingId?: string }
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return this.filesService.uploadFile(file, req.user.id, body.meetingId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all files for the authenticated user' })
  @ApiResponse({ status: 200, description: 'Files retrieved successfully' })
  findAll(@Request() req) {
    return this.filesService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get file by ID' })
  @ApiResponse({ status: 200, description: 'File retrieved successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.filesService.findOne(id, req.user.id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Get signed download URL for file' })
  @ApiResponse({ status: 200, description: 'Download URL generated successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  getSignedUrl(@Param('id') id: string, @Request() req) {
    return this.filesService.getSignedUrl(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update file metadata' })
  @ApiResponse({ status: 200, description: 'File updated successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  update(@Param('id') id: string, @Body() updateFileDto: UpdateFileDto, @Request() req) {
    return this.filesService.update(id, updateFileDto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete file' })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  remove(@Param('id') id: string, @Request() req) {
    return this.filesService.remove(id, req.user.id);
  }
}
