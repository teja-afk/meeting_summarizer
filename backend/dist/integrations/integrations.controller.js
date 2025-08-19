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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegrationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const integrations_service_1 = require("./integrations.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const connect_integration_dto_1 = require("./dto/connect-integration.dto");
let IntegrationsController = class IntegrationsController {
    constructor(integrationsService) {
        this.integrationsService = integrationsService;
    }
    async getUserIntegrations(req) {
        return this.integrationsService.getUserIntegrations(req.user.id);
    }
    async connectIntegration(connectDto, req) {
        return this.integrationsService.connectIntegration(connectDto, req.user.id);
    }
    async disconnectIntegration(platform, req) {
        return this.integrationsService.disconnectIntegration(platform, req.user.id);
    }
    async connectSalesforce(body, req) {
        return this.integrationsService.connectSalesforce(body, req.user.id);
    }
    async connectAsana(body, req) {
        return this.integrationsService.connectAsana(body, req.user.id);
    }
    async connectSlack(body, req) {
        return this.integrationsService.connectSlack(body, req.user.id);
    }
};
exports.IntegrationsController = IntegrationsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all integrations for the user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Integrations retrieved successfully' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "getUserIntegrations", null);
__decorate([
    (0, common_1.Post)('connect'),
    (0, swagger_1.ApiOperation)({ summary: 'Connect a new integration' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Integration connected successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [connect_integration_dto_1.ConnectIntegrationDto, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "connectIntegration", null);
__decorate([
    (0, common_1.Delete)('disconnect/:platform'),
    (0, swagger_1.ApiOperation)({ summary: 'Disconnect an integration' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Integration disconnected successfully' }),
    __param(0, (0, common_1.Param)('platform')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "disconnectIntegration", null);
__decorate([
    (0, common_1.Post)('salesforce/connect'),
    (0, swagger_1.ApiOperation)({ summary: 'Connect Salesforce integration' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Salesforce connected successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "connectSalesforce", null);
__decorate([
    (0, common_1.Post)('asana/connect'),
    (0, swagger_1.ApiOperation)({ summary: 'Connect Asana integration' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Asana connected successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "connectAsana", null);
__decorate([
    (0, common_1.Post)('slack/connect'),
    (0, swagger_1.ApiOperation)({ summary: 'Connect Slack integration' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Slack connected successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], IntegrationsController.prototype, "connectSlack", null);
exports.IntegrationsController = IntegrationsController = __decorate([
    (0, swagger_1.ApiTags)('integrations'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('integrations'),
    __metadata("design:paramtypes", [integrations_service_1.IntegrationsService])
], IntegrationsController);
//# sourceMappingURL=integrations.controller.js.map