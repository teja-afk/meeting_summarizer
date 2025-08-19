import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class ActionItemService {
	constructor(private readonly httpService: HttpService) {}

	async extractActionItems(transcript: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/action-items', { transcript })
		);
		return response.data;
	}
}
