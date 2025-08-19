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
exports.SummarizationService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
let SummarizationService = class SummarizationService {
    constructor(httpService) {
        this.httpService = httpService;
    }
    async generateSummary(transcript) {
        const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post('http://ai-pipeline:8000/api/v1/summarize', { transcript }));
        return response.data;
    }
    async processCustomPrompt(transcript, prompt) {
        const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post('http://ai-pipeline:8000/api/v1/custom-prompt', { transcript, prompt }));
        return response.data;
    }
    async extractTopics(transcript) {
        const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post('http://ai-pipeline:8000/api/v1/topics', { transcript }));
        return response.data;
    }
    async extractDecisions(transcript) {
        const response = await (0, rxjs_1.lastValueFrom)(this.httpService.post('http://ai-pipeline:8000/api/v1/decisions', { transcript }));
        return response.data;
    }
};
exports.SummarizationService = SummarizationService;
exports.SummarizationService = SummarizationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService])
], SummarizationService);
//# sourceMappingURL=summarization.service.js.map