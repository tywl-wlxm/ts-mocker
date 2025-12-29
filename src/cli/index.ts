#!/usr/bin/env node
import { Command } from "commander";
import * as path from "path";
import * as fs from "fs";
import { TypeParser } from "../parser/type-parser";
import { HandlerGenerator, HandlerOptions } from "../generator/handler-generator";
import { BrowserSetupGenerator } from "../generator/browser-setup-generator";
import { loadConfig } from "../config/loader";
import { Config, InputConfig } from "../config/types";

const program = new Command();

program
    .name("msw-mocker-gen")
    .description("Generate MSW mock handlers from TypeScript interfaces")
    .version("1.0.0");

program
    .option("-i, --input <path>", "Input TypeScript file")
    .option("-o, --output <path>", "Output directory")
    .option("-c, --config <path>", "Configuration file path")
    .option("-u, --url <url>", "Mock URL", "/api/data")
    .option("-m, --method <method>", "HTTP method", "GET")
    .option("--init-browser", "Generate browser.ts MSW worker setup")
    .action(async (cliOptions) => {
        const config: Config = await loadConfig(cliOptions.config);

        // Merge CLI options into config (CLI takes precedence)
        if (cliOptions.output) config.outputDir = cliOptions.output;
        if (cliOptions.initBrowser !== undefined) config.initBrowser = cliOptions.initBrowser;

        // Collect inputs
        let inputs: InputConfig[] = [];
        if (cliOptions.input) {
            inputs.push({
                path: cliOptions.input,
                url: cliOptions.url,
                method: cliOptions.method
            });
        }

        if (config.inputs && config.inputs.length > 0) {
            const configInputs = config.inputs.map(input =>
                typeof input === 'string' ? { path: input } : input
            );
            inputs = [...inputs, ...configInputs];
        }

        if (inputs.length === 0) {
            console.error("Error: No input files specified. Use -i or a config file.");
            process.exit(1);
        }

        const outputDir = path.resolve(process.cwd(), config.outputDir || "./generated");
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const parser = new TypeParser();
        const generatedFiles: string[] = [];

        for (const input of inputs) {
            const inputPath = path.resolve(process.cwd(), input.path);
            if (!fs.existsSync(inputPath)) {
                console.warn(`Warning: Input file not found: ${inputPath}. Skipping.`);
                continue;
            }

            // Create a local config for this input by merging global config with input-specific config
            const localConfig: Config = {
                ...config,
                globalMock: {
                    ...config.globalMock,
                    ...input.globalMock
                },
                overrides: {
                    ...config.overrides,
                    ...input.overrides
                }
            };

            const { interfaces, endpoints } = parser.parseFile(inputPath);
            if (interfaces.length === 0 && endpoints.length === 0) {
                console.warn(`Warning: No metadata found in ${input.path}. Skipping.`);
                continue;
            }

            const generator = new HandlerGenerator(localConfig);
            const handlerOptions: HandlerOptions[] = interfaces.map(meta => ({
                method: input.method || cliOptions.method || 'GET',
                url: input.url || cliOptions.url || '/api/unknown',
                interfaceName: meta.name
            }));

            const code = generator.generate(interfaces, endpoints, handlerOptions);
            const fileName = path.basename(inputPath, ".ts") + ".mock.ts";
            const outputPath = path.join(outputDir, fileName);

            fs.writeFileSync(outputPath, code);
            generatedFiles.push(fileName);
            console.log(`Successfully generated mock handlers: ${outputPath}`);
        }

        if (config.initBrowser) {
            const browserGenerator = new BrowserSetupGenerator();
            const browserCode = browserGenerator.generate(generatedFiles);
            const browserPath = path.join(outputDir, "browser.ts");
            fs.writeFileSync(browserPath, browserCode.trim() + "\n");
            console.log(`Successfully generated browser setup: ${browserPath}`);
        }
    });

program.parseAsync();
