import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class SentimentService {
	constructor(private readonly httpService: HttpService) {}

	async analyzeSentiment(transcript: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/sentiment', { transcript })
		);
		return response.data;
	}

	async analyzeParticipantEngagement(transcript: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/engagement', { transcript })
		);
		return response.data;
	}
}
