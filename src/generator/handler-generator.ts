import { InterfaceMetadata } from "../parser/type-parser";
import { MockGenerator } from "./mock-generator";

export interface HandlerOptions {
    method: string;
    url: string;
    interfaceName: string;
}

export class HandlerGenerator {
    private mockGenerator: MockGenerator;

    constructor() {
        this.mockGenerator = new MockGenerator();
    }

    public generate(metadata: InterfaceMetadata[], options: HandlerOptions[]): string {
        let handlersCode = 'import { http, HttpResponse } from "msw";\n\n';

        const handlers: string[] = [];

        for (const option of options) {
            const meta = metadata.find(m => m.name === option.interfaceName);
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

        handlersCode += handlers.join("\n");
        handlersCode += `\nexport const handlers = [\n  ${options.map(o => `${o.interfaceName}Handler`).join(",\n  ")}\n];\n`;

        return handlersCode;
    }
}
