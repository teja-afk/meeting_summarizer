import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMeetingDto } from './dto/create-meeting.dto';
import { UpdateMeetingDto } from './dto/update-meeting.dto';

@Injectable()
export class MeetingsService {
  constructor(private prisma: PrismaService) {}

  async create(createMeetingDto: CreateMeetingDto, userId: string) {
    return this.prisma.meeting.create({
      data: {
        ...createMeetingDto,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: true,
        actionItems: true,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.meeting.findMany({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: true,
        actionItems: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const meeting = await this.prisma.meeting.findFirst({
      where: { id, userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: true,
        actionItems: true,
        files: true,
      },
    });

    if (!meeting) {
      throw new NotFoundException(`Meeting with ID ${id} not found`);
    }

    return meeting;
  }

  async update(id: string, updateMeetingDto: UpdateMeetingDto, userId: string) {
    await this.findOne(id, userId);

    return this.prisma.meeting.update({
      where: { id },
      data: updateMeetingDto,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: true,
        actionItems: true,
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);

    return this.prisma.meeting.delete({
      where: { id },
    });
  }

  async updateTranscript(id: string, transcript: string, userId: string) {
    await this.findOne(id, userId);

    return this.prisma.meeting.update({
      where: { id },
      data: { transcript },
    });
  }

  async updateSummary(id: string, summary: string, userId: string) {
    await this.findOne(id, userId);

    return this.prisma.meeting.update({
      where: { id },
      data: { summary },
    });
  }
}
