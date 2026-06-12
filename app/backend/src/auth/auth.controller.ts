import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import type { Request, Response } from 'express';
import { GithubAuthGuard } from './guards/github-auth.guard';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { RegisterSchema, LoginSchema } from './dto/auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private auth: AuthService) { }

    @Post('register')
    @ApiOperation({ summary: 'Register with email and password' })
    async register(@Body(new ZodValidationPipe(RegisterSchema)) body: unknown) {
        return this.auth.register(body as any);
    }

    @Post('login')
    @ApiOperation({ summary: 'Login with email and password' })
    async login(@Body(new ZodValidationPipe(LoginSchema)) body: unknown) {
        return this.auth.login(body as any);
    }

    @Post("google")
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Login with Google' })
    async googleAuth(@Req() req: Request) { }

    @Get('google/callback')
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Google OAuth callback' })
    async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
        const { token } = await this.auth.generateJwt((req as any).user);
        res.cookie('access_token', token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 1 * 24 * 60 * 60 * 1000,
        });

        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard`);
    }
    @Get('github')
    @UseGuards(GithubAuthGuard)
    @ApiOperation({ summary: 'Login with GitHub' })
    async githubAuth(@Req() req: Request) { }

    @Get('github/callback')
    @UseGuards(GithubAuthGuard)
    @ApiOperation({ summary: 'GitHub OAuth callback' })
    async githubAuthRedirect(@Req() req: Request, @Res() res: Response) {
        const { token } = await this.auth.generateJwt(req.user);
        res.cookie('access_token', token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 1 * 24 * 60 * 60 * 1000,
        });

        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard`);
    }
}
