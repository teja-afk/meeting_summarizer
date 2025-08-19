export declare class CreateFileDto {
    name: string;
    type: 'AUDIO' | 'VIDEO' | 'DOCUMENT' | 'IMAGE';
    size: number;
    url: string;
    mimeType: string;
    meetingId?: string;
}
