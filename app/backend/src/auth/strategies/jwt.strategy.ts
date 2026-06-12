import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: (req: Request) => req.cookies?.access_token ?? null,
            secretOrKey: process.env.JWT_SECRET || 'default_secret',
        });
    }

    async validate(payload: any) {
        return { id: payload.id, email: payload.email, name: payload.name };
    }
}