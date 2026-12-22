import { beforeAll } from 'vitest';

/** Time allowed for the cold import and first mount on a busy runner. */
const WARM_UP_TIMEOUT = 120_000;

/** Loads the library and mounts one example before the tests of a file start. */
export function warmUpExample(open: () => Promise<unknown>): void {
  beforeAll(async () => {
    await open();
    document.body.innerHTML = '';
  }, WARM_UP_TIMEOUT);
}
