export interface ProviderConfig {
    apiKey?: string
}
export interface TaskData {
    title: string;
    datetime: Date;
    labels?: string[];
    description?: string;
    cycle?: string;
}
export interface ITodoProvider {
    getTasks(config: ProviderConfig, filter?: string[]): Promise<any[]>;
    createTasks(task: TaskData, config: ProviderConfig): Promise<any>;
}