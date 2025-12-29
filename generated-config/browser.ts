import { setupWorker } from 'msw/browser';
import { handlers as handlers0 } from './api-types.mock';
import { handlers as handlers1 } from './nested-types.mock';

export const worker = setupWorker(...handlers0, ...handlers1);

export async function enableMocking() {
  if (process.env.NODE_ENV !== 'development') {
    return;
  }

  return worker.start({
    onUnhandledRequest: 'bypass',
  });
}
