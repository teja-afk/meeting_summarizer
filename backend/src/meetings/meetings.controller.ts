import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { MeetingsService } from './meetings.service';
import { CreateMeetingDto } from './dto/create-meeting.dto';
import { UpdateMeetingDto } from './dto/update-meeting.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('meetings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('meetings')
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new meeting' })
  @ApiResponse({ status: 201, description: 'Meeting created successfully' })
  create(@Body() createMeetingDto: CreateMeetingDto, @Request() req) {
    return this.meetingsService.create(createMeetingDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all meetings for the authenticated user' })
  @ApiResponse({ status: 200, description: 'Meetings retrieved successfully' })
  findAll(@Request() req) {
    return this.meetingsService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get meeting by ID' })
  @ApiResponse({ status: 200, description: 'Meeting retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Meeting not found' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.meetingsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update meeting' })
  @ApiResponse({ status: 200, description: 'Meeting updated successfully' })
  @ApiResponse({ status: 404, description: 'Meeting not found' })
  update(@Param('id') id: string, @Body() updateMeetingDto: UpdateMeetingDto, @Request() req) {
    return this.meetingsService.update(id, updateMeetingDto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete meeting' })
  @ApiResponse({ status: 200, description: 'Meeting deleted successfully' })
  @ApiResponse({ status: 404, description: 'Meeting not found' })
  remove(@Param('id') id: string, @Request() req) {
    return this.meetingsService.remove(id, req.user.id);
  }

  @Patch(':id/transcript')
  @ApiOperation({ summary: 'Update meeting transcript' })
  @ApiResponse({ status: 200, description: 'Transcript updated successfully' })
  updateTranscript(@Param('id') id: string, @Body() body: { transcript: string }, @Request() req) {
    return this.meetingsService.updateTranscript(id, body.transcript, req.user.id);
  }

  @Patch(':id/summary')
  @ApiOperation({ summary: 'Update meeting summary' })
  @ApiResponse({ status: 200, description: 'Summary updated successfully' })
  updateSummary(@Param('id') id: string, @Body() body: { summary: string }, @Request() req) {
    return this.meetingsService.updateSummary(id, body.summary, req.user.id);
  }
}
