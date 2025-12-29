import { InterfaceMetadata, EndpointMetadata } from "../parser/type-parser";
import { MockGenerator } from "./mock-generator";

import { Config, defaultConfig } from "../config/types";

export interface HandlerOptions {
    method: string;
    url: string;
    interfaceName: string;
}

export class HandlerGenerator {
    private mockGenerator: MockGenerator;

    constructor(config: Config = defaultConfig) {
        this.mockGenerator = new MockGenerator(config);
    }

    public generate(interfaces: InterfaceMetadata[], endpoints: EndpointMetadata[], options: HandlerOptions[]): string {
        let handlersCode = 'import { http, HttpResponse } from "msw";\n\n';

        const handlers: string[] = [];

        // Generate from manual options (Interface-based)
        for (const option of options) {
            const meta = interfaces.find(m => m.name === option.interfaceName);
            if (!meta) continue;

            const mockData = this.mockGenerator.generateMockFromProperties(meta.properties);
            const mockJson = JSON.stringify(mockData, null, 2);

            const handler = `
export const ${option.interfaceName}Handler = http.${option.method.toLowerCase()}('${option.url}', () => {
  return HttpResponse.json(${mockJson});
});
`;
            handlers.push(handler);
        }

        // Generate from extracted endpoints (Function/Class-based)
        for (const endpoint of endpoints) {
            const mockData = this.mockGenerator.generateMock(endpoint.responseType);
            const mockJson = JSON.stringify(mockData, null, 2);
            const method = (endpoint.method || 'GET').toLowerCase();
            const url = endpoint.url || '/api/unknown';

            const handler = `
export const ${endpoint.name}Handler = http.${method}('${url}', () => {
  return HttpResponse.json(${mockJson});
});
`;
            handlers.push(handler);
        }

        const allHandlerNames = [
            ...options.map(o => `${o.interfaceName}Handler`),
            ...endpoints.map(e => `${e.name}Handler`)
        ];

        handlersCode += handlers.join("\n");
        handlersCode += `\nexport const handlers = [\n  ${allHandlerNames.join(",\n  ")}\n];\n`;

        return handlersCode;
    }
}
