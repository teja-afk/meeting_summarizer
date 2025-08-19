import { ConfigService } from '@nestjs/config';
declare const OidcStrategy_base: new (...args: any[]) => import("passport-oauth2");
export declare class OidcStrategy extends OidcStrategy_base {
    private configService;
    private client;
    constructor(configService: ConfigService);
    private initializeClient;
    validate(tokenSet: any): Promise<any>;
    getAuthorizationUrl(state?: string): string;
    handleCallback(code: string, state?: string): Promise<any>;
}
export {};
