import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class TranscriptionService {
	constructor(private readonly httpService: HttpService) {}

	async transcribeAudio(audioUrl: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/transcription/transcribe-url', { audio_url: audioUrl })
		);
		return response.data;
	}

	async startRealTimeSession(meetingId: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/realtime/start', { meeting_id: meetingId })
		);
		return response.data;
	}

	async stopRealTimeSession(meetingId: string): Promise<any> {
		const response = await lastValueFrom(
			this.httpService.post('http://ai-pipeline:8000/api/v1/realtime/stop', { meeting_id: meetingId })
		);
		return response.data;
	}
}