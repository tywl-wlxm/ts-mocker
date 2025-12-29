import { describe, it, expect } from 'vitest';
import { HandlerGenerator } from '../handler-generator';
import { InterfaceMetadata } from '../../parser/type-parser';

describe('HandlerGenerator', () => {
    const generator = new HandlerGenerator();

    it('should generate MSW handler code correctly', () => {
        const metadata: InterfaceMetadata[] = [
            {
                name: 'User',
                properties: [
                    { name: 'id', type: 'number', isOptional: false, kind: 'primitive' },
                    { name: 'name', type: 'string', isOptional: false, kind: 'primitive' }
                ]
            }
        ];

        const options = [{ method: 'GET', url: '/api/user', interfaceName: 'User' }];

        const code = generator.generate(metadata, [], options);

        expect(code).toContain('import { http, HttpResponse } from "msw";');
        expect(code).toContain('export const UserHandler = http.get(\'/api/user\'');
        expect(code).toContain('return HttpResponse.json({');
        expect(code).toContain('"id": 0');
        expect(code).toContain('"name": "sample-string"');
        expect(code).toContain('export const handlers = [');
    });
});
