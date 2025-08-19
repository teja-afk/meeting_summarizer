import { HttpService } from '@nestjs/axios';
export declare class ActionItemService {
    private readonly httpService;
    constructor(httpService: HttpService);
    extractActionItems(transcript: string): Promise<any>;
}
