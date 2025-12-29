import { Config } from './src/config/types';

const config: Config = {
    inputs: [
        'examples/api-types.ts',
        {
            path: 'examples/nested-types.ts',
            url: '/api/v1/profile',
            method: 'POST',
            globalMock: {
                'string': 'per-input-string'
            },
            overrides: {
                'username': 'specific-user'
            }
        }
    ],
    outputDir: './generated-config',
    globalMock: {
        'string': 'config-default-string',
        'number': 999
    },
    overrides: {
        'email': () => `user-${Math.floor(Math.random() * 1000)}@example.com`
    },
    initBrowser: true
};

export default config;
