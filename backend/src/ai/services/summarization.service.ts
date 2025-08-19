import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class SummarizationService {
	constructor(private readonly httpService: HttpService) {}

	async generateSummary(transcript: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/summarize', { transcript })
		);
		return response.data;
	}

	async processCustomPrompt(transcript: string, prompt: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/custom-prompt', { transcript, prompt })
		);
		return response.data;
	}

	async extractTopics(transcript: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/topics', { transcript })
		);
		return response.data;
	}

	async extractDecisions(transcript: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/decisions', { transcript })
		);
		return response.data;
	}
}
