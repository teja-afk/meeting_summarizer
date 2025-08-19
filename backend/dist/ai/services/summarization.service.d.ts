import { HttpService } from '@nestjs/axios';
export declare class SummarizationService {
    private readonly httpService;
    constructor(httpService: HttpService);
    generateSummary(transcript: string): Promise<any>;
    processCustomPrompt(transcript: string, prompt: string): Promise<any>;
    extractTopics(transcript: string): Promise<any>;
    extractDecisions(transcript: string): Promise<any>;
}
