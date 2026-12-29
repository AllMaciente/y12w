import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { TodoFactoryService } from "./todo-factory.service";

@Injectable()
export class TodoService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly todoFactory: TodoFactoryService,
    ) { }

}