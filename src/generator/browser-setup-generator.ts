export class BrowserSetupGenerator {
    public generate(handlerFileNames: string[]): string {
        const imports = handlerFileNames
            .map((file, index) => `import { handlers as handlers${index} } from './${file.replace(/\.ts$/, '')}';`)
            .join('\n');

        const handlersArray = handlerFileNames
            .map((_, index) => `...handlers${index}`)
            .join(', ');

        return `
import { setupWorker } from 'msw/browser';
${imports}

export const worker = setupWorker(${handlersArray});

export async function enableMocking() {
  if (process.env.NODE_ENV !== 'development') {
    return;
  }

  return worker.start({
    onUnhandledRequest: 'bypass',
  });
}
`;
    }
}
