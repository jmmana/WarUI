import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createRowDataLoader } from './async-row-data.js';
import { createErrorOverlay } from './error-overlay.js';

type Row = { id: number };
const tick = () => new Promise((resolve) => setTimeout(resolve));
function setup(extra: Partial<Parameters<typeof createErrorOverlay>[0]> = {}) {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [],
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (row) => row.id,
  });
  const calls: {
    signal: AbortSignal;
    resolve: (rows: Row[]) => void;
    reject: (e: unknown) => void;
  }[] = [];
  const loader = createRowDataLoader<Row>(api, {
    rowDataLoader: (signal) =>
      new Promise<Row[]>((resolve, reject) =>
        calls.push({ signal, resolve, reject }),
      ),
  });
  const overlay = createErrorOverlay({ loader, ...extra });
  return { api, calls, loader, overlay };
}

it('shows the overlay after a rejected load', async () => {
  const { calls, overlay } = setup();
  expect(overlay.getState().visible).toBe(false);
  calls[0]!.reject(new Error('boom'));
  await tick();
  expect(overlay.getState().visible).toBe(true);
  expect(overlay.getState().message).toBe('Failed to load rows');
});

it('retry calls the loader again with a fresh signal and a success hides the error', async () => {
  const { api, calls, overlay } = setup();
  calls[0]!.reject(new Error('x'));
  await tick();
  expect(overlay.retryLoad()).toBe(true);
  expect(calls).toHaveLength(2);
  expect(calls[1]!.signal).not.toBe(calls[0]!.signal);
  expect(calls[1]!.signal.aborted).toBe(false);
  calls[1]!.resolve([{ id: 1 }]);
  await tick();
  expect(overlay.getState().visible).toBe(false);
  expect(api.getVisibleRows()).toEqual([{ id: 1 }]);
});

it('maps errors with getErrorMessage and never shows the stack', async () => {
  const { calls, overlay } = setup({
    getErrorMessage: (e) => `Network down: ${(e as Error).message}`,
  });
  const error = new Error('offline');
  calls[0]!.reject(error);
  await tick();
  expect(overlay.getState().message).toBe('Network down: offline');
  expect(overlay.getState().message).not.toContain('at ');
});

it('falls back to the default text for a bad mapper result', async () => {
  const { calls, overlay } = setup({
    overlayErrorText: 'Custom default',
    getErrorMessage: () => {
      throw new Error('mapper bug');
    },
  });
  calls[0]!.reject('plain string');
  await tick();
  expect(overlay.getState().message).toBe('Custom default');
});

it('handles errors that are not Error instances, including undefined', async () => {
  const a = setup();
  a.calls[0]!.reject(undefined);
  await tick();
  expect(a.overlay.getState().visible).toBe(true);
  const b = setup();
  b.calls[0]!.reject('text');
  await tick();
  expect(b.overlay.getState().visible).toBe(true);
});

it('deduplicates repeated retries to one request in flight', async () => {
  const { calls, overlay } = setup();
  calls[0]!.reject(new Error('x'));
  await tick();
  expect(overlay.retryLoad()).toBe(true);
  expect(overlay.retryLoad()).toBe(false);
  expect(overlay.retryLoad()).toBe(false);
  expect(calls).toHaveLength(2);
});

it('error takes precedence over loading, noRows and noMatch in replace mode only', async () => {
  const { calls, overlay } = setup();
  calls[0]!.reject(new Error('x'));
  await tick();
  for (const base of ['loading', 'noRows', 'noMatch', 'none'] as const)
    expect(overlay.resolveOverlay(base)).toBe('error');
  overlay.setMode('banner');
  expect(overlay.resolveOverlay('noRows')).toBe('noRows');
  expect(overlay.getState().rowsVisible).toBe(true);
});

it('replace mode hides rows, banner keeps the previous rows and can be dismissed', async () => {
  const { api, calls, loader, overlay } = setup();
  calls[0]!.resolve([{ id: 1 }]);
  await tick();
  loader.reload();
  calls[1]!.reject(new Error('x'));
  await tick();
  expect(overlay.getState().rowsVisible).toBe(false);
  expect(api.getVisibleRows()).toEqual([{ id: 1 }]);
  overlay.setMode('banner');
  expect(overlay.getState().rowsVisible).toBe(true);
  overlay.dismiss();
  expect(overlay.getState().visible).toBe(false);
});

it('showErrorOverlay shows a manual error', () => {
  const { overlay } = setup({ getErrorMessage: () => 'Manual' });
  const shown = vi.fn();
  overlay.subscribe(shown);
  overlay.showErrorOverlay(new Error('x'));
  expect(overlay.getState().message).toBe('Manual');
  expect(shown).toHaveBeenCalled();
});

it('renders HTML in the message as text, uses role=alert and focuses Retry once', async () => {
  const { calls, overlay } = setup({
    getErrorMessage: () => '<img src=x onerror=alert(1)>',
  });
  const host = document.createElement('div');
  document.body.append(host);
  const unmount = overlay.mount(host);
  calls[0]!.reject(new Error('x'));
  await tick();
  const alert = host.querySelector('[role="alert"]')!;
  expect(alert.textContent).toBe('<img src=x onerror=alert(1)>');
  expect(host.querySelector('img')).toBeNull();
  const retry = host.querySelector('button')!;
  expect(retry.tagName).toBe('BUTTON');
  expect(document.activeElement).toBe(retry);
  (document.activeElement as HTMLElement).blur();
  overlay.showErrorOverlay('again');
  expect(document.activeElement).not.toBe(retry);
  unmount();
  host.remove();
});

it('does not steal focus while the user is editing', async () => {
  const { calls, overlay } = setup();
  const host = document.createElement('div');
  document.body.append(host);
  const input = document.createElement('input');
  document.body.append(input);
  input.focus();
  overlay.mount(host, { isEditing: () => true });
  calls[0]!.reject(new Error('x'));
  await tick();
  expect(document.activeElement).toBe(input);
  host.remove();
  input.remove();
});

it('clicking Retry reloads once', async () => {
  const { calls, overlay } = setup();
  const host = document.createElement('div');
  document.body.append(host);
  overlay.mount(host);
  calls[0]!.reject(new Error('x'));
  await tick();
  const retry = host.querySelector('button')!;
  retry.click();
  retry.click();
  expect(calls).toHaveLength(2);
  host.remove();
});
