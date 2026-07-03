import {
  forwardRef,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { jwtDecode } from 'jwt-decode';
import { KeycloakTokenPayload } from './dto/keycloak.type';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  private readonly logger = new Logger(AuthService.name);
  private readonly keycloakBaseUrl = process.env.KEYCLOAK_BASE_URL || '';
  private readonly realm = process.env.REALM || '';
  private readonly clientId = process.env.CLIENT_ID || '';
  private readonly redirectUri = process.env.REDIRECT_URI || '';
  private readonly clientSecret = process.env.CLIENT_SECRET || '';

  async exchangeCodeForTokens(code: string): Promise<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
    refresh_expires_in: number;
    token_type: string;
  }> {
    try {
      this.logger.log('Exchanging authorization code for tokens...');

      const tokenEndpoint = `${this.keycloakBaseUrl}/realms/${this.realm}/protocol/openid-connect/token`;
      const params = new URLSearchParams();
      params.append('grant_type', 'authorization_code');
      params.append('client_id', this.clientId);
      params.append('code', code);
      params.append('redirect_uri', this.redirectUri);
      params.append('client_secret', this.clientSecret);

      const response = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Keycloak token exchange failed: ${response.status} - ${errorText}`,
        );
      }

      const tokens = await response.json();
      this.logger.log('Successfully exchanged code for tokens');

      return tokens;
    } catch (error) {
      this.logger.error('Error exchanging code for tokens:', error);
      throw error;
    }
  }

  async validateToken(token: string) {
    try {
      const tokenEndpoint = `${this.keycloakBaseUrl}/realms/${this.realm}/protocol/openid-connect/token/introspect`;
      const params = new URLSearchParams();
      params.append('token', token);
      params.append('client_id', this.clientId);
      params.append('client_secret', this.clientSecret);

      const response = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Keycloak failed: ${response.status} - ${errorText}`);
      }
      const active = await response.json();
      return active;
    } catch (error) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      } else {
        this.logger.error(String(error));
      }
    }
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      const tokenEndpoint = `${this.keycloakBaseUrl}/realms/${this.realm}/protocol/openid-connect/token`;
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('client_id', this.clientId);
      params.append('refresh_token', refreshToken);
      params.append('redirect_uri', this.redirectUri);
      params.append('client_secret', this.clientSecret);

      const response = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Token refresh failed: ${response.status} - ${errorText}`,
        );
      }

      const tokens = await response.json();

      return tokens;
    } catch (error) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      } else {
        this.logger.error(String(error));
      }
    }
  }

  async getUserInfo(accessToken: string) {
    try {
      this.logger.log('Getting user info from Keycloak...');

      const userInfoEndpoint = `${this.keycloakBaseUrl}/realms/${this.realm}/protocol/openid-connect/userinfo`;

      const response = await fetch(userInfoEndpoint, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to get user info: ${response.status} - ${errorText}`,
        );
      }
      const payload = await this.getUserFromToken(accessToken);
      if (!payload.PER_NUM) throw new UnauthorizedException('Нет PER_NUM');

      const user = await this.userService.createOrUpdateFromKeycloak({
        PER_NUM: payload.PER_NUM,
        fullName: payload.name || payload.preferred_username,
        email: payload.email,
        EMP_ID: payload.PER_NUM,
      });

      this.logger.log('Successfully retrieved user info');
      return user;
    } catch (error) {
      this.logger.error('Error getting user info:', error);
      throw error;
    }
  }

  async getUserFromToken(accessToken: string): Promise<KeycloakTokenPayload> {
    try {
      return jwtDecode(accessToken) as KeycloakTokenPayload;
    } catch (error) {
      this.logger.error('Error decoding token:', error);
      throw error;
    }
  }

  async getKeycloakLoginUrl(href: string): Promise<string> {
    return (
      `${this.keycloakBaseUrl}/realms/${this.realm}/protocol/openid-connect/auth?` +
      new URLSearchParams({
        client_id: this.clientId,
        redirect_uri: this.redirectUri,
        response_type: 'code',
        scope: 'openid profile email',
        state: href,
      }).toString()
    );
  }
}
