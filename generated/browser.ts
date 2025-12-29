import { setupWorker } from 'msw/browser';
import { handlers as handlers0 } from './nested-types.mock';

export const worker = setupWorker(...handlers0);

export async function enableMocking() {
  if (process.env.NODE_ENV !== 'development') {
    return;
  }

  return worker.start({
    onUnhandledRequest: 'bypass',
  });
}
