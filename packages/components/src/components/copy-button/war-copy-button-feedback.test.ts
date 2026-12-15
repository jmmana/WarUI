import { afterEach, beforeEach, expect, test, vi, type Mock } from 'vitest';
import { WarCopyButton } from './war-copy-button.js';
import { previewText } from './copy-feedback.js';
// Spanish is an explicit import: the copy-button texts in `es`.
import './locales/es.js';

let clipboard: { writeText: Mock<(text: string) => Promise<void>> };

beforeEach(() => {
  clipboard = { writeText: vi.fn(() => Promise.resolve()) };
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function add(setup: (el: WarCopyButton) => void = () => {}) {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  el.value = 'hello world';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const part = (el: WarCopyButton, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);
const live = (el: WarCopyButton) =>
  el.shadowRoot!.querySelector('[role=status]')!.textContent.trim();
const copied = async (el: WarCopyButton) => {
  const result = await el.copy();
  await el.updateComplete;
  return result;
};
const denyWith = (name: string) =>
  clipboard.writeText.mockRejectedValue(
    Object.assign(new Error(name), { name }),
  );
const noLegacy = () => {
  Object.defineProperty(document, 'execCommand', {
    value: vi.fn(() => false),
    configurable: true,
  });
};

// ---- F01 ---------------------------------------------------------------

test('COPY-A02-F01: success swaps the icon for a check and resets after successDuration', async () => {
  vi.useFakeTimers();
  const el = await add((e) => (e.successDuration = 500));
  expect(part(el, 'icon')).toBeNull();
  await copied(el);
  expect(el.state).toBe('success');
  expect(el.getAttribute('data-state')).toBe('success');
  el.setAttribute('state', 'error'); // external writes are ignored
  expect(() => {
    (el as unknown as Record<string, unknown>).state = 'error';
  }).toThrow();
  expect(el.state).toBe('success');
  expect(part(el, 'icon')?.getAttribute('aria-hidden')).toBe('true');
  await vi.advanceTimersByTimeAsync(499);
  expect(el.state).toBe('success');
  await vi.advanceTimersByTimeAsync(2);
  await el.updateComplete;
  expect(el.state).toBe('idle');
  expect(part(el, 'icon')).toBeNull();
});

test('COPY-A02-F01: events and the slotted start icon are kept, a custom success slot is offered', async () => {
  const el = await add((e) => {
    const icon = document.createElement('i');
    icon.slot = 'start';
    e.append(icon);
  });
  const success = vi.fn();
  el.addEventListener('war-copy-success', success);
  expect(el.shadowRoot!.querySelector('slot[name=start]')).not.toBeNull();
  await copied(el);
  expect(success).toHaveBeenCalledOnce();
  expect(el.shadowRoot!.querySelector('slot[name=start]')).toBeNull();
  expect(el.shadowRoot!.querySelector('slot[name=success]')).not.toBeNull();
});

test('COPY-A02-F01: invalid durations fall back to the default; 0 keeps the state until reset()', async () => {
  vi.useFakeTimers();
  const bad = await add((e) => (e.successDuration = Number.NaN));
  await copied(bad);
  await vi.advanceTimersByTimeAsync(1999);
  expect(bad.state).toBe('success');
  await vi.advanceTimersByTimeAsync(2);
  expect(bad.state).toBe('idle');
  const forever = await add((e) => (e.successDuration = 0));
  await copied(forever);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(forever.state).toBe('success');
  forever.reset();
  expect(forever.state).toBe('idle');
});

test('COPY-A02-F01: rapid clicks restart the timer and share one copy', async () => {
  vi.useFakeTimers();
  const el = await add((e) => (e.successDuration = 1000));
  await copied(el);
  await vi.advanceTimersByTimeAsync(800);
  await copied(el);
  await vi.advanceTimersByTimeAsync(800);
  expect(el.state).toBe('success');
  await vi.advanceTimersByTimeAsync(300);
  expect(el.state).toBe('idle');
  const double = await add();
  void double.copy();
  void double.copy();
  await copied(double);
  expect(clipboard.writeText).toHaveBeenCalledTimes(3);
});

// ---- F02 ---------------------------------------------------------------

test('COPY-A02-F02: a success message appears in an aria-hidden tooltip and defaults to the translation', async () => {
  const el = await add();
  await copied(el);
  expect(part(el, 'tooltip')?.textContent?.trim()).toBe('Copied');
  expect(part(el, 'tooltip')?.getAttribute('aria-hidden')).toBe('true');
  el.successMessage = 'Copied to clipboard!';
  await copied(el);
  expect(part(el, 'tooltip')?.textContent?.trim()).toBe('Copied to clipboard!');
});

test('COPY-A02-F02: the tooltip disappears with the state and is not a second live region', async () => {
  vi.useFakeTimers();
  const el = await add();
  await copied(el);
  expect(el.shadowRoot!.querySelectorAll('[role=status]')).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(2100);
  await el.updateComplete;
  expect(part(el, 'tooltip')).toBeNull();
});

test('COPY-A02-F02: long text is rendered as text only (no markup) and wraps', async () => {
  const el = await add(
    (e) =>
      (e.successMessage = `<img src=x onerror=alert(1)>${'long '.repeat(80)}`),
  );
  await copied(el);
  const tip = part(el, 'tooltip')!;
  expect(tip.querySelector('img')).toBeNull();
  expect(tip.textContent).toContain('<img');
});

// ---- F03 ---------------------------------------------------------------

test('COPY-A02-F03: a denied clipboard shows the error state, reports the cause and opens the manual prompt', async () => {
  denyWith('NotAllowedError');
  noLegacy();
  const el = await add();
  const errors: unknown[] = [];
  el.addEventListener('war-copy-error', (e) =>
    errors.push((e as CustomEvent).detail),
  );
  const result = await copied(el);
  expect(result).toMatchObject({ ok: false, reason: 'denied', manual: true });
  expect(errors).toMatchObject([{ reason: 'denied', manual: true }]);
  expect(el.state).toBe('error');
  expect(el.error).toBe('denied');
  const field = part(el, 'manual') as HTMLTextAreaElement;
  expect(field.value).toBe('hello world');
  expect(field.readOnly).toBe(true);
  expect(field.getAttribute('aria-label')).toBe('Select the text and copy it');
  expect(field.getAttribute('aria-describedby')).toBe('tip');
  expect(el.shadowRoot!.getElementById('tip')!.textContent.trim()).toBe(
    'Permission to use the clipboard was denied',
  );
  // programmatic copy(): the prompt is shown but does not take focus
  expect(el.shadowRoot!.activeElement).toBeNull();
});

test('COPY-A02-F03: insecure context (no clipboard) is reported as unsupported with the prompt', async () => {
  noLegacy();
  const el = await add((e) => (e.clipboard = undefined));
  vi.spyOn(window.navigator, 'clipboard', 'get').mockReturnValue(
    undefined as never,
  );
  const result = await copied(el);
  expect(result).toMatchObject({ ok: false, reason: 'unsupported' });
  expect(part(el, 'manual')).not.toBeNull();
});

test('COPY-A02-F03: Escape or blur close the prompt; no-manual-fallback and non-blocking failures never open it', async () => {
  denyWith('NotAllowedError');
  noLegacy();
  const el = await add();
  await copied(el);
  part(el, 'manual')!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await el.updateComplete;
  expect(part(el, 'manual')).toBeNull();
  expect(el.state).toBe('idle');
  expect(el.shadowRoot!.activeElement).toBe(part(el, 'base'));
  await copied(el);
  part(el, 'manual')!.dispatchEvent(new FocusEvent('blur'));
  await el.updateComplete;
  expect(part(el, 'manual')).toBeNull();
  const off = await add((e) => (e.noManualFallback = true));
  expect((await copied(off)).ok).toBe(false);
  expect(part(off, 'manual')).toBeNull();
  const empty = await add((e) => (e.value = ''));
  await copied(empty);
  expect(empty.state).toBe('error');
  expect(part(empty, 'manual')).toBeNull();
});

test('COPY-A02-F03: secrets are never shown in the manual prompt', async () => {
  denyWith('NotAllowedError');
  noLegacy();
  const input = document.createElement('input');
  input.type = 'password';
  input.id = 'pw';
  input.value = 'hunter2';
  document.body.append(input);
  const el = await add((e) => {
    e.for = '#pw';
    e.allowPassword = true;
  });
  await copied(el);
  expect(el.state).toBe('error');
  expect(part(el, 'manual')).toBeNull();
});

// ---- F04 ---------------------------------------------------------------

test('COPY-A02-F04: a spinner and aria-busy show while an async value is fetched; clicks are ignored', async () => {
  let release: (text: string) => void = () => {};
  const el = await add((e) => {
    e.getValue = () => new Promise<string>((resolve) => (release = resolve));
  });
  const first = el.copy();
  await el.updateComplete;
  const button = el.shadowRoot!.querySelector('button')!;
  expect(part(el, 'spinner')).not.toBeNull();
  expect(button.getAttribute('aria-busy')).toBe('true');
  button.click();
  button.click();
  release('fetched');
  expect((await first).ok).toBe(true);
  await el.updateComplete;
  expect(part(el, 'spinner')).toBeNull();
  expect(button.getAttribute('aria-busy')).toBe('false');
  expect(clipboard.writeText).toHaveBeenCalledTimes(1);
});

test('COPY-A02-F04: errors and timeouts end the busy state with the cause', async () => {
  const slow = await add((e) => {
    e.timeout = 10;
    e.getValue = () => new Promise<string>(() => {});
  });
  const result = await copied(slow);
  expect(result).toMatchObject({ ok: false, reason: 'timeout' });
  expect(part(slow, 'spinner')).toBeNull();
  const broken = await add((e) => {
    e.getValue = () => Promise.reject(new Error('boom'));
  });
  expect(await copied(broken)).toMatchObject({ ok: false, reason: 'source' });
  expect(broken.state).toBe('error');
});

test('COPY-A02-F04: the loading attribute shows the spinner and blocks copy()', async () => {
  const el = await add((e) => (e.loading = true));
  expect(part(el, 'spinner')).not.toBeNull();
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'disabled' });
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

// ---- F05 ---------------------------------------------------------------

test('COPY-A02-F05: a toast is shown at the requested position, hidden from assistive tech, and removed', async () => {
  vi.useFakeTimers();
  const el = await add((e) => (e.toast = 'bottom-end'));
  await copied(el);
  const box = document.getElementById('war-copy-toasts-bottom-end')!;
  expect(box.getAttribute('aria-hidden')).toBe('true');
  expect(box.textContent).toBe('Copied');
  await vi.advanceTimersByTimeAsync(2100);
  expect(document.getElementById('war-copy-toasts-bottom-end')).toBeNull();
});

test('COPY-A02-F05: many toasts stack, are capped, and an invalid position disables the toast', async () => {
  const el = await add((e) => {
    e.toast = 'top';
    e.successDuration = 60_000;
  });
  for (const n of [1, 2, 3, 4, 5, 6, 7]) {
    el.successMessage = `n${n}`;
    await copied(el);
    // a button keeps only its latest toast; several buttons stack
    const other = await add((e) => {
      e.toast = 'top';
      e.successMessage = `b${n}`;
    });
    await copied(other);
  }
  const box = document.getElementById('war-copy-toasts-top')!;
  expect(box.childElementCount).toBe(5);
  const bad = await add((e) => {
    (e as unknown as Record<string, unknown>).toast = 'middle';
  });
  expect(bad.toast).toBeUndefined();
});

test('COPY-A02-F05: toast text is inserted as text and failures also toast', async () => {
  denyWith('NotAllowedError');
  noLegacy();
  const el = await add((e) => {
    e.toast = 'top-start';
    e.errorMessages = { denied: '<b>no</b>' };
  });
  await copied(el);
  const toast = document.querySelector('#war-copy-toasts-top-start div')!;
  expect(toast.textContent).toBe('<b>no</b>');
  expect(toast.querySelector('b')).toBeNull();
});

// ---- F06 ---------------------------------------------------------------

test('COPY-A02-F06: the counter shows the number of successful copies and is hidden at zero', async () => {
  const el = await add((e) => (e.showCount = true));
  expect(part(el, 'count')).toBeNull();
  await copied(el);
  await copied(el);
  expect(part(el, 'count')?.textContent?.trim()).toBe('2');
});

test('COPY-A02-F06: failures do not count; reset({count:true}) zeroes it; it is off without show-count', async () => {
  const el = await add((e) => (e.showCount = true));
  await copied(el);
  el.value = '';
  await copied(el);
  await el.updateComplete;
  expect(part(el, 'count')?.textContent?.trim()).toBe('1');
  el.reset();
  await el.updateComplete;
  expect(part(el, 'count')?.textContent?.trim()).toBe('1');
  el.reset({ count: true });
  await el.updateComplete;
  expect(part(el, 'count')).toBeNull();
  const plain = await add();
  await copied(plain);
  expect(part(plain, 'count')).toBeNull();
});

test('COPY-A02-F06: large counts are capped and the count is local only', async () => {
  const el = await add((e) => (e.showCount = true));
  (el as unknown as { count: number }).count = 5000;
  await el.updateComplete;
  expect(part(el, 'count')?.textContent?.trim()).toBe('999+');
  const second = await add((e) => (e.showCount = true));
  expect(part(second, 'count')).toBeNull();
});

// ---- F07 ---------------------------------------------------------------

test('COPY-A02-F07: the animation attribute is validated and reflected', async () => {
  const el = await add((e) => (e.animation = 'pulse'));
  expect(el.getAttribute('animation')).toBe('pulse');
  (el as unknown as Record<string, unknown>).animation = 'spin';
  await el.updateComplete;
  expect(el.animation).toBe('none');
  el.animation = 'draw';
  await el.updateComplete;
  expect(el.getAttribute('animation')).toBe('draw');
});

test('COPY-A02-F07: duration is a token and reduced motion switches the animation off', () => {
  const css = (WarCopyButton.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('--war-copy-button-animation-duration');
  const reduced = /prefers-reduced-motion: reduce\)\s*\{([^}]*)\}/.exec(
    css,
  )![1]!;
  for (const target of [
    "[part='icon']",
    "[part='icon'] path",
    "[part='spinner']",
  ])
    expect(reduced).toContain(target);
  expect(reduced).toContain('animation: none');
  expect(css).toContain('war-copy-fade'); // slow opacity pulse, not a spinning ring
});

test('COPY-A02-F07: an interrupted animation restarts on the next success (new icon element)', async () => {
  const el = await add((e) => {
    e.animation = 'pulse';
    e.successDuration = 0;
  });
  await copied(el);
  const first = part(el, 'icon');
  await copied(el);
  expect(part(el, 'icon')).not.toBe(first);
  expect(el.state).toBe('success');
});

// ---- F08 ---------------------------------------------------------------

test('COPY-A02-F08: a preview is shown, collapsed and truncated by characters', async () => {
  const el = await add((e) => {
    e.previewLength = 10;
    e.value = 'line one\n\n   line two is long';
  });
  await copied(el);
  expect(part(el, 'preview')?.textContent).toBe('line one l…');
  expect(previewText('😀😀😀😀', 2, false)).toBe('😀😀…');
});

test('COPY-A02-F08: masked previews hide content and length; password sources are always masked', async () => {
  const masked = await add((e) => {
    e.previewLength = 20;
    e.previewMask = true;
    e.value = 'sk-secret';
  });
  await copied(masked);
  expect(part(masked, 'preview')?.textContent).toBe('•'.repeat(8));
  const input = document.createElement('input');
  input.type = 'password';
  input.id = 'p';
  input.value = 'abc';
  document.body.append(input);
  const pw = await add((e) => {
    e.for = '#p';
    e.allowPassword = true;
    e.previewLength = 20;
  });
  await copied(pw);
  expect(part(pw, 'preview')?.textContent).toBe('•'.repeat(8));
});

test('COPY-A02-F08: no preview when off, invalid, empty or for images', async () => {
  const off = await add();
  await copied(off);
  expect(part(off, 'preview')).toBeNull();
  expect(previewText('abc', Number.NaN, false)).toBe('');
  expect(previewText('abc', -5, false)).toBe('');
  expect(previewText('   ', 5, false)).toBe('');
  const blank = await add((e) => {
    e.previewLength = 5;
    e.value = '';
    e.allowEmpty = true;
  });
  await copied(blank);
  expect(part(blank, 'preview')).toBeNull();
});

// ---- F09 ---------------------------------------------------------------

test('COPY-A02-F09: messages differ by cause (denied, unsupported, empty) and fall back for unknown causes', async () => {
  denyWith('NotAllowedError');
  noLegacy();
  const denied = await add();
  await copied(denied);
  expect(live(denied)).toBe('Permission to use the clipboard was denied');
  const unsupported = await add((e) => (e.noFallback = true));
  clipboard.writeText.mockRejectedValue(new Error('x'));
  await copied(unsupported);
  expect(live(unsupported)).toBe('Copying is not supported here');
  const empty = await add((e) => (e.value = ''));
  await copied(empty);
  expect(live(empty)).toBe('Nothing to copy');
  const unknown = await add((e) => {
    e.getValue = () => Promise.reject(new Error('x'));
  });
  await copied(unknown);
  expect(live(unknown)).toBe('Copy failed');
});

test('COPY-A02-F09: errorMessages override per cause; blank or non-string entries are ignored', async () => {
  const el = await add((e) => {
    e.value = '';
    e.errorMessages = { empty: 'Type something first' };
  });
  await copied(el);
  expect(live(el)).toBe('Type something first');
  expect(part(el, 'tooltip')?.textContent?.trim()).toBe('Type something first');
  el.errorMessages = { empty: '  ' };
  await copied(el);
  expect(live(el)).toBe('Nothing to copy');
  el.errorMessages = { empty: 42 as unknown as string };
  await copied(el);
  expect(live(el)).toBe('Nothing to copy');
});

test('COPY-A02-F09: messages are translated', async () => {
  const el = await add((e) => {
    e.value = '';
    e.setAttribute('lang', 'es');
  });
  await new Promise((resolve) => setTimeout(resolve, 50));
  await copied(el);
  expect(live(el)).toBe('Nada que copiar');
  const { spanish } = await import('../../../../core/src/i18n/es.js');
  expect(spanish.copyDenied).toBe(
    'Se denegó el permiso para usar el portapapeles',
  );
  expect(spanish.copyUnsupported).toBe('Copiar no es compatible aquí');
  expect(spanish.copyManual).toBe('Selecciona el texto y cópialo');
});

// ---- F10 ---------------------------------------------------------------

test('COPY-A02-F10: disable-when-empty blocks activation while there is nothing to copy and follows changes', async () => {
  const el = await add((e) => {
    e.disableWhenEmpty = true;
    e.value = '';
  });
  const button = el.shadowRoot!.querySelector('button')!;
  expect(button.getAttribute('aria-disabled')).toBe('true');
  button.click();
  expect(clipboard.writeText).not.toHaveBeenCalled();
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'disabled' });
  el.value = 'now there is text';
  await el.updateComplete;
  expect(button.getAttribute('aria-disabled')).toBe('false');
  button.click();
  await Promise.resolve();
  expect(clipboard.writeText).toHaveBeenCalledTimes(1);
});

test('COPY-A02-F10: the reason describes the button and can be shown; the button stays focusable', async () => {
  const el = await add((e) => {
    e.disableWhenEmpty = true;
    e.value = '';
  });
  const button = el.shadowRoot!.querySelector('button')!;
  const reason = part(el, 'reason')!;
  expect(button.getAttribute('aria-describedby')).toBe('reason');
  expect(reason.textContent?.trim()).toBe('Nothing to copy');
  expect(reason.hidden).toBe(true);
  expect(button.disabled).toBe(false);
  el.showReason = true;
  el.disabledReason = 'Pick a file first';
  await el.updateComplete;
  expect(reason.hidden).toBe(false);
  expect(reason.textContent?.trim()).toBe('Pick a file first');
  const soft = await add((e) => {
    e.softDisabled = true;
    e.disabledReason = 'Read only';
  });
  expect(part(soft, 'reason')?.textContent?.trim()).toBe('Read only');
  const free = await add();
  expect(part(free, 'reason')).toBeNull();
});

test('COPY-A02-F10: war-copy-empty-change reports the empty condition; for-targets, getValue and image sources are handled', async () => {
  const target = document.createElement('div');
  target.id = 't';
  document.body.append(target);
  const el = await add((e) => {
    e.for = '#t';
    e.disableWhenEmpty = true;
  });
  const states: boolean[] = [];
  el.addEventListener('war-copy-empty-change', (e) =>
    states.push((e as CustomEvent<{ empty: boolean }>).detail.empty),
  );
  expect(
    el.shadowRoot!.querySelector('button')!.getAttribute('aria-disabled'),
  ).toBe('true');
  target.textContent = 'filled';
  el.requestUpdate();
  await el.updateComplete;
  expect(states).toEqual([false]);
  const missing = await add((e) => {
    e.for = '#nope';
    e.disableWhenEmpty = true;
  });
  expect(
    missing.shadowRoot!.querySelector('button')!.getAttribute('aria-disabled'),
  ).toBe('true');
  const async = await add((e) => {
    e.value = '';
    e.disableWhenEmpty = true;
    e.getValue = () => 'x';
  });
  expect(
    async.shadowRoot!.querySelector('button')!.getAttribute('aria-disabled'),
  ).toBe('false');
  const image = await add((e) => {
    e.format = 'image';
    e.disableWhenEmpty = true;
  });
  expect(
    image.shadowRoot!.querySelector('button')!.getAttribute('aria-disabled'),
  ).toBe('true');
});

// ---- F11 ---------------------------------------------------------------

test('COPY-A02-F11: reset() returns to idle, clears message, toast, error and fires war-copy-state-change', async () => {
  const el = await add((e) => {
    e.toast = 'top-end';
    e.successDuration = 0;
  });
  await copied(el);
  const changes: string[] = [];
  el.addEventListener('war-copy-state-change', (e) =>
    changes.push((e as CustomEvent<{ state: string }>).detail.state),
  );
  el.reset();
  await el.updateComplete;
  expect(changes).toEqual(['idle']);
  expect(el.state).toBe('idle');
  expect(part(el, 'tooltip')).toBeNull();
  expect(document.getElementById('war-copy-toasts-top-end')).toBeNull();
  el.reset();
  expect(changes).toEqual(['idle']); // already idle: no event
});

test('COPY-A02-F11: changing the value re-arms the button; failures re-arm too', async () => {
  const el = await add((e) => (e.successDuration = 0));
  await copied(el);
  expect(el.state).toBe('success');
  el.value = 'new value';
  await el.updateComplete;
  expect(el.state).toBe('idle');
  const bad = await add((e) => {
    e.value = '';
    e.successDuration = 0;
  });
  await copied(bad);
  expect(bad.error).toBe('empty');
  bad.reset();
  expect(bad.error).toBeUndefined();
});

test('COPY-A02-F11: rapid, async and removal cases are safe', async () => {
  vi.useFakeTimers();
  let release: (text: string) => void = () => {};
  const el = await add((e) => {
    e.getValue = () => new Promise<string>((resolve) => (release = resolve));
  });
  const run = el.copy();
  el.reset();
  el.reset();
  release('late');
  expect((await run).ok).toBe(true);
  expect(el.state).toBe('success'); // the running copy still shows its feedback
  el.remove();
  expect(vi.getTimerCount()).toBe(0); // timers are cleared on removal itself
  await vi.advanceTimersByTimeAsync(5000);
  expect(vi.getTimerCount()).toBe(0);
  const gone = await add((e) => (e.toast = 'top'));
  await copied(gone);
  gone.remove();
  expect(document.getElementById('war-copy-toasts-top')).toBeNull();
});

test('COPY-A02-F11: disabling the button resets the feedback', async () => {
  const el = await add((e) => (e.successDuration = 0));
  await copied(el);
  el.disabled = true;
  await el.updateComplete;
  expect(el.state).toBe('idle');
});

// ---- F12 ---------------------------------------------------------------

test('COPY-A02-F12: announce sets distinct live region text, separate from the tooltip', async () => {
  const el = await add((e) => {
    e.successAnnouncement = 'Token copied to the clipboard';
    e.successMessage = 'Copied!';
  });
  await copied(el);
  expect(live(el)).toBe('Token copied to the clipboard');
  expect(part(el, 'tooltip')?.textContent?.trim()).toBe('Copied!');
});

test('COPY-A02-F12: the announcement defaults to the success message, then to the translation', async () => {
  const el = await add((e) => (e.successMessage = 'Done'));
  await copied(el);
  expect(live(el)).toBe('Done');
  const plain = await add();
  await copied(plain);
  expect(live(plain)).toBe('Copied');
  const blank = await add((e) => (e.successAnnouncement = '   '));
  await copied(blank);
  expect(live(blank)).toBe('Copied');
});

test('COPY-A02-F12: identical announcements change the live region text so they are read again; hidden after a delay', async () => {
  vi.useFakeTimers();
  const el = await add((e) => (e.successDuration = 0));
  const region = el.shadowRoot!.querySelector('[role=status]')!;
  await copied(el);
  const first = region.textContent;
  await copied(el);
  const second = region.textContent;
  expect(first).not.toBe(second);
  expect(second.trim()).toBe(first.trim());
  expect(region.getAttribute('aria-live')).toBe('polite');
  await vi.advanceTimersByTimeAsync(3100);
  await el.updateComplete;
  expect(region.textContent).toBe('');
});

test('COPY-A02-F06: the counter is aria-hidden so it never enters the accessible name', async () => {
  const el = await add((e) => (e.showCount = true));
  await copied(el);
  expect(part(el, 'count')?.getAttribute('aria-hidden')).toBe('true');
});

test('COPY-A02-F08: sensitive masks the preview and blocks the prompt; preview-mask alone keeps the prompt', async () => {
  denyWith('NotAllowedError');
  noLegacy();
  const secret = await add((e) => {
    e.sensitive = true;
    e.previewLength = 10;
  });
  await copied(secret);
  expect(secret.error).toBe('denied');
  expect(part(secret, 'manual')).toBeNull();
  clipboard.writeText.mockResolvedValue();
  await copied(secret);
  expect(part(secret, 'preview')?.textContent).toBe('\u2022'.repeat(8));
  expect(secret.getAttribute('sensitive')).toBe('');
  clipboard.writeText.mockRejectedValue(
    Object.assign(new Error('x'), { name: 'NotAllowedError' }),
  );
  const masked = await add((e) => (e.previewMask = true));
  await copied(masked);
  expect(part(masked, 'manual')).not.toBeNull();
});

test('COPY-A02-F03: a click opens the prompt focused; copying from it counts as success and returns focus', async () => {
  denyWith('NotAllowedError');
  noLegacy();
  const el = await add((e) => (e.showCount = true));
  el.shadowRoot!.querySelector('button')!.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  const field = part(el, 'manual')!;
  expect(el.shadowRoot!.activeElement).toBe(field);
  const success = vi.fn();
  el.addEventListener('war-copy-success', success);
  field.dispatchEvent(new ClipboardEvent('copy', { bubbles: true }));
  await el.updateComplete;
  await el.updateComplete;
  expect(success).toHaveBeenCalledOnce();
  expect(el.state).toBe('success');
  expect(part(el, 'manual')).toBeNull();
  expect(el.shadowRoot!.activeElement).toBe(part(el, 'base'));
});

test('COPY-A02-F12: the state is exposed as data-state and CSS state, never from outside', async () => {
  const el = await add();
  expect(el.getAttribute('data-state')).toBe('idle');
  await copied(el);
  expect(el.getAttribute('data-state')).toBe('success');
});
