import { z } from 'zod';

export const CreateUserSchema = z.object({
    email: z.string().email(),
    name: z.string().min(1).max(255).optional(),
    password: z.string().min(8).max(128).optional(),
    loginProvider: z.string().optional(),
    providerId: z.string().optional(),
});

export const UpdateUserSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    email: z.string().email().optional(),
});

export const FindUserSchema = z.object({
    email: z.string().email(),
});

export type CreateUserDto = z.infer<typeof CreateUserSchema>;
export type UpdateUserDto = z.infer<typeof UpdateUserSchema>;
export type FindUserDto = z.infer<typeof FindUserSchema>;
