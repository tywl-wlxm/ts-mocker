import { describe, it, expect } from 'vitest';
import { TypeParser } from '../type-parser';
import * as path from 'path';
import * as fs from 'fs';

describe('TypeParser', () => {
    const parser = new TypeParser();
    const testFile = path.resolve(process.cwd(), 'temp-test-types.ts');

    it('should parse a simple interface', () => {
        const content = `
      export interface SimpleUser {
        id: number;
        name: string;
      }
    `;
        fs.writeFileSync(testFile, content);

        try {
            const metadata = parser.parseFile(testFile);
            expect(metadata).toHaveLength(1);
            expect(metadata[0].name).toBe('SimpleUser');
            expect(metadata[0].properties).toHaveLength(2);
            expect(metadata[0].properties[0].name).toBe('id');
            expect(metadata[0].properties[0].type).toBe('number');
        } finally {
            if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        }
    });

    it('should parse union types', () => {
        const content = `
      export interface Status {
        value: "active" | "inactive";
      }
    `;
        fs.writeFileSync(testFile, content);

        try {
            const metadata = parser.parseFile(testFile);
            const prop = metadata[0].properties[0];
            expect(prop.kind).toBe('union');
            expect(prop.unionValues).toEqual(['active', 'inactive']);
        } finally {
            if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        }
    });
});
