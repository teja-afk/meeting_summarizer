import { Strategy } from '@node-saml/passport-saml';
import { ConfigService } from '@nestjs/config';
declare const SamlStrategy_base: new (...args: any[]) => Strategy;
export declare class SamlStrategy extends SamlStrategy_base {
    private configService;
    constructor(configService: ConfigService);
    validate(profile: any): Promise<any>;
}
export {};
