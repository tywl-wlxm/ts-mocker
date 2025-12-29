#!/usr/bin/env node
import { Command } from "commander";
import * as path from "path";
import * as fs from "fs";
import { TypeParser } from "../parser/type-parser";
import { HandlerGenerator, HandlerOptions } from "../generator/handler-generator";
import { BrowserSetupGenerator } from "../generator/browser-setup-generator";

const program = new Command();

program
    .name("ts-mocker")
    .description("Generate MSW mock handlers from TypeScript interfaces")
    .version("1.0.0");

program
    .requiredOption("-i, --input <path>", "Input TypeScript file")
    .requiredOption("-o, --output <path>", "Output directory")
    .option("-u, --url <url>", "Mock URL", "/api/data")
    .option("-m, --method <method>", "HTTP method", "GET")
    .option("--init-browser", "Generate browser.ts MSW worker setup", false)
    .action((options) => {
        const inputPath = path.resolve(process.cwd(), options.input);
        const outputDir = path.resolve(process.cwd(), options.output);

        if (!fs.existsSync(inputPath)) {
            console.error(`Error: Input file not found: ${inputPath}`);
            process.exit(1);
        }

        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const parser = new TypeParser();
        const metadata = parser.parseFile(inputPath);

        if (metadata.length === 0) {
            console.error("Error: No interfaces or types found in the input file.");
            process.exit(1);
        }

        const generator = new HandlerGenerator();

        // For simplicity, we generate handlers for all interfaces found
        const handlerOptions: HandlerOptions[] = metadata.map(meta => ({
            method: options.method,
            url: options.url,
            interfaceName: meta.name
        }));

        const code = generator.generate(metadata, handlerOptions);
        const fileName = path.basename(inputPath, ".ts") + ".mock.ts";
        const outputPath = path.join(outputDir, fileName);

        fs.writeFileSync(outputPath, code);
        console.log(`Successfully generated mock handlers: ${outputPath}`);

        if (options.initBrowser) {
            const browserGenerator = new BrowserSetupGenerator();
            // In a real scenario, we might collect all generated files in the outputDir
            // For now, we just use the current one
            const browserCode = browserGenerator.generate([fileName]);
            const browserPath = path.join(outputDir, "browser.ts");
            fs.writeFileSync(browserPath, browserCode.trim() + "\n");
            console.log(`Successfully generated browser setup: ${browserPath}`);
            console.log("\n--- Integration Tip ---");
            console.log("In your main entry point (e.g., main.tsx):");
            console.log(`
import { enableMocking } from './mocks/browser'; // adjust path

enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
});
            `);
        }
    });

program.parse();
