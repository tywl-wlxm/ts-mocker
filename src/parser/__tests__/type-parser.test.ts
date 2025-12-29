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
        email: string;
      }
    `;
    fs.writeFileSync(testFile, content);

    try {
      const { interfaces } = parser.parseFile(testFile);
      expect(interfaces.length).toBe(1);
      expect(interfaces[0].name).toBe('SimpleUser');
      expect(interfaces[0].properties.length).toBe(3);
      expect(interfaces[0].properties[0].name).toBe('id');
      expect(interfaces[0].properties[0].type).toBe('number');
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
      const { interfaces } = parser.parseFile(testFile);
      const prop = interfaces[0].properties[0];
      expect(prop.kind).toBe('union');
      expect(prop.unionValues).toContain('active');
      expect(prop.unionValues).toContain('inactive');
    } finally {
      if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
    }
  });
});
