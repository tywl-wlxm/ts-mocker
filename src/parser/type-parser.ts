import { Project, Symbol, Type, InterfaceDeclaration, TypeAliasDeclaration } from "ts-morph";

export interface PropertyMetadata {
    name: string;
    type: string;
    isOptional: boolean;
    kind: 'primitive' | 'object' | 'array' | 'union';
    nestedProperties?: PropertyMetadata[];
    itemMetadata?: PropertyMetadata;
    unionValues?: any[];
    jsDocTags?: { [key: string]: string };
}

export interface InterfaceMetadata {
    name: string;
    properties: PropertyMetadata[];
}

export interface EndpointMetadata {
    name: string;
    url?: string;
    method?: string;
    responseType: PropertyMetadata;
}

export class TypeParser {
    private project: Project;

    constructor(tsconfigPath?: string) {
        this.project = new Project({
            tsConfigFilePath: tsconfigPath,
            skipAddingFilesFromTsConfig: !tsconfigPath,
        });
    }

    public parseFile(filePath: string): { interfaces: InterfaceMetadata[], endpoints: EndpointMetadata[] } {
        const existingFile = this.project.getSourceFile(filePath);
        if (existingFile) {
            this.project.removeSourceFile(existingFile);
        }
        const sourceFile = this.project.addSourceFileAtPath(filePath);

        const interfaces: InterfaceMetadata[] = [];
        const endpoints: EndpointMetadata[] = [];

        // Parse Interfaces
        for (const interfaceDec of sourceFile.getInterfaces()) {
            if (interfaceDec.isExported()) {
                interfaces.push(this.parseInterface(interfaceDec));
            }
        }

        // Parse Type Aliases
        for (const typeAlias of sourceFile.getTypeAliases()) {
            if (typeAlias.isExported() && typeAlias.getType().isObject()) {
                interfaces.push(this.parseTypeAlias(typeAlias));
            }
        }

        // Parse Functions
        for (const func of sourceFile.getFunctions()) {
            if (func.isExported()) {
                endpoints.push(this.parseFunction(func));
            }
        }

        for (const variable of sourceFile.getVariableDeclarations()) {
            const initializer = variable.getInitializer();
            if (variable.isExported() && initializer && (initializer.getKindName() === 'ArrowFunction' || initializer.getKindName() === 'FunctionExpression')) {
                endpoints.push(this.parseFunction(variable as any));
            }
        }

        // Parse Classes
        for (const classDec of sourceFile.getClasses()) {
            if (classDec.isExported()) {
                for (const method of classDec.getMethods()) {
                    endpoints.push(this.parseFunction(method as any));
                }
            }
        }

        return { interfaces, endpoints };
    }

    private parseFunction(func: any): EndpointMetadata {
        const name = func.getName ? func.getName() : (func.getSymbol ? func.getSymbol().getName() : 'anonymous');

        let returnType;
        if (func.getReturnType) {
            returnType = func.getReturnType();
        } else if (func.getType) {
            const signatures = func.getType().getCallSignatures();
            if (signatures.length > 0) {
                returnType = signatures[0].getReturnType();
            } else {
                returnType = func.getType();
            }
        }

        // Extract T from Promise<T>
        let actualType = returnType;
        if (returnType && returnType.getSymbol()?.getName() === 'Promise') {
            const typeArgs = returnType.getTypeArguments();
            if (typeArgs.length > 0) {
                actualType = typeArgs[0];
            }
        }

        const responseType = this.parseProperty(func.getSymbol()!, actualType || returnType, false);

        // Heuristic URL and Method extraction
        const { url, method } = this.extractEndpointInfo(func);

        return {
            name: name === '__computed' ? 'endpoint' : name,
            url,
            method,
            responseType
        };
    }

    private extractEndpointInfo(func: any): { url?: string, method?: string } {
        const body = func.getBody ? func.getBody().getText() : (func.getInitializer ? func.getInitializer().getText() : '');

        // Improved regex for fetch/axios including backticks
        const urlMatch = body.match(/(?:fetch|axios\.(?:get|post|put|delete)|\.get|\.post|\.put|\.delete)\s*\(\s*[`'"]([^`'"]+)[`'"]/);
        const url = urlMatch ? urlMatch[1] : undefined;

        let method = 'GET';
        if (body.includes('method: \'POST\'') || body.includes('method: "POST"') || body.includes('.post(')) method = 'POST';
        if (body.includes('method: \'PUT\'') || body.includes('method: "PUT"') || body.includes('.put(')) method = 'PUT';
        if (body.includes('method: \'DELETE\'') || body.includes('method: "DELETE"') || body.includes('.delete(')) method = 'DELETE';

        return { url, method };
    }

    private parseInterface(interfaceDec: InterfaceDeclaration): InterfaceMetadata {
        return {
            name: interfaceDec.getName(),
            properties: interfaceDec.getProperties().map(prop => this.parseProperty(prop.getSymbol()!, prop.getType(), prop.hasQuestionToken())),
        };
    }

    private parseTypeAlias(typeAlias: TypeAliasDeclaration): InterfaceMetadata {
        const type = typeAlias.getType();
        return {
            name: typeAlias.getName(),
            properties: type.getApparentProperties().map(symbol => {
                const valDec = symbol.getValueDeclaration();
                const isOptional = valDec ? (valDec as any).hasQuestionToken?.() ?? false : false;
                return this.parseProperty(symbol, symbol.getTypeAtLocation(typeAlias), isOptional);
            }),
        };
    }

    private parseProperty(symbol: Symbol, type: Type, isOptional: boolean): PropertyMetadata {
        const name = symbol.getName();
        const typeText = type.getText();
        const jsDocTags = this.extractJsDocTags(symbol);

        if (type.isUnion()) {
            const unionTypes = type.getUnionTypes();
            // A union is considered a literal union if all its components are literals
            // We ignore null/undefined for literal check if they are part of the union
            const isLiteralUnion = unionTypes.every(t => t.isLiteral() || t.isNull() || t.isUndefined());

            if (isLiteralUnion && unionTypes.some(t => t.isLiteral())) {
                return {
                    name,
                    type: typeText,
                    isOptional,
                    kind: 'union',
                    unionValues: unionTypes
                        .filter(t => t.isLiteral())
                        .map(t => t.getLiteralValue()),
                    jsDocTags
                };
            }
        }

        if (type.isArray()) {
            const elementType = type.getArrayElementTypeOrThrow();
            return {
                name,
                type: typeText,
                isOptional,
                kind: 'array',
                itemMetadata: this.parseProperty(symbol, elementType, false),
                jsDocTags
            };
        }

        if (type.isObject() && !type.isString() && !type.isNumber() && !type.isBoolean() && typeText !== 'Date') {
            const properties = type.getApparentProperties();
            // Avoid infinite recursion for simple objects or built-ins
            if (properties.length > 0 && !typeText.startsWith('globalThis.')) {
                return {
                    name,
                    type: typeText,
                    isOptional,
                    kind: 'object',
                    nestedProperties: properties.map(p => {
                        const valDec = p.getValueDeclaration();
                        const propOptional = valDec ? (valDec as any).hasQuestionToken?.() ?? false : false;
                        return this.parseProperty(p, p.getTypeAtLocation(valDec || symbol.getDeclarations()[0]), propOptional);
                    }),
                    jsDocTags
                };
            }
        }

        return {
            name,
            type: typeText,
            isOptional,
            kind: 'primitive',
            jsDocTags
        };
    }

    private extractJsDocTags(symbol: Symbol): { [key: string]: string } | undefined {
        const decl = symbol.getDeclarations()[0];
        if (!decl || !(decl as any).getJsDocs) return undefined;

        const tags: { [key: string]: string } = {};
        for (const jsdoc of (decl as any).getJsDocs()) {
            for (const tag of jsdoc.getTags()) {
                const name = tag.getTagName();
                const text = tag.getCommentText();
                if (text) {
                    tags[name] = typeof text === 'string' ? text : text.map((t: any) => t.text).join('');
                }
            }
        }
        return Object.keys(tags).length > 0 ? tags : undefined;
    }
}
