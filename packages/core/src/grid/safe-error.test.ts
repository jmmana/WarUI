import { expect, it, vi } from 'vitest';
import {
  capGridErrorText,
  formatGridError,
  formatValidatorMessage,
} from './safe-error.js';
import { createErrorOverlay } from './error-overlay.js';
import { createRowDataLoader } from './async-row-data.js';
import { createGrid } from './create-grid.js';

const makeLoader = () => {
  const api = createGrid<{ id: number }>({
    rows: [],
    columns: [{ id: 'id', field: 'id' }],
  });
  return createRowDataLoader(api, { rowDataLoader: () => Promise.resolve([]) });
};

it('truncates with an ellipsis and discloses the full length only in debug mode', () => {
  const long = 'x'.repeat(500);
  const prod = formatGridError(new Error(long), 'fallback', {
    maxMessageLength: 20,
  });
  expect(prod.message).toBe(`${'x'.repeat(19)}…`);
  expect(prod).toMatchObject({ truncated: true, fullLength: 500 });
  expect(prod.detail).toBeUndefined();
  const dev = formatGridError(new Error(long), 'fallback', {
    maxMessageLength: 20,
    debugMode: true,
  });
  expect(dev.detail).toContain('message length 500');
});

it('never includes stack traces in production', () => {
  const error = new Error('boom');
  expect(JSON.stringify(formatGridError(error, 'f'))).not.toContain('at ');
  expect(formatGridError(error, 'f', { debugMode: true }).detail).toContain(
    'Error',
  );
});

it('handles HTML bodies, non-string values, circular causes and throwing getters', () => {
  const html = '<html><script>alert(1)</script><b>Bad gateway</b></html>';
  expect(formatGridError(html, 'f').message).toBe(html); // text, rendered with textContent only
  expect(formatGridError(404, 'f').message).toBe('404');
  expect(formatGridError(null, 'fallback').message).toBe('fallback');
  expect(formatGridError({}, 'fallback').message).toBe('fallback');
  const a: { cause?: unknown } = {};
  a.cause = a;
  expect(formatGridError(a, 'fallback').message).toBe('fallback');
  const evil = {
    get message(): string {
      throw new Error('no');
    },
  };
  expect(formatGridError(evil, 'fallback').message).toBe('fallback');
  expect(capGridErrorText('a\u0000b‮c\n\nd').text).toBe('a b c d');
});

it('cleans validator messages', () => {
  expect(formatValidatorMessage('<img src=x onerror=alert(1)>')).toBe(
    '<img src=x onerror=alert(1)>',
  );
  expect(formatValidatorMessage('y'.repeat(400))).toHaveLength(300);
  expect(formatValidatorMessage(undefined)).toBe('');
});

it('overlay renders escaped text, role=alert, truncation and a collapsed debug region', () => {
  const loader = makeLoader();
  const onDataError = vi.fn();
  const overlay = createErrorOverlay({
    loader,
    onDataError,
    errorOptions: { maxMessageLength: 30, debugMode: true },
    getErrorMessage: (e) => String((e as Error).message),
  });
  const host = document.createElement('div');
  overlay.mount(host);
  overlay.showErrorOverlay(
    new Error('<img src=x onerror=alert(1)> ' + 'z'.repeat(100)),
  );
  expect(host.querySelector('img')).toBeNull();
  const alert = host.querySelector('[role="alert"]')!;
  expect(alert.textContent).toContain('<img');
  expect(alert.textContent.endsWith('…')).toBe(true);
  expect(onDataError).toHaveBeenCalledOnce();
  const toggle = [...host.querySelectorAll('button')].find(
    (b) => b.textContent === 'Details',
  )!;
  const region = host.querySelector('pre')!;
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(region.hidden).toBe(true);
  toggle.click();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect(region.hidden).toBe(false);
  expect(region.textContent).toContain('message length');
  expect(host.querySelector('pre img')).toBeNull();
});

it('production overlay has no details region content', () => {
  const loader = makeLoader();
  const overlay = createErrorOverlay({ loader });
  const host = document.createElement('div');
  overlay.mount(host);
  overlay.showErrorOverlay(new Error('x'));
  const toggle = [...host.querySelectorAll('button')].find(
    (b) => b.textContent === 'Details',
  )!;
  expect(toggle.hidden).toBe(true);
  expect(overlay.getState().detail).toBeUndefined();
});
