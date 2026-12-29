import { BadRequestException, Injectable } from "@nestjs/common";
import { TodoistProvider } from "./providers/todoist.provider";
import { ITodoProvider } from "./interfaces/todo-provider.interface";


@Injectable()
export class TodoFactoryService {
    constructor(
        private readonly todoist: TodoistProvider,
    ) { }
    getProvider(providerName: string): ITodoProvider {
        switch (providerName.toUpperCase()) {
            case 'TODOIST':
                return this.todoist;
            default:
                throw new BadRequestException(`Provider Todo '${providerName}' not supported.`);
        }
    }
}