import { describe, it, expect } from 'vitest';
import { MockGenerator } from '../mock-generator';
import { Config } from '../../config/types';
import { PropertyMetadata } from '../../parser/type-parser';

describe('MockGenerator with Config', () => {
    it('should use globalMock defaults from config', () => {
        const config: Config = {
            inputs: [],
            globalMock: {
                'string': 'config-string',
                'number': 42
            }
        };
        const generator = new MockGenerator(config);

        const stringProp: PropertyMetadata = { name: 'test', type: 'string', isOptional: false, kind: 'primitive' };
        const numberProp: PropertyMetadata = { name: 'test', type: 'number', isOptional: false, kind: 'primitive' };

        expect(generator.generateMock(stringProp)).toBe('config-string');
        expect(generator.generateMock(numberProp)).toBe(42);
    });

    it('should use property overrides from config', () => {
        const config: Config = {
            inputs: [],
            overrides: {
                'email': 'fixed@example.com',
                'id': () => 'generated-id'
            }
        };
        const generator = new MockGenerator(config);

        const emailProp: PropertyMetadata = { name: 'email', type: 'string', isOptional: false, kind: 'primitive' };
        const idProp: PropertyMetadata = { name: 'id', type: 'number', isOptional: false, kind: 'primitive' };

        expect(generator.generateMock(emailProp)).toBe('fixed@example.com');
        expect(generator.generateMock(idProp)).toBe('generated-id');
    });

    it('should prioritize overrides over globalMock', () => {
        const config: Config = {
            inputs: [],
            globalMock: {
                'string': 'global-string'
            },
            overrides: {
                'special': 'overridden-string'
            }
        };
        const generator = new MockGenerator(config);

        const regularProp: PropertyMetadata = { name: 'regular', type: 'string', isOptional: false, kind: 'primitive' };
        const specialProp: PropertyMetadata = { name: 'special', type: 'string', isOptional: false, kind: 'primitive' };

        expect(generator.generateMock(regularProp)).toBe('global-string');
        expect(generator.generateMock(specialProp)).toBe('overridden-string');
    });

    it('should support per-input merged configuration', () => {
        // Simulating the merge logic in CLI
        const globalConfig: Config = {
            inputs: [],
            overrides: { 'globalKey': 'globalValue' }
        };
        const inputOverride = {
            path: 'test.ts',
            overrides: { 'price': () => 99.9 }
        };

        const mergedConfig: Config = {
            ...globalConfig,
            overrides: {
                ...globalConfig.overrides,
                ...inputOverride.overrides
            }
        };

        const generator = new MockGenerator(mergedConfig);
        const priceProp: PropertyMetadata = { name: 'price', type: 'number', isOptional: false, kind: 'primitive' };
        const globalProp: PropertyMetadata = { name: 'globalKey', type: 'string', isOptional: false, kind: 'primitive' };

        expect(generator.generateMock(priceProp)).toBe(99.9);
        expect(generator.generateMock(globalProp)).toBe('globalValue');
    });
});
