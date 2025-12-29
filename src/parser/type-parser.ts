import { Project, Symbol, Type, InterfaceDeclaration, TypeAliasDeclaration } from "ts-morph";

export interface PropertyMetadata {
    name: string;
    type: string;
    isOptional: boolean;
    kind: 'primitive' | 'object' | 'array' | 'union';
    nestedProperties?: PropertyMetadata[];
    itemMetadata?: PropertyMetadata;
    unionValues?: any[];
}

export interface InterfaceMetadata {
    name: string;
    properties: PropertyMetadata[];
}

export class TypeParser {
    private project: Project;

    constructor(tsconfigPath?: string) {
        this.project = new Project({
            tsConfigFilePath: tsconfigPath,
            skipAddingFilesFromTsConfig: !tsconfigPath,
        });
    }

    public parseFile(filePath: string): InterfaceMetadata[] {
        const existingFile = this.project.getSourceFile(filePath);
        if (existingFile) {
            this.project.removeSourceFile(existingFile);
        }
        const sourceFile = this.project.addSourceFileAtPath(filePath);
        const interfaces = sourceFile.getInterfaces();
        const typeAliases = sourceFile.getTypeAliases();

        const metadata: InterfaceMetadata[] = [];

        for (const interfaceDec of interfaces) {
            if (interfaceDec.isExported()) {
                metadata.push(this.parseInterface(interfaceDec));
            }
        }

        for (const typeAlias of typeAliases) {
            if (typeAlias.isExported() && typeAlias.getType().isObject()) {
                metadata.push(this.parseTypeAlias(typeAlias));
            }
        }

        return metadata;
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
                };
            }
        }

        return {
            name,
            type: typeText,
            isOptional,
            kind: 'primitive',
        };
    }
}
