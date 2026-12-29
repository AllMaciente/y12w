import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { HttpService } from "@nestjs/axios"

import { ITodoProvider, ProviderConfig, TaskData } from "../interfaces/todo-provider.interface";
import { ConfigService } from "@nestjs/config";
import { firstValueFrom } from "rxjs";


@Injectable()
export class TodoistProvider implements ITodoProvider {
    private readonly baseURL = "https://api.todoist.com/rest/v2";
    private headers: Record<string, string>;

    constructor(
        private readonly http: HttpService,
        private readonly config: ConfigService,
    ) { }
    async createTasks(task: TaskData, config: ProviderConfig): Promise<any> {
        this.tokenHeaderBuild(config)
        const payload = {
            "content": task.title,
            "description": task.description,
            "due_datetime": task.datetime,
            "label": ['y12w', task.cycle, ...(task.labels ?? [])]

        }

        try {
            const response = await firstValueFrom(
                this.http.post(`${this.baseURL}/tasks`, payload, {
                    headers: this.headers,
                }),
            );
            return response.data;
        } catch (error) {
            console.error('Error creating task in API:', error?.response?.data || error.message);
            throw new InternalServerErrorException('Failed to create the task.');
        }
    }
    async getTasks(config: ProviderConfig, filter?: string[]): Promise<any[]> {
        this.tokenHeaderBuild(config)
        filter?.push('y12w')
        const filterFormatted = filter?.map(tag => `@${tag}`).join(" & ")
        try {
            const response = await firstValueFrom(
                this.http.get(`${this.baseURL}/tasks`, {
                    headers: this.headers,
                    params: {
                        filter: filterFormatted
                    }
                }),
            );
            const data = response.data;
            return data.map(({ content, description, due, labels }) => ({
                title: content,
                description,
                datetime: due?.datetime ?? null,
                labels,
                cycle: labels.find(label =>
                    label.toLowerCase().startsWith('cycle')
                ) ?? null,
            }));
        } catch (error) {
            console.error('Error fetching tasks from the API:', error?.response?.data || error.message);
            throw new InternalServerErrorException('Unable to retrieve tasks.');
        }
    }
    private async createLabel(labelName: string, color: number = 42) {
        const payload: any = { name: labelName, color }
        try {
            await firstValueFrom(
                this.http.post(`${this.baseURL}/labels`, payload, {
                    headers: this.headers,
                }),
            );
        } catch (error) {
            const statusError = error?.response?.status;


            if (statusError !== 400) {
                {
                    console.error('Unexpected error from the Todoist API:', error?.response?.data || error.message);
                    throw new Error('Critical failure while communicating with Todoist.');
                }
            }
        }
    }
    private tokenHeaderBuild(config: ProviderConfig) {
        const token = config.apiKey;
        if (!token) {
            throw new Error('Todoist api token is not configured');
        }

        this.headers = {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        };
    }
}