import { describe, it, expect } from 'vitest';
import { TypeParser } from '../type-parser';
import { MockGenerator } from '../../generator/mock-generator';
import * as path from 'path';
import * as fs from 'fs';

describe('JSDoc Mock Generation', () => {
    const parser = new TypeParser();
    const generator = new MockGenerator();
    const testFile = path.resolve(process.cwd(), 'temp-jsdoc-test.ts');

    it('should use @example tag for mock data', () => {
        const content = `
            export interface JSDocUser {
                /** @example "john_doe" */
                username: string;
                /** @example 25 */
                age: number;
                /** @example true */
                active: boolean;
            }
        `;
        fs.writeFileSync(testFile, content);

        try {
            const { interfaces } = parser.parseFile(testFile);
            const mock = generator.generateMockFromProperties(interfaces[0].properties);

            expect(mock.username).toBe('john_doe');
            expect(mock.age).toBe(25);
            expect(mock.active).toBe(true);
        } finally {
            if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        }
    });

    it('should use @default tag if @example is missing', () => {
        const content = `
            export interface DefaultUser {
                /** @default "guest" */
                role: string;
            }
        `;
        fs.writeFileSync(testFile, content);

        try {
            const { interfaces } = parser.parseFile(testFile);
            const mock = generator.generateMockFromProperties(interfaces[0].properties);

            expect(mock.role).toBe('guest');
        } finally {
            if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        }
    });
});
