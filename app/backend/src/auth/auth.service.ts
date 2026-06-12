import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
    constructor(
        private user: UserService,
        private jwt: JwtService,
    ) { }

    async register(data: { email: string; password: string; name?: string }) {
        const existing = await this.user.findByEmail(data.email);
        if (existing) {
            throw new ConflictException('Email already in use');
        }
        const hash = await argon2.hash(data.password);
        const user = await this.user.create({
            email: data.email,
            password: hash,
            name: data.name,
        });
        return this.generateJwt(user);
    }

    async login(data: { email: string; password: string }) {
        const user = await this.user.findByEmail(data.email);
        if (!user || !user.password) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const valid = await argon2.verify(user.password, data.password);
        if (!valid) {
            throw new UnauthorizedException('Invalid credentials');
        }
        return this.generateJwt(user);
    }

    async validateSocialLogin(profile: { email: string; name: string; provider: string; providerId: string }) {
        return this.user.findOrCreateSocialUser(profile);
    }

    async generateJwt(user: any) {
        const payload = {
            id: String(user.id),
            email: user.email,
            name: user.name,
        };
        return {
            token: this.jwt.sign(payload),
        };
    }
}
