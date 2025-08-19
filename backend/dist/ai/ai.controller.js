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
exports.AiController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const ai_service_1 = require("./ai.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let AiController = class AiController {
    constructor(aiService) {
        this.aiService = aiService;
    }
    async transcribeAudio(body, req) {
        return this.aiService.transcribeAudio(body.audioUrl, body.meetingId, req.user.id);
    }
    async generateSummary(body, req) {
        return this.aiService.generateSummary(body.meetingId, req.user.id);
    }
    async extractActionItems(body, req) {
        return this.aiService.extractActionItems(body.meetingId, req.user.id);
    }
    async analyzeSentiment(body, req) {
        return this.aiService.analyzeSentiment(body.meetingId, req.user.id);
    }
    async getMeetingInsights(meetingId, req) {
        return this.aiService.getMeetingInsights(meetingId, req.user.id);
    }
    async startRealTimeTranscription(body, req) {
        return this.aiService.startRealTimeTranscription(body.meetingId, req.user.id);
    }
    async stopRealTimeTranscription(body, req) {
        return this.aiService.stopRealTimeTranscription(body.meetingId, req.user.id);
    }
    async processCustomPrompt(body, req) {
        return this.aiService.processCustomPrompt(body.meetingId, body.prompt, req.user.id);
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.Post)('transcribe'),
    (0, swagger_1.ApiOperation)({ summary: 'Transcribe audio file' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Transcription completed successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "transcribeAudio", null);
__decorate([
    (0, common_1.Post)('summarize'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate meeting summary' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Summary generated successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "generateSummary", null);
__decorate([
    (0, common_1.Post)('extract-action-items'),
    (0, swagger_1.ApiOperation)({ summary: 'Extract action items from meeting' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Action items extracted successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "extractActionItems", null);
__decorate([
    (0, common_1.Post)('analyze-sentiment'),
    (0, swagger_1.ApiOperation)({ summary: 'Analyze meeting sentiment' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Sentiment analysis completed successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "analyzeSentiment", null);
__decorate([
    (0, common_1.Get)('meeting/:id/insights'),
    (0, swagger_1.ApiOperation)({ summary: 'Get comprehensive meeting insights' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Insights retrieved successfully' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "getMeetingInsights", null);
__decorate([
    (0, common_1.Post)('real-time-transcribe'),
    (0, swagger_1.ApiOperation)({ summary: 'Start real-time transcription' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Real-time transcription started successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "startRealTimeTranscription", null);
__decorate([
    (0, common_1.Post)('stop-real-time-transcribe'),
    (0, swagger_1.ApiOperation)({ summary: 'Stop real-time transcription' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Real-time transcription stopped successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "stopRealTimeTranscription", null);
__decorate([
    (0, common_1.Post)('custom-prompt'),
    (0, swagger_1.ApiOperation)({ summary: 'Process custom AI prompt' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Custom prompt processed successfully' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "processCustomPrompt", null);
exports.AiController = AiController = __decorate([
    (0, swagger_1.ApiTags)('ai'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('ai'),
    __metadata("design:paramtypes", [ai_service_1.AiService])
], AiController);
//# sourceMappingURL=ai.controller.js.map