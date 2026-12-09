// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './war-alert-dialog.js';
import type { WarAlertDialog } from './war-alert-dialog.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

async function open(props: Partial<WarAlertDialog>): Promise<string> {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const dialog = document.createElement('war-alert-dialog');
  Object.assign(dialog, props);
  document.body.append(dialog);
  dialog.open = true;
  await dialog.updateComplete;
  return warn.mock.calls.flat().join('\n');
}

it('ALERT-A08-F11 explains common mistakes in development', async () => {
  setDevMode(true);
  const log = await open({
    intent: 'danger',
    closeOnBackdrop: true,
    confirmLabel: 'OK',
  });

  expect(log).toContain('accessible name');
  expect(log).toContain('confirm-label');
  expect(log).toContain('backdrop');
});

it('ALERT-A08-F11 stays quiet outside development', async () => {
  expect(await open({ confirmLabel: 'OK' })).toBe('');
});
