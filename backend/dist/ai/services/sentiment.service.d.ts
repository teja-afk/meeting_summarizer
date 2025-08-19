import { HttpService } from '@nestjs/axios';
export declare class SentimentService {
    private readonly httpService;
    constructor(httpService: HttpService);
    analyzeSentiment(transcript: string): Promise<any>;
    analyzeParticipantEngagement(transcript: string): Promise<any>;
}
