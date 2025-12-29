export interface GlobalMockConfig {
    [type: string]: any | (() => any);
}

export interface PropertyOverride {
    [propertyName: string]: any | (() => any);
}

export interface InputConfig {
    path: string;
    url?: string;
    method?: string;
    globalMock?: GlobalMockConfig;
    overrides?: PropertyOverride;
}

export interface Config {
    inputs: (string | InputConfig)[];
    outputDir?: string;
    globalMock?: GlobalMockConfig;
    overrides?: PropertyOverride;
    initBrowser?: boolean;
}

export const defaultConfig: Config = {
    inputs: [],
    outputDir: './generated',
    globalMock: {
        'string': 'sample-string',
        'number': 0,
        'boolean': false,
        'Date': () => new Date().toISOString(),
    },
};
