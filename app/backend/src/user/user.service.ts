import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) { }

    async findAll() {
        return this.prisma.user.findMany();
    }

    async findById(id: number) {
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user) throw new NotFoundException('User not found');
        return user;
    }

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    async findOrCreateSocialUser(profile: { email: string; name: string; provider: string; providerId: string }) {
        let user = await this.findByEmail(profile.email);
        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    email: profile.email,
                    name: profile.name,
                    loginProvider: profile.provider,
                    providerId: profile.providerId,
                },
            });
        }
        return user;
    }

    async create(data: { email: string; password?: string; name?: string; loginProvider?: string }) {
        return this.prisma.user.create({ data });
    }

    async update(id: number, data: { name?: string; email?: string }) {
        await this.findById(id);
        return this.prisma.user.update({ where: { id }, data });
    }
}
