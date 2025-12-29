import { PropertyMetadata } from "../parser/type-parser";

export class MockGenerator {
    public generateMock(prop: PropertyMetadata): any {
        if (prop.kind === 'union' && prop.unionValues && prop.unionValues.length > 0) {
            return prop.unionValues[0];
        }

        if (prop.kind === 'array' && prop.itemMetadata) {
            return [this.generateMock(prop.itemMetadata)];
        }

        if (prop.kind === 'object' && prop.nestedProperties) {
            return this.generateMockFromProperties(prop.nestedProperties);
        }

        // Primitive fallbacks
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
}
