import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { AuthService } from '../auth.service';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
    constructor(private authService: AuthService) {
        super({
            clientID: process.env.GITHUB_CLIENT_ID || 'dummy_id',
            clientSecret: process.env.GITHUB_CLIENT_SECRET || 'dummy_secret',
            callbackURL: `${process.env.BACKEND_URL || 'http://localhost:3000'}/auth/github/callback`,
            scope: ['user:email'],
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: any): Promise<any> {
        const { displayName, username, emails, id } = profile;
        const user = await this.authService.validateSocialLogin({
            email: emails[0].value,
            name: displayName || username,
            provider: 'github',
            providerId: id,
        });
        done(null, user ?? undefined);
    }
}