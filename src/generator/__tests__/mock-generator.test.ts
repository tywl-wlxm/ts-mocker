import { describe, it, expect } from 'vitest';
import { MockGenerator } from '../mock-generator';
import { PropertyMetadata } from '../../parser/type-parser';

describe('MockGenerator', () => {
    const generator = new MockGenerator();

    it('should generate a string for string type', () => {
        const prop: PropertyMetadata = { name: 'test', type: 'string', isOptional: false, kind: 'primitive' };
        expect(generator.generateMock(prop)).toBe('sample-string');
    });

    it('should generate a number for number type', () => {
        const prop: PropertyMetadata = { name: 'test', type: 'number', isOptional: false, kind: 'primitive' };
        expect(generator.generateMock(prop)).toBe(0);
    });

    it('should generate an array with one item', () => {
        const prop: PropertyMetadata = {
            name: 'test',
            type: 'string[]',
            isOptional: false,
            kind: 'array',
            itemMetadata: { name: 'test', type: 'string', isOptional: false, kind: 'primitive' }
        };
        const result = generator.generateMock(prop);
        expect(Array.isArray(result)).toBe(true);
        expect(result).toHaveLength(1);
        expect(result[0]).toBe('sample-string');
    });

    it('should generate a nested object', () => {
        const prop: PropertyMetadata = {
            name: 'user',
            type: 'User',
            isOptional: false,
            kind: 'object',
            nestedProperties: [
                { name: 'id', type: 'number', isOptional: false, kind: 'primitive' },
                { name: 'name', type: 'string', isOptional: false, kind: 'primitive' }
            ]
        };
        const result = generator.generateMock(prop);
        expect(result).toEqual({ id: 0, name: 'sample-string' });
    });

    it('should pick the first value from a union', () => {
        const prop: PropertyMetadata = {
            name: 'status',
            type: '"active" | "inactive"',
            isOptional: false,
            kind: 'union',
            unionValues: ['active', 'inactive']
        };
        expect(generator.generateMock(prop)).toBe('active');
    });
});
