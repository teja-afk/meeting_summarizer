import { Controller, Get, Post, Body, Param, UseGuards, Request, Delete } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { IntegrationsService } from './integrations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ConnectIntegrationDto } from './dto/connect-integration.dto';
import { DisconnectIntegrationDto } from './dto/disconnect-integration.dto';

@ApiTags('integrations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('integrations')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all integrations for the user' })
  @ApiResponse({ status: 200, description: 'Integrations retrieved successfully' })
  async getUserIntegrations(@Request() req: ExpressRequest & { user: any }) {
    return this.integrationsService.getUserIntegrations(req.user.id);
  }

  @Post('connect')
  @ApiOperation({ summary: 'Connect a new integration' })
  @ApiResponse({ status: 201, description: 'Integration connected successfully' })
  async connectIntegration(@Body() connectDto: ConnectIntegrationDto, @Request() req: ExpressRequest & { user: any }) {
    return this.integrationsService.connectIntegration(connectDto, req.user.id);
  }

  @Delete('disconnect/:platform')
  @ApiOperation({ summary: 'Disconnect an integration' })
  @ApiResponse({ status: 200, description: 'Integration disconnected successfully' })
  async disconnectIntegration(@Param('platform') platform: string, @Request() req: ExpressRequest & { user: any }) {
    return this.integrationsService.disconnectIntegration(platform, req.user.id);
  }

  // OAuth flow endpoints removed - now using direct access token connections

  @Post('salesforce/connect')
  @ApiOperation({ summary: 'Connect Salesforce integration' })
  @ApiResponse({ status: 201, description: 'Salesforce connected successfully' })
  async connectSalesforce(@Body() body: { accessToken: string; instanceUrl: string }, @Request() req: ExpressRequest & { user: any }) {
    return this.integrationsService.connectSalesforce(body, req.user.id);
  }

  @Post('asana/connect')
  @ApiOperation({ summary: 'Connect Asana integration' })
  @ApiResponse({ status: 201, description: 'Asana connected successfully' })
  async connectAsana(@Body() body: { accessToken: string }, @Request() req: ExpressRequest & { user: any }) {
    return this.integrationsService.connectAsana(body, req.user.id);
  }

  @Post('slack/connect')
  @ApiOperation({ summary: 'Connect Slack integration' })
  @ApiResponse({ status: 201, description: 'Slack connected successfully' })
  async connectSlack(@Body() body: { accessToken: string; teamId: string }, @Request() req: ExpressRequest & { user: any }) {
    return this.integrationsService.connectSlack(body, req.user.id);
  }
}
