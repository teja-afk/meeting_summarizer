import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard analytics' })
  @ApiResponse({ status: 200, description: 'Dashboard analytics retrieved successfully' })
  async getDashboardAnalytics(@Request() req: ExpressRequest & { user: any }) {
    return this.analyticsService.getDashboardAnalytics(req.user.id);
  }

  @Get('meetings')
  @ApiOperation({ summary: 'Get meeting analytics' })
  @ApiResponse({ status: 200, description: 'Meeting analytics retrieved successfully' })
  async getMeetingAnalytics(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Request() req: ExpressRequest & { user: any },
  ) {
    return this.analyticsService.getMeetingAnalytics(req.user.id, startDate, endDate);
  }

  @Get('team')
  @ApiOperation({ summary: 'Get team analytics' })
  @ApiResponse({ status: 200, description: 'Team analytics retrieved successfully' })
  async getTeamAnalytics(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Request() req: ExpressRequest & { user: any },
  ) {
    return this.analyticsService.getTeamAnalytics(req.user.id, startDate, endDate);
  }

  @Get('productivity')
  @ApiOperation({ summary: 'Get productivity analytics' })
  @ApiResponse({ status: 200, description: 'Productivity analytics retrieved successfully' })
  async getProductivityAnalytics(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Request() req: ExpressRequest & { user: any },
  ) {
    return this.analyticsService.getProductivityAnalytics(req.user.id, startDate, endDate);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get trend analytics' })
  @ApiResponse({ status: 200, description: 'Trend analytics retrieved successfully' })
  async getTrendAnalytics(
    @Query('period') period: string = '30d',
    @Request() req: ExpressRequest & { user: any },
  ) {
    return this.analyticsService.getTrendAnalytics(req.user.id, period);
  }
}
