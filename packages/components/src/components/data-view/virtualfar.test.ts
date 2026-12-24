import { expect, it } from 'vitest';
import { dataViewFeatures } from './features.js';
import { createFarWindow } from './virtualfar.js';
import type { WarDataViewEngineWindow } from './virtualengine-navigation.js';

type Rejected = (reason: unknown) => void;
// The test runs in Node; the package has no Node types.
declare const process: {
  listeners(name: 'unhandledRejection'): Rejected[];
  removeAllListeners(name: 'unhandledRejection'): void;
  on(name: 'unhandledRejection', listener: Rejected): void;
};

it('a drawing that fails leaves no row marked as moving, and its error is not swallowed', async () => {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<div data-war-row data-key="1"><button></button></div>';
  document.body.append(host);
  root.querySelector('button')!.focus();
  const error = new Error('template failed');
  let fail = (): void => undefined;
  Object.assign(host, {
    updateComplete: new Promise((_, reject) => {
      fail = () => reject(error);
    }),
  });
  const listeners = process.listeners('unhandledRejection');
  const seen: unknown[] = [];
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', (reason) => seen.push(reason));
  try {
    const window = createFarWindow(
      host,
      { start: 0, end: 1, before: 0, after: 0 } as WarDataViewEngineWindow,
      1,
      (index) => index * 40,
    );
    window.rows!([[1, {}]]);
    expect(dataViewFeatures.isMovingRow?.(host)).toBe(true);
    fail();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(dataViewFeatures.isMovingRow?.(host)).toBe(false);
    expect(seen).toEqual([error]);
  } finally {
    process.removeAllListeners('unhandledRejection');
    for (const listener of listeners)
      process.on('unhandledRejection', listener);
    host.remove();
  }
});
