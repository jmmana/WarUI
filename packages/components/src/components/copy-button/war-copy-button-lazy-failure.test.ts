import { afterEach, expect, test, vi } from 'vitest';
import { WarCopyButton } from './war-copy-button.js';

vi.mock('./features/confirm.js', () => {
  throw new Error('offline');
});
vi.mock('./features/before-copy.js', () => {
  throw new Error('offline');
});
vi.mock('./features/clear.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function add(setup: (el: WarCopyButton) => void) {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
  const el = new WarCopyButton();
  el.clipboard = { writeText };
  el.value = 'token';
  setup(el);
  document.body.append(el);
  return { el, writeText };
}

test('without the confirmation code nothing is copied', async () => {
  const { el, writeText } = add((el) => (el.confirm = true));
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'canceled' });
  expect(writeText).not.toHaveBeenCalled();
});

test('without the hook code nothing is copied', async () => {
  const { el, writeText } = add((el) => (el.beforeCopy = ({ value }) => value));
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'before-copy' });
  expect(writeText).not.toHaveBeenCalled();
});

test('without the clearing code the copy succeeds and reports the clipboard was not cleared', async () => {
  const { el } = add((el) => (el.clearAfter = 30));
  const cleared = vi.fn();
  el.addEventListener('war-copy-clear', (event) => {
    cleared((event as CustomEvent<unknown>).detail);
  });
  expect(await el.copy()).toMatchObject({ ok: true });
  await vi.waitFor(() =>
    expect(cleared).toHaveBeenCalledWith({ cleared: false, reason: 'denied' }),
  );
});
