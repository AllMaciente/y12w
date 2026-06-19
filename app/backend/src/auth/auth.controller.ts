import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';

import { AuthService } from './auth.service';

import { GoogleAuthGuard } from './guards/google-auth.guard';
import { GithubAuthGuard } from './guards/github-auth.guard';

import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';

import * as authDto from './dto/auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private auth: AuthService,
        private config: ConfigService
    ) { }

    @Post('register')
    @ApiOperation({ summary: 'Register with email and password' })
    async register(
        @Body(new ZodValidationPipe(authDto.RegisterSchema)) body: authDto.RegisterDto,
        @Res() res: Response
    ) {
        const user = await this.auth.register(body as any);
        return this.handleOAuthLogin(user, res)
    }

    @Post('login')
    @ApiOperation({ summary: 'Login with email and password' })
    async login(
        @Body(new ZodValidationPipe(authDto.LoginSchema)) body: authDto.LoginDto,
        @Res() res: Response
    ) {
        const user = await this.auth.login(body as any);
        return this.handleOAuthLogin(user, res)
    }

    @Get("google")
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Login with Google' })
    async googleAuth(@Req() req: Request) { }

    @Get('google/callback')
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Google OAuth callback' })
    async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
        return this.handleOAuthLogin(req.user, res)
    }
    @Get('github')
    @UseGuards(GithubAuthGuard)
    @ApiOperation({ summary: 'Login with GitHub' })
    async githubAuth(@Req() req: Request) { }

    @Get('github/callback')
    @UseGuards(GithubAuthGuard)
    @ApiOperation({ summary: 'GitHub OAuth callback' })
    async githubAuthRedirect(@Req() req: Request, @Res() res: Response) {
        return this.handleOAuthLogin(req.user, res)
    }

    private async handleOAuthLogin(user, res: Response) {
        const { token } = await this.auth.generateJwt(user)

        res.cookie('access_token', token, {
            httpOnly: true,
            secure: this.config.get("NODE_ENV") === 'production',
            sameSite: 'lax',
            maxAge: 86400000,
        })

        res.redirect(`${this.config.get('FRONTEND_URL')}/dashboard`)
    }
}
