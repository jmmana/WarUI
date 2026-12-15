import { afterEach, beforeEach, expect, test, vi, type Mock } from 'vitest';
import {
  WarCopyButton,
  type WarCopyClearDetail,
  type WarCopyDetail,
  type WarCopyErrorDetail,
  type WarCopyInteractionDetail,
  type WarCopySuccessDetail,
} from './war-copy-button.js';
import { isTypingTarget, maskValue, parseShortcut } from './copy-security.js';
// Spanish is an explicit import: the copy-button texts in `es`.
import './locales/es.js';

let clipboard: {
  writeText: Mock<(text: string) => Promise<void>>;
  write: Mock<(items: ClipboardItem[]) => Promise<void>>;
  readText: Mock<() => Promise<string>>;
};

let storedClipboardText = '';

beforeEach(() => {
  storedClipboardText = '';
  clipboard = {
    writeText: vi.fn((text: string) => {
      storedClipboardText = text;
      return Promise.resolve();
    }),
    write: vi.fn(() => Promise.resolve()),
    readText: vi.fn(() => Promise.resolve(storedClipboardText)),
  };
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    writable: true,
    value: vi.fn(() => false),
  });
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.getSelection()?.removeAllRanges();
});

async function add(setup: (el: WarCopyButton) => void = () => {}) {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  el.value = 'api_token_12345';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function part<T extends Element = HTMLElement>(
  el: WarCopyButton,
  name: string,
): T | null {
  return el.shadowRoot?.querySelector<T>(`[part=${name}]`) ?? null;
}

// ---- COPY-A04-F01: Secure context and permission handling --------------

test('COPY-A04-F01: reports support in secure contexts and queries clipboard-write permission', async () => {
  const el = await add();
  expect(el.supported).toBe(true);
  const info = await el.checkSupport();
  expect(info).toMatchObject({
    supported: true,
    secureContext: true,
    clipboardApi: true,
    permission: 'granted',
  });
});

test('COPY-A04-F01: detects insecure HTTP context and falls back or reports clearly when fallback is disabled', async () => {
  const originalSecure = Object.getOwnPropertyDescriptor(
    window,
    'isSecureContext',
  );
  Object.defineProperty(window, 'isSecureContext', {
    configurable: true,
    value: false,
  });
  try {
    const execMock = vi.fn(() => true);
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      writable: true,
      value: execMock,
    });

    const withFallback = await add((e) => {
      e.clipboard = undefined;
      e.value = 'http-text';
    });
    expect(withFallback.supported).toBe(true);
    const status = await withFallback.checkSupport();
    expect(status.secureContext).toBe(false);
    expect(status.clipboardApi).toBe(false);
    expect(status.fallback).toBe(true);
    expect(status.reason).toBe('insecure-context');

    const resFallback = await withFallback.copy();
    expect(resFallback).toMatchObject({
      ok: true,
      method: 'legacy',
      fallback: true,
    });
    expect(execMock).toHaveBeenCalledWith('copy');

    const noFallback = await add((e) => {
      e.clipboard = undefined;
      e.fallback = 'none';
      e.value = 'http-text';
    });
    expect(noFallback.supported).toBe(false);
    const resFail = await noFallback.copy();
    expect(resFail).toMatchObject({ ok: false, reason: 'unsupported' });
    await noFallback.updateComplete;
    expect(part(noFallback, 'tooltip')?.textContent).toContain('HTTPS');
  } finally {
    if (originalSecure) {
      Object.defineProperty(window, 'isSecureContext', originalSecure);
    } else {
      Object.defineProperty(window, 'isSecureContext', {
        configurable: true,
        value: true,
      });
    }
  }
});

test('COPY-A04-F01: detects denied clipboard-write permission and iframe SecurityError', async () => {
  let changeHandler: (() => void) | null = null;
  const fakeStatus = {
    state: 'denied',
    set onchange(fn: (() => void) | null) {
      changeHandler = fn;
    },
    get onchange() {
      return changeHandler;
    },
  };
  const originalPerms = Object.getOwnPropertyDescriptor(
    navigator,
    'permissions',
  );
  Object.defineProperty(navigator, 'permissions', {
    configurable: true,
    value: { query: vi.fn(() => Promise.resolve(fakeStatus)) },
  });
  try {
    const el = await add((e) => {
      e.clipboard = undefined;
      e.fallback = 'none';
    });
    const status = await el.checkSupport();
    expect(status.permission).toBe('denied');
    expect(status.supported).toBe(false);
    expect(status.reason).toBe('permission-denied');

    // Permission updates dynamically on onchange
    fakeStatus.state = 'granted';
    fakeStatus.onchange?.();
    const updated = await el.checkSupport();
    expect(updated.permission).toBe('granted');
  } finally {
    if (originalPerms) {
      Object.defineProperty(navigator, 'permissions', originalPerms);
    }
  }

  // Iframe Permissions-Policy SecurityError maps to 'denied'
  const iframeBtn = await add((e) => {
    e.fallback = 'none';
    e.clipboard = {
      writeText: vi.fn(() =>
        Promise.reject(
          Object.assign(new Error('blocked in iframe'), {
            name: 'SecurityError',
          }),
        ),
      ),
    };
  });
  const res = await iframeBtn.copy();
  expect(res).toMatchObject({ ok: false, reason: 'denied' });
});

// ---- COPY-A04-F02: Fallback via selection ------------------------------

test('COPY-A04-F02: fallback="selection" uses execCommand, reports result, and restores focus and selection', async () => {
  const execMock = vi.fn(() => true);
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    writable: true,
    value: execMock,
  });

  const input = document.createElement('input');
  input.value = 'keep me focused';
  document.body.append(input);
  input.focus();

  const note = document.createElement('p');
  note.textContent = 'existing selection text';
  document.body.append(note);
  const range = document.createRange();
  range.selectNodeContents(note.firstChild!);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);

  const el = await add((e) => {
    e.fallback = 'selection';
    e.value = 'fallback-payload';
  });

  const result = await el.copy();
  expect(result).toMatchObject({
    ok: true,
    text: 'fallback-payload',
    method: 'legacy',
    fallback: true,
  });
  expect(clipboard.writeText).not.toHaveBeenCalled();
  expect(execMock).toHaveBeenCalledWith('copy');
  expect(document.activeElement).toBe(input);
  expect(window.getSelection()?.toString()).toBe('existing selection text');
});

test('COPY-A04-F02: handles unsupported, hidden host, and invalid fallback values safely', async () => {
  const execMock = vi.fn(() => false);
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    writable: true,
    value: execMock,
  });

  const el = await add((e) => {
    e.setAttribute('fallback', 'invalid-mode');
  });
  expect(el.fallback).toBe('auto');

  el.fallback = 'selection';
  el.style.display = 'none';
  await el.updateComplete;
  const failRes = await el.copy();
  expect(failRes).toMatchObject({ ok: false, reason: 'unsupported' });

  execMock.mockReturnValue(true);
  const okHidden = await el.copy();
  expect(okHidden).toMatchObject({
    ok: true,
    method: 'legacy',
    fallback: true,
  });
});

// ---- COPY-A04-F03: Masking sensitive values ----------------------------

test('COPY-A04-F03: masks previews and event payloads while copying real secret', async () => {
  const events: WarCopyDetail[] = [];
  const successes: WarCopySuccessDetail[] = [];

  const el = await add((e) => {
    e.setAttribute('mask', '');
    e.previewLength = 30;
    e.value = 'sk_live_top_secret_987654';
    e.addEventListener('war-copy', (ev) =>
      events.push((ev as CustomEvent<WarCopyDetail>).detail),
    );
    e.addEventListener('war-copy-success', (ev) =>
      successes.push((ev as CustomEvent<WarCopySuccessDetail>).detail),
    );
  });

  const res = await el.copy();
  await el.updateComplete;

  expect(clipboard.writeText).toHaveBeenCalledWith('sk_live_top_secret_987654');
  expect(res).toMatchObject({
    ok: true,
    text: '••••••••',
    value: '••••••••',
    masked: true,
  });
  expect(events[0]?.text).toBe('••••••••');
  expect(events[0]?.masked).toBe(true);
  expect(successes[0]?.text).toBe('••••••••');
  expect(part(el, 'preview')?.textContent).toBe('••••••••');

  // Reveal by toggling mask off
  el.mask = false;
  await el.updateComplete;
  const revealed = await el.copy();
  await el.updateComplete;
  expect(revealed).toMatchObject({
    ok: true,
    text: 'sk_live_top_secret_987654',
    masked: false,
  });
  expect(part(el, 'preview')?.textContent).toBe('sk_live_top_secret_987654');
});

test('COPY-A04-F03: custom mask string/function, empty, and very long secrets are handled safely', async () => {
  expect(maskValue('', true)).toBe('');
  expect(maskValue('   ', true)).toBe('');
  expect(maskValue('secret', '*')).toBe('********');
  expect(maskValue('secret', '[REDACTED]')).toBe('[REDACTED]');
  expect(maskValue('x'.repeat(5000), true)).toBe('••••••••');
  expect(maskValue('sk_1234567890', (v) => `••••${v.slice(-4)}`)).toBe(
    '••••7890',
  );
  expect(
    maskValue('secret', () => {
      throw new Error('boom');
    }),
  ).toBe('••••••••');

  const el = await add((e) => {
    e.mask = (v) => `key_•••${v.slice(-4)}`;
    e.previewLength = 30;
    e.value = 'sk_live_9999';
  });
  const res = await el.copy();
  await el.updateComplete;
  expect(clipboard.writeText).toHaveBeenCalledWith('sk_live_9999');
  expect(res).toMatchObject({ ok: true, text: 'key_•••9999', masked: true });
  expect(part(el, 'preview')?.textContent).toBe('key_•••9999');
});

// ---- COPY-A04-F04: Auto-clear clipboard timer --------------------------

test('COPY-A04-F04: shows countdown and clears clipboard after clearAfter even if successDuration ends earlier', async () => {
  vi.useFakeTimers();
  const clearEvents: WarCopyClearDetail[] = [];
  const el = await add((e) => {
    e.value = 'ephemeral-otp-42';
    e.successDuration = 2000;
    e.clearAfter = 5000;
    e.addEventListener('war-copy-clear', (ev) =>
      clearEvents.push((ev as CustomEvent<WarCopyClearDetail>).detail),
    );
  });

  await el.copy();
  await el.updateComplete;
  expect(clipboard.writeText).toHaveBeenCalledWith('ephemeral-otp-42');
  expect(part(el, 'countdown')?.textContent).toContain('5s');

  // After 2s, visual success resets, but auto-clear countdown keeps running
  await vi.advanceTimersByTimeAsync(2000);
  await el.updateComplete;
  expect(el.state).toBe('idle');
  expect(part(el, 'countdown')?.textContent).toContain('3s');

  // After remaining 3s, clipboard is cleared
  await vi.advanceTimersByTimeAsync(3000);
  await el.updateComplete;
  expect(clipboard.writeText).toHaveBeenLastCalledWith('');
  expect(clearEvents).toEqual([{ cleared: true }]);
  expect(part(el, 'countdown')).toBeNull();
});

test('COPY-A04-F04: skips auto-clear if clipboard changed, handles denied clear, and defers when tab hidden', async () => {
  vi.useFakeTimers();

  // Edge case: clipboard changed by user
  const changedEvents: WarCopyClearDetail[] = [];
  const elChanged = await add((e) => {
    e.value = 'secret-a';
    e.clearAfter = 3000;
    e.addEventListener('war-copy-clear', (ev) =>
      changedEvents.push((ev as CustomEvent<WarCopyClearDetail>).detail),
    );
  });
  await elChanged.copy();
  storedClipboardText = 'user-copied-something-else';
  await vi.advanceTimersByTimeAsync(3000);
  expect(changedEvents).toEqual([{ cleared: false, reason: 'changed' }]);
  expect(clipboard.writeText).toHaveBeenCalledTimes(1); // did NOT overwrite

  // Edge case: clear denied
  const deniedEvents: WarCopyClearDetail[] = [];
  const elDenied = await add((e) => {
    e.value = 'secret-b';
    e.clearAfter = 2000;
    let calls = 0;
    e.clipboard = {
      writeText: vi.fn((text: string) => {
        calls += 1;
        if (calls > 1) return Promise.reject(new Error('denied'));
        storedClipboardText = text;
        return Promise.resolve();
      }),
      readText: vi.fn(() => Promise.resolve('secret-b')),
    };
    e.addEventListener('war-copy-clear', (ev) =>
      deniedEvents.push((ev as CustomEvent<WarCopyClearDetail>).detail),
    );
  });
  await elDenied.copy();
  await vi.advanceTimersByTimeAsync(2000);
  expect(deniedEvents[0]).toMatchObject({ cleared: false, reason: 'denied' });

  // Edge case: tab hidden when timer expires, clears once visible again
  const hiddenEvents: WarCopyClearDetail[] = [];
  const elHidden = await add((e) => {
    e.value = 'secret-c';
    e.clearAfter = 2000;
    e.addEventListener('war-copy-clear', (ev) =>
      hiddenEvents.push((ev as CustomEvent<WarCopyClearDetail>).detail),
    );
  });
  await elHidden.copy();
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'hidden',
  });
  await vi.advanceTimersByTimeAsync(2000);
  expect(hiddenEvents).toEqual([{ cleared: false, reason: 'hidden' }]);

  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'visible',
  });
  document.dispatchEvent(new Event('visibilitychange'));
  await Promise.resolve();
  await Promise.resolve();
  expect(hiddenEvents).toEqual([
    { cleared: false, reason: 'hidden' },
    { cleared: true },
  ]);
});

// ---- COPY-A04-F05: Confirm before copying ------------------------------

test('COPY-A04-F05: built-in confirm dialog prompts, focuses cancel, accepts on confirm, and dismisses on Escape/outside', async () => {
  const el = await add((e) => {
    e.confirm = 'Copy production secret?';
    e.value = 'prod_secret_key';
  });

  const run = el.copy();
  await el.updateComplete;

  const dialog = part(el, 'confirm');
  expect(dialog?.getAttribute('role')).toBe('alertdialog');
  expect(part(el, 'confirm-message')?.textContent?.trim()).toBe(
    'Copy production secret?',
  );
  expect(clipboard.writeText).not.toHaveBeenCalled();

  // Escape dismisses and cancels
  dialog?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  const canceled = await run;
  expect(canceled).toMatchObject({ ok: false, reason: 'canceled' });
  expect(clipboard.writeText).not.toHaveBeenCalled();

  // Accept writes synchronously on click
  const run2 = el.copy();
  await el.updateComplete;
  part<HTMLButtonElement>(el, 'confirm-accept')?.click();
  const accepted = await run2;
  expect(accepted).toMatchObject({ ok: true, text: 'prod_secret_key' });
  expect(clipboard.writeText).toHaveBeenCalledWith('prod_secret_key');

  // Outside pointerdown dismisses
  const run3 = el.copy();
  await el.updateComplete;
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  expect(await run3).toMatchObject({ ok: false, reason: 'canceled' });
});

test('COPY-A04-F05: async confirm function supports accept, reject, and error safely', async () => {
  let resolveConfirm: (v: boolean) => void = () => {};
  const confirmFn = vi.fn(
    () => new Promise<boolean>((r) => (resolveConfirm = r)),
  );
  const el = await add((e) => {
    e.confirm = confirmFn;
    e.value = 'async-confirmed';
  });

  const p1 = el.copy();
  const p2 = el.copy(); // concurrent call shares promise
  expect(p1).toBe(p2);
  expect(confirmFn).toHaveBeenCalledTimes(1);
  resolveConfirm(true);
  expect(await p1).toMatchObject({ ok: true, text: 'async-confirmed' });

  el.confirm = () => Promise.reject(new Error('dialog failed'));
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'canceled' });
});

// ---- COPY-A04-F06: Keyboard shortcut -----------------------------------

test('COPY-A04-F06: keyboard shortcut triggers copy, ignores typing fields, IME, conflicts, and handles layouts', async () => {
  expect(parseShortcut('')).toBeNull();
  expect(parseShortcut('Ctrl+')).toBeNull();
  expect(parseShortcut('Ctrl+Shift+C')).toMatchObject({
    ctrl: true,
    shift: true,
    key: 'c',
    code: 'KeyC',
  });

  const el = await add((e) => {
    e.shortcut = 'Ctrl+Shift+C';
    e.value = 'shortcut-value';
  });
  expect(part(el, 'base')?.getAttribute('aria-keyshortcuts')).toBe(
    'Control+Shift+C',
  );

  // Ignored when typing inside an input
  const input = document.createElement('input');
  document.body.append(input);
  const typingEvt = new KeyboardEvent('keydown', {
    key: 'C',
    code: 'KeyC',
    ctrlKey: true,
    shiftKey: true,
    bubbles: true,
    composed: true,
  });
  input.dispatchEvent(typingEvt);
  expect(isTypingTarget(typingEvt)).toBe(true);
  await Promise.resolve();
  expect(clipboard.writeText).not.toHaveBeenCalled();

  // Ignored during IME composition
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Process',
      code: 'KeyC',
      ctrlKey: true,
      shiftKey: true,
      isComposing: true,
      bubbles: true,
    }),
  );
  await Promise.resolve();
  expect(clipboard.writeText).not.toHaveBeenCalled();

  // Layout fallback: physical code KeyC with non-Latin key still triggers
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'С',
      code: 'KeyC',
      ctrlKey: true,
      shiftKey: true,
      bubbles: true,
    }),
  );
  await Promise.resolve();
  expect(clipboard.writeText).toHaveBeenCalledWith('shortcut-value');

  // Native copy conflict: Ctrl+C with active text selection does NOT hijack copy
  const conflictBtn = await add((e) => {
    e.shortcut = 'Ctrl+C';
    e.value = 'should-not-hijack';
  });
  clipboard.writeText.mockClear();
  const p = document.createElement('p');
  p.textContent = 'selected words';
  document.body.append(p);
  const range = document.createRange();
  range.selectNodeContents(p.firstChild!);
  window.getSelection()?.removeAllRanges();
  window.getSelection()?.addRange(range);

  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'c',
      code: 'KeyC',
      ctrlKey: true,
      bubbles: true,
    }),
  );
  await Promise.resolve();
  expect(clipboard.writeText).not.toHaveBeenCalled();
  conflictBtn.remove();
});

// ---- COPY-A04-F07: Copy event with details -----------------------------

test('COPY-A04-F07: emits documented event order with value, format, and result; handles cancel and rapid calls', async () => {
  const order: string[] = [];
  let successDetail: WarCopySuccessDetail | undefined;

  const el = await add((e) => {
    e.value = 'event-payload';
    e.format = 'text';
    e.addEventListener('war-copy-before', () => order.push('before'));
    e.addEventListener('war-copy', () => order.push('copy'));
    e.addEventListener('war-copy-success', (ev) => {
      order.push('success');
      successDetail = (ev as CustomEvent<WarCopySuccessDetail>).detail;
    });
    e.addEventListener('war-copy-state-change', (ev) =>
      order.push(
        `state:${(ev as CustomEvent<{ state: string }>).detail.state}`,
      ),
    );
    e.addEventListener('war-copy-interaction', (ev) =>
      order.push(
        `interaction:${(ev as CustomEvent<WarCopyInteractionDetail>).detail.action}`,
      ),
    );
  });

  const res = await el.copy();
  expect(res.ok).toBe(true);
  expect(order).toEqual([
    'before',
    'copy',
    'success',
    'state:success',
    'interaction:copy',
  ]);
  expect(successDetail).toMatchObject({
    value: 'event-payload',
    text: 'event-payload',
    format: 'text',
    method: 'clipboard',
    fallback: false,
    result: 'success',
  });
  expect(typeof successDetail?.timestamp).toBe('number');

  // Throwing interaction callback never breaks copy completion
  el.interaction = () => {
    throw new Error('broken host analytics');
  };
  const resAfterThrow = await el.copy();
  expect(resAfterThrow.ok).toBe(true);

  // Cancelable war-copy stops write
  const errors: WarCopyErrorDetail[] = [];
  el.addEventListener('war-copy', (ev) => ev.preventDefault(), { once: true });
  el.addEventListener('war-copy-error', (ev) =>
    errors.push((ev as CustomEvent<WarCopyErrorDetail>).detail),
  );
  const canceled = await el.copy();
  expect(canceled).toMatchObject({
    ok: false,
    reason: 'canceled',
    result: 'canceled',
  });
  expect(errors[0]).toMatchObject({ reason: 'canceled', result: 'canceled' });
});

// ---- COPY-A04-F08: Cancelable before-copy hook -------------------------

test('COPY-A04-F08: beforeCopy modifies or cancels synchronously and asynchronously with timeout and double-click guard', async () => {
  vi.useFakeTimers();

  // Modify value synchronously
  const el = await add((e) => {
    e.value = 'raw';
    e.beforeCopy = ({ value }) => `${value}-signed`;
  });
  expect(await el.copy()).toMatchObject({ ok: true, text: 'raw-signed' });
  expect(clipboard.writeText).toHaveBeenLastCalledWith('raw-signed');

  // Cancel via return false
  el.beforeCopy = () => false;
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'canceled' });

  // Async rejection
  el.beforeCopy = () => Promise.reject(new Error('policy denied'));
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'before-copy' });

  // Timeout aborts signal
  let aborted = false;
  el.timeout = 500;
  el.beforeCopy = ({ signal }) =>
    new Promise<string>(() => {
      signal.addEventListener('abort', () => {
        aborted = true;
      });
    });
  const timed = el.copy();
  // Double click while pending does not invoke hook again
  expect(el.copy()).toBe(timed);
  await vi.advanceTimersByTimeAsync(500);
  expect(await timed).toMatchObject({ ok: false, reason: 'timeout' });
  expect(aborted).toBe(true);

  // war-copy-before event override
  el.timeout = 0;
  el.beforeCopy = undefined;
  el.addEventListener(
    'war-copy-before',
    (ev) => {
      (ev as CustomEvent<{ value: string }>).detail.value =
        'overridden-by-event';
    },
    { once: true },
  );
  expect(await el.copy()).toMatchObject({
    ok: true,
    text: 'overridden-by-event',
  });
});

// ---- COPY-A04-F09: Data-driven lists of copy fields --------------------

test('COPY-A04-F09: renders data-driven items list, handles empty, duplicates, masking, and many rows efficiently', async () => {
  // Empty list
  const el = await add((e) => {
    e.items = [];
  });
  expect(part(el, 'list-empty')).not.toBeNull();
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'empty' });

  // Duplicate IDs + masked item
  el.items = [
    { id: 'key', label: 'Public key', value: 'pk_live_111' },
    { id: 'key', label: 'Secret key', value: 'sk_live_222', mask: true },
  ];
  await el.updateComplete;
  const rows = el.shadowRoot!.querySelectorAll('[part=item]');
  expect(rows).toHaveLength(2);
  expect(rows[0]!.querySelector('[part=item-value]')?.textContent).toBe(
    'pk_live_111',
  );
  expect(rows[1]!.querySelector('[part=item-value]')?.textContent).toBe(
    '••••••••',
  );

  // Clicking second row copies real value while event payload is masked
  const successes: WarCopySuccessDetail[] = [];
  const copiedPromise = new Promise<void>((resolve) => {
    el.addEventListener(
      'war-copy-success',
      (ev) => {
        successes.push((ev as CustomEvent<WarCopySuccessDetail>).detail);
        resolve();
      },
      { once: true },
    );
  });
  rows[1]!.querySelector<HTMLButtonElement>('[part=item-button]')!.click();
  await copiedPromise;
  await el.updateComplete;

  expect(clipboard.writeText).toHaveBeenCalledWith('sk_live_222');
  expect(successes[0]).toMatchObject({
    text: '••••••••',
    masked: true,
    itemId: 'key',
    itemIndex: 1,
  });
  expect(rows[1]!.getAttribute('data-state')).toBe('success');
  expect(rows[0]!.getAttribute('data-state')).toBe('idle');

  // Many items: keyed repeat keeps existing DOM nodes on targeted update
  const many = Array.from({ length: 120 }, (_, i) => ({
    id: `token-${i}`,
    label: `Token ${i}`,
    value: `val_${i}`,
  }));
  el.items = many;
  await el.updateComplete;
  const allRows = el.shadowRoot!.querySelectorAll('[part=item]');
  expect(allRows).toHaveLength(120);
  const firstNode = allRows[0];

  el.items = [
    ...many.slice(0, 119),
    { id: 'token-119', label: 'Token 119 updated', value: 'val_new' },
  ];
  await el.updateComplete;
  expect(el.shadowRoot!.querySelectorAll('[part=item]')[0]).toBe(firstNode);
});

// ---- COPY-A04-F10: Persistence of settings -----------------------------

test('COPY-A04-F10: persists format under persistKey and handles private mode, bad schema, and reset', async () => {
  const first = await add((e) => {
    e.persistKey = 'sql-copy';
  });
  first.format = 'csv';
  first.trim = true;
  await first.updateComplete;

  // New instance restores persisted format & trim
  const second = await add((e) => {
    e.persistKey = 'sql-copy';
  });
  expect(second.format).toBe('csv');
  expect(second.trim).toBe(true);

  // Reset clears storage and restores defaults
  second.reset({ clearPersisted: true });
  expect(second.format).toBe('text');
  expect(second.trim).toBe(false);
  expect(localStorage.getItem('warui:copy-button:sql-copy')).toBeNull();

  // Bad schema / invalid format ignored safely
  localStorage.setItem(
    'warui:copy-button:corrupt',
    JSON.stringify({ v: 99, format: 'csv' }),
  );
  const badVersion = await add((e) => {
    e.persistKey = 'corrupt';
  });
  expect(badVersion.format).toBe('text');

  localStorage.setItem(
    'warui:copy-button:bad-format',
    JSON.stringify({ v: 1, format: 'not-a-format' }),
  );
  const badFmt = await add((e) => {
    e.persistKey = 'bad-format';
  });
  expect(badFmt.format).toBe('text');

  // Private mode throwing Storage never crashes
  const throwingStorage = {
    length: 0,
    clear: vi.fn(),
    key: vi.fn(() => null),
    getItem: vi.fn(() => {
      throw new Error('SecurityError');
    }),
    setItem: vi.fn(() => {
      throw new Error('QuotaExceededError');
    }),
    removeItem: vi.fn(() => {
      throw new Error('SecurityError');
    }),
  } as Storage;
  const privateEl = await add((e) => {
    e.storage = throwingStorage;
    e.persistKey = 'private-key';
  });
  privateEl.format = 'tsv';
  await privateEl.updateComplete;
  expect(privateEl.format).toBe('tsv');
});

// ---- COPY-A04-F11: Imperative API --------------------------------------

test('COPY-A04-F11: copy(), reset(), and focus() are safe before mount, during rapid calls, and after removal', async () => {
  // Before mount: safe and never throws
  const unmounted = new WarCopyButton();
  unmounted.clipboard = clipboard;
  unmounted.value = 'before-mount';
  expect(() => unmounted.focus()).not.toThrow();
  expect(() => unmounted.reset()).not.toThrow();
  const res = await unmounted.copy();
  expect(res).toMatchObject({ ok: true, text: 'before-mount' });

  // Focus delegates to inner button once mounted
  document.body.append(unmounted);
  await unmounted.updateComplete;
  unmounted.focus();
  expect(unmounted.shadowRoot?.activeElement).toBe(part(unmounted, 'base'));

  // Removed node while async work is pending aborts cleanly and never writes
  let resolveAsync: (v: string) => void = () => {};
  let aborted = false;
  const el = await add((e) => {
    e.getValue = ({ signal }) =>
      new Promise<string>((r) => {
        resolveAsync = r;
        signal.addEventListener('abort', () => {
          aborted = true;
        });
      });
  });
  clipboard.writeText.mockClear();
  const inFlight = el.copy();
  const rapidSame = el.copy();
  expect(rapidSame).toBe(inFlight);

  el.remove();
  expect(aborted).toBe(true);
  resolveAsync('late-value');
  const afterRemove = await inFlight;
  expect(afterRemove.ok).toBe(false);
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

// ---- COPY-A04-F12: Analytics-free hooks --------------------------------

test('COPY-A04-F12: emits plain, privacy-safe war-copy-interaction payloads with zero network calls', async () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  const interactions: WarCopyInteractionDetail[] = [];

  const el = await add((e) => {
    e.value = 'super_secret_token_xyz';
    e.sensitive = true;
    e.addEventListener('war-copy-interaction', (ev) =>
      interactions.push((ev as CustomEvent<WarCopyInteractionDetail>).detail),
    );
  });

  await el.copy();
  await el.copy();

  expect(interactions).toHaveLength(2);
  expect(interactions[0]?.sequence).toBe(1);
  expect(interactions[1]?.sequence).toBe(2);

  // Plain JSON-serializable and zero leakage of secret or even its length
  const json = JSON.stringify(interactions[0]);
  expect(json).not.toContain('super_secret_token_xyz');
  expect(interactions[0]?.sensitive).toBe(true);
  expect(interactions[0]?.length).toBeUndefined();
  expect(fetchSpy).not.toHaveBeenCalled();

  // Disabled click emits disabled-attempt interaction
  el.softDisabled = true;
  await el.updateComplete;
  part<HTMLButtonElement>(el, 'base')?.click();
  expect(interactions.at(-1)).toMatchObject({
    action: 'disabled-attempt',
    result: 'blocked',
    reason: 'disabled',
    trigger: 'click',
  });
});

// ---- Spanish localization check ----------------------------------------

test('COPY-A04: supports Spanish (es) localization for new security messages', async () => {
  const el = await add((e) => {
    e.setAttribute('lang', 'es');
    e.confirm = true;
    e.value = 'clave-secreta';
  });
  await new Promise((resolve) => setTimeout(resolve, 50));
  const run = el.copy();
  await el.updateComplete;
  expect(part(el, 'confirm-message')?.textContent?.trim()).toBe(
    '¿Copiar datos sensibles al portapapeles?',
  );
  part<HTMLButtonElement>(el, 'confirm-cancel')?.click();
  await run;

  const emptyList = await add((e) => {
    e.setAttribute('lang', 'es');
    e.items = [];
  });
  await new Promise((resolve) => setTimeout(resolve, 50));
  await emptyList.updateComplete;
  expect(part(emptyList, 'list-empty')?.textContent?.trim()).toBe(
    'No hay elementos para copiar',
  );
});
