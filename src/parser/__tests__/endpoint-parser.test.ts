import { describe, it, expect } from 'vitest';
import { TypeParser } from '../type-parser';
import * as path from 'path';
import * as fs from 'fs';

describe('TypeParser - Endpoints', () => {
    const parser = new TypeParser();
    const testFile = path.resolve(process.cwd(), 'temp-test-endpoints.ts');

    it('should parse an exported async function with fetch', () => {
        const content = `
            export interface User { id: number; name: string; }
            export async function getUser(id: number): Promise<User> {
                const res = await fetch(\`/api/users/\${id}\`);
                return res.json();
            }
        `;
        fs.writeFileSync(testFile, content);

        try {
            const { endpoints } = parser.parseFile(testFile);
            expect(endpoints.length).toBe(1);
            expect(endpoints[0].name).toBe('getUser');
            expect(endpoints[0].url).toBe('/api/users/${id}');
            expect(endpoints[0].method).toBe('GET');
            expect(endpoints[0].responseType.kind).toBe('object');
            expect(endpoints[0].responseType.nestedProperties?.length).toBe(2);
        } finally {
            if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        }
    });

    it('should parse an exported arrow function with axios', () => {
        const content = `
            export interface Post { id: number; title: string; }
            export const createPost = async (data: any): Promise<Post> => {
                const res = await axios.post('/api/posts', data);
                return res.data;
            };
        `;
        fs.writeFileSync(testFile, content);

        try {
            const { endpoints } = parser.parseFile(testFile);
            expect(endpoints.length).toBe(1);
            expect(endpoints[0].name).toBe('createPost');
            expect(endpoints[0].url).toBe('/api/posts');
            expect(endpoints[0].method).toBe('POST');
        } finally {
            if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        }
    });

    it('should parse methods in a service class', () => {
        const content = `
            export interface Todo { id: number; task: string; }
            export class TodoService {
                async getTodos(): Promise<Todo[]> {
                    return fetch('/api/todos').then(r => r.json());
                }
                
                async deleteTodo(id: number): Promise<void> {
                    await fetch(\`/api/todos/\${id}\`, { method: 'DELETE' });
                }
            }
        `;
        fs.writeFileSync(testFile, content);

        try {
            const { endpoints } = parser.parseFile(testFile);
            expect(endpoints.length).toBe(2);
            expect(endpoints.find(e => e.name === 'getTodos')?.url).toBe('/api/todos');
            expect(endpoints.find(e => e.name === 'deleteTodo')?.method).toBe('DELETE');
        } finally {
            if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        }
    });
});
