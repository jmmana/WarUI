// Shared safety net for docs example tests (happy-dom). Example code may
// schedule timers, animation frames or idle callbacks that outlive a test.
// When they fire after the environment is torn down they raise "unhandled
// errors" (`document is not defined`, lit-html render after teardown...).
// After every test this cancels whatever is still pending, then yields so
// already-queued microtasks and Lit updates settle while the DOM still exists.
import { afterAll, afterEach } from 'vitest';

type Cancel = (id: never) => void;
const pending = new Map<Cancel, Set<unknown>>();

function track(
  scheduleName: 'setTimeout' | 'setInterval' | 'requestAnimationFrame' | 'requestIdleCallback',
  cancelName: 'clearTimeout' | 'clearInterval' | 'cancelAnimationFrame' | 'cancelIdleCallback',
  once: boolean,
) {
  const g = globalThis as unknown as Record<string, any>;
  const schedule = g[scheduleName];
  if (typeof schedule !== 'function' || schedule.__tracked) return;
  const cancel = g[cancelName]?.bind(globalThis) as Cancel | undefined;
  if (!cancel) return;
  const ids = new Set<unknown>();
  pending.set(cancel, ids);
  const wrapped = function (this: unknown, cb: (...a: unknown[]) => void, ...rest: unknown[]) {
    let id: unknown;
    const run = once
      ? (...a: unknown[]) => {
          ids.delete(id);
          return cb(...a);
        }
      : cb;
    id = schedule.call(globalThis, run, ...rest);
    ids.add(id);
    return id;
  };
  (wrapped as unknown as { __tracked: boolean }).__tracked = true;
  g[scheduleName] = wrapped;
}

track('setTimeout', 'clearTimeout', true);
track('setInterval', 'clearInterval', false);
track('requestAnimationFrame', 'cancelAnimationFrame', true);
track('requestIdleCallback', 'cancelIdleCallback', true);

// Examples call fetch() with relative URLs; happy-dom resolves them against
// http://localhost:3000, which raised ECONNREFUSED as unhandled errors in CI.
// Tests that need fetch install their own mock (vi.stubGlobal/spyOn) and win.
const offlineFetch = (() =>
  Promise.resolve(new Response('', { status: 404 }))) as typeof fetch;
globalThis.fetch = offlineFetch;

async function drain() {
  // Let queued microtasks / Lit updates finish while the DOM is alive.
  for (let i = 0; i < 3; i++) await Promise.resolve();
  for (const [cancel, ids] of pending) {
    for (const id of ids) {
      try {
        cancel(id as never);
      } catch {
        /* environment already gone */
      }
    }
    ids.clear();
  }
  await new Promise<void>((done) => queueMicrotask(done));
}

afterEach(drain);
afterAll(drain);
