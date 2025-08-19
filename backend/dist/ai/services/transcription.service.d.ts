import { HttpService } from '@nestjs/axios';
export declare class TranscriptionService {
    private readonly httpService;
    constructor(httpService: HttpService);
    transcribeAudio(audioUrl: string): Promise<any>;
    startRealTimeSession(meetingId: string): Promise<any>;
    stopRealTimeSession(meetingId: string): Promise<any>;
}
