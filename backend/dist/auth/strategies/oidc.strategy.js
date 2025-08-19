"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OidcStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const passport_oauth2_1 = require("passport-oauth2");
const openid_client_1 = require("openid-client");
const config_1 = require("@nestjs/config");
let OidcStrategy = class OidcStrategy extends (0, passport_1.PassportStrategy)(passport_oauth2_1.Strategy, 'oidc') {
    constructor(configService) {
        super();
        this.configService = configService;
        this.initializeClient();
    }
    async initializeClient() {
        const issuerUrl = this.configService.get('OIDC_ISSUER_URL');
        const clientId = this.configService.get('OIDC_CLIENT_ID');
        const clientSecret = this.configService.get('OIDC_CLIENT_SECRET');
        const redirectUri = this.configService.get('OIDC_REDIRECT_URI');
        const issuer = await openid_client_1.Issuer.discover(issuerUrl);
        this.client = new issuer.Client({
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uris: [redirectUri],
            response_types: ['code'],
        });
    }
    async validate(tokenSet) {
        const userinfo = await this.client.userinfo(tokenSet.access_token);
        const user = {
            id: userinfo.sub,
            email: userinfo.email,
            firstName: userinfo.given_name,
            lastName: userinfo.family_name,
            role: userinfo.role || 'USER',
            provider: 'oidc',
            tokenSet,
        };
        return user;
    }
    getAuthorizationUrl(state) {
        return this.client.authorizationUrl({
            scope: 'openid email profile',
            state,
        });
    }
    async handleCallback(code, state) {
        const tokenSet = await this.client.callback(this.configService.get('OIDC_REDIRECT_URI'), { code, state });
        return tokenSet;
    }
};
exports.OidcStrategy = OidcStrategy;
exports.OidcStrategy = OidcStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], OidcStrategy);
//# sourceMappingURL=oidc.strategy.js.map