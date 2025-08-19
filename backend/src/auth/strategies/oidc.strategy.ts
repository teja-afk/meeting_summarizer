import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { Issuer } from 'openid-client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OidcStrategy extends PassportStrategy(Strategy, 'oidc') {
  private client: any;

  constructor(private configService: ConfigService) {
    super();
    this.initializeClient();
  }

  private async initializeClient() {
    const issuerUrl = this.configService.get<string>('OIDC_ISSUER_URL');
    const clientId = this.configService.get<string>('OIDC_CLIENT_ID');
    const clientSecret = this.configService.get<string>('OIDC_CLIENT_SECRET');
    const redirectUri = this.configService.get<string>('OIDC_REDIRECT_URI');

    const issuer = await Issuer.discover(issuerUrl);
    
    this.client = new issuer.Client({
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uris: [redirectUri],
      response_types: ['code'],
    });
  }

  async validate(tokenSet: any): Promise<any> {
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

  getAuthorizationUrl(state?: string): string {
    return this.client.authorizationUrl({
      scope: 'openid email profile',
      state,
    });
  }

  async handleCallback(code: string, state?: string) {
    const tokenSet = await this.client.callback(
      this.configService.get<string>('OIDC_REDIRECT_URI'),
      { code, state }
    );

    return tokenSet;
  }
}
