import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { UpdateUserSchema } from './dto/user.dto';

@ApiTags('user')
@Controller('user')
export class UserController {
    constructor(private user: UserService) { }

    @Get()
    @ApiOperation({ summary: 'List all users' })
    async findAll() {
        return this.user.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a user by ID' })
    async findById(@Param('id') id: string) {
        return this.user.findById(Number(id));
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a user' })
    async update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(UpdateUserSchema)) body: unknown,
    ) {
        return this.user.update(Number(id), body as any);
    }
}
