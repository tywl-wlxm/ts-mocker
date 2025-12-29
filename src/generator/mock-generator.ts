import { PropertyMetadata } from "../parser/type-parser";
import { Config, defaultConfig } from "../config/types";

export class MockGenerator {
    private config: Config;

    constructor(config: Config = defaultConfig) {
        this.config = config;
    }

    public generateMock(prop: PropertyMetadata): any {
        // 0. Check JSDoc tags (@example or @default)
        if (prop.jsDocTags) {
            const example = prop.jsDocTags.example || prop.jsDocTags.default;
            if (example !== undefined) {
                return this.parseJsDocValue(example, prop.type);
            }
        }

        // 1. Check property-specific overrides
        if (this.config.overrides && this.config.overrides[prop.name]) {
            const override = this.config.overrides[prop.name];
            return typeof override === 'function' ? override() : override;
        }

        // 2. Check global type-based mock
        if (prop.kind === 'primitive') {
            const globalValue = this.config.globalMock?.[prop.type];
            if (globalValue !== undefined) {
                return typeof globalValue === 'function' ? globalValue() : globalValue;
            }
        }

        if (prop.kind === 'union' && prop.unionValues && prop.unionValues.length > 0) {
            return prop.unionValues[0];
        }

        if (prop.kind === 'array' && prop.itemMetadata) {
            return [this.generateMock(prop.itemMetadata)];
        }

        if (prop.kind === 'object' && prop.nestedProperties) {
            return this.generateMockFromProperties(prop.nestedProperties);
        }

        // 3. Built-in Fallbacks
        const typeStr = prop.type.toLowerCase();
        if (typeStr.includes("string")) return "sample-string";
        if (typeStr.includes("number")) return 0;
        if (typeStr.includes("boolean")) return false;
        if (typeStr.includes("date")) return new Date().toISOString();

        return null;
    }

    public generateMockFromProperties(properties: PropertyMetadata[]): any {
        const mock: any = {};
        for (const prop of properties) {
            mock[prop.name] = this.generateMock(prop);
        }
        return mock;
    }

    private parseJsDocValue(value: string, targetType: string): any {
        const trimmed = value.trim();

        // Remove quotes if present
        if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
            return trimmed.slice(1, -1);
        }

        if (targetType.includes('number')) {
            const num = Number(trimmed);
            return isNaN(num) ? trimmed : num;
        }

        if (targetType.includes('boolean')) {
            return trimmed === 'true';
        }

        // Try to parse as JSON for complex types
        try {
            return JSON.parse(trimmed);
        } catch {
            return trimmed;
        }
    }
}
