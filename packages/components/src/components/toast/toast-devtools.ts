import { getToastDebugState } from './toast-store.js';
import { createToaster } from './toast-store.js';

export interface WarToastDevOverlay {
  element: HTMLElement;
  refresh(): void;
  destroy(): void;
}

/** A small panel listing every toast with its state, time left and pause reasons. */
export function enableDevOverlay(
  doc: Document = document,
  toasterId = 'default',
): WarToastDevOverlay {
  const element = doc.createElement('pre');
  element.setAttribute('data-war-toast-overlay', '');
  element.setAttribute('aria-label', 'WarToast debug overlay');
  const store = createToaster({ id: toasterId });
  const refresh = () => {
    const state = getToastDebugState();
    element.textContent = state
      .map((toaster) =>
        [
          `${toaster.id}: ${toaster.toasts.length} toast(s), ${toaster.queued} queued, ${toaster.timers} timer(s)`,
          ...toaster.toasts.map(
            (t) =>
              `  ${t.id} ${t.state} ${t.type} left=${t.remaining ?? '-'} paused=[${t.pauseReasons.join(',')}]`,
          ),
        ].join('\n'),
      )
      .join('\n');
  };
  const off = store.subscribe(refresh);
  const offEvents = (['paused', 'resumed'] as const).map((name) =>
    store.on(name, refresh),
  );
  refresh();
  doc.body.append(element);
  return {
    element,
    refresh,
    destroy() {
      off();
      for (const stop of offEvents) stop();
      element.remove();
    },
  };
}

export interface WarToastPlaygroundConfig {
  message: string;
  type?: string;
  duration?: number;
  description?: string;
  variant?: string;
  position?: string;
}

const VERSION = 1;

/** URL-safe, versioned encoding of a playground state. */
export function encodePlayground(config: WarToastPlaygroundConfig): string {
  const json = JSON.stringify({ v: VERSION, c: config });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Reads an encoded state; returns `undefined` for unknown versions or bad input. */
export function decodePlayground(
  encoded: string,
): WarToastPlaygroundConfig | undefined {
  try {
    const binary = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
    const json = new TextDecoder().decode(
      Uint8Array.from(binary, (c) => c.charCodeAt(0)),
    );
    const parsed = JSON.parse(json) as {
      v: number;
      c: WarToastPlaygroundConfig;
    };
    return parsed.v === VERSION && typeof parsed.c?.message === 'string'
      ? parsed.c
      : undefined;
  } catch {
    return undefined;
  }
}

function options(config: WarToastPlaygroundConfig): string {
  const entries = Object.entries(config).filter(
    ([key, value]) =>
      key !== 'message' &&
      key !== 'position' &&
      value !== undefined &&
      value !== '',
  );
  return entries.length
    ? `{ ${entries.map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')} }`
    : '';
}

/** TypeScript snippet that shows the toast. */
export function playgroundToCode(config: WarToastPlaygroundConfig): string {
  const opts = options(config);
  return `import { toast } from '@warlockcode/warui';\n\ntoast(${JSON.stringify(config.message)}${opts ? `, ${opts}` : ''});\n`;
}

/** A starting test for the same toast. */
export function playgroundToTest(config: WarToastPlaygroundConfig): string {
  const opts = options(config);
  return `import { expect, it } from 'vitest';
import { createToaster, createVirtualClock } from '@warlockcode/warui';

it('shows the toast', () => {
  const clock = createVirtualClock();
  const store = createToaster({ id: 'test', bufferBeforeMount: false, clock });
  store.show(${JSON.stringify(config.message)}${opts ? `, ${opts}` : ''});
  expect(store.getSnapshot()).toHaveLength(1);
});
`;
}
