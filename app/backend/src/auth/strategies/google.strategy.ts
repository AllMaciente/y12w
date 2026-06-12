import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, VerifyCallback } from 'passport-google-oauth20'
import { AuthService } from "../auth.service";

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(private auth: AuthService) {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID || 'dummy_id',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy_secret',
            callbackURL: `${process.env.BACKEND_URL || 'http://localhost:3000'}/auth/google/callback`,
            scope: ['email', 'profile'],
        })
    }
    async validate(accessToken: string, refreshToken: string, profile: any, done: VerifyCallback): Promise<any> {
        const { name, emails, id } = profile;
        const user = await this.auth.validateSocialLogin({
            email: emails[0].value,
            name: `${name.givenName} ${name.familyName}`,
            provider: 'google',
            providerId: id,
        });
        done(null, user ?? undefined);
    }

}