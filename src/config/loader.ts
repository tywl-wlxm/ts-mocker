import * as path from 'path';
import * as fs from 'fs';
import { Config, defaultConfig } from './types';

export async function loadConfig(configPath?: string): Promise<Config> {
    const resolvedPath = configPath
        ? path.resolve(process.cwd(), configPath)
        : path.resolve(process.cwd(), 'msw-mocker.config.ts');

    if (!fs.existsSync(resolvedPath)) {
        if (configPath) {
            throw new Error(`Config file not found: ${resolvedPath}`);
        }
        return defaultConfig;
    }

    try {
        // Simple dynamic import for now. 
        // In a real CLI tool, we might use a more robust loader like 'cosmiconfig' or 'jiti'
        // For this environment, we'll try dynamic import.
        const module = await import(resolvedPath);
        const userConfig = module.default || module;

        return {
            ...defaultConfig,
            ...userConfig,
            globalMock: {
                ...defaultConfig.globalMock,
                ...userConfig.globalMock
            },
            overrides: {
                ...userConfig.overrides
            }
        };
    } catch (error) {
        console.warn(`Failed to load config from ${resolvedPath}, using defaults.`);
        return defaultConfig;
    }
}
