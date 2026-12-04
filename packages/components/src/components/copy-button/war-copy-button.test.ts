import { afterEach, beforeEach, expect, test, vi, type Mock } from 'vitest';
import {
  WarCopyButton,
  type WarCopyErrorDetail,
  type WarCopySource,
  type WarCopyResult,
} from './war-copy-button.js';

class FakeItem {
  constructor(readonly items: Record<string, Blob | Promise<Blob>>) {
    // like a real ClipboardItem, never leave a rejected promise unhandled
    for (const value of Object.values(items))
      if (value instanceof Promise) value.catch(() => undefined);
  }
}

/** Text of the last write, whichever clipboard method was used. */
async function written(type = 'text/plain'): Promise<string> {
  const direct = clipboard.writeText.mock.calls.at(-1)?.[0];
  const item = clipboard.write.mock.calls.at(-1)?.[0][0] as unknown as
    FakeItem | undefined;
  if (item) {
    const blob = await item.items[type];
    if (blob) return blob.text();
  }
  return direct ?? '';
}

let clipboard: {
  writeText: Mock<(text: string) => Promise<void>>;
  write: Mock<(items: ClipboardItem[]) => Promise<void>>;
};

beforeEach(() => {
  vi.stubGlobal('ClipboardItem', FakeItem);
  clipboard = {
    writeText: vi.fn(() => Promise.resolve()),
    write: vi.fn(() => Promise.resolve()),
  };
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.getSelection()?.removeAllRanges();
});

async function add(setup: (el: WarCopyButton) => void = () => {}) {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function native(el: WarCopyButton): HTMLButtonElement {
  const button = el.shadowRoot?.querySelector('button');
  if (!button) throw new Error('no button');
  return button;
}

function fail(result: WarCopyResult): WarCopyErrorDetail {
  if (result.ok) throw new Error('expected failure');
  return result;
}

function field(html: string): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  return host;
}

test('renders a native button with WarButton parts and a localized default name', async () => {
  const el = await add();
  const button = native(el);
  expect(button.getAttribute('part')).toBe('base');
  expect(button.type).toBe('button');
  expect(button.textContent?.trim()).toBe('Copy');
  expect(button.hasAttribute('aria-label')).toBe(false);
  for (const part of ['start', 'label', 'end'])
    expect(el.shadowRoot?.querySelector(`[part=${part}]`)).not.toBeNull();
});

test('accessibility: label never overrides visible text (WCAG 2.5.3)', async () => {
  const el = await add((e) => {
    e.label = 'Copy token';
    e.textContent = 'Copy API key';
  });
  expect(native(el).hasAttribute('aria-label')).toBe(false);
  const bare = await add((e) => (e.label = 'Copy token'));
  expect(native(bare).hasAttribute('aria-label')).toBe(false);
  expect(native(bare).textContent?.trim()).toBe('Copy token');
});

test('accessibility: icon-only and icon-without-text buttons get a name', async () => {
  const icon = await add((e) => {
    e.iconOnly = true;
    e.label = 'Copy token';
  });
  expect(native(icon).getAttribute('aria-label')).toBe('Copy token');
  const unnamed = await add((e) => (e.iconOnly = true));
  expect(native(unnamed).getAttribute('aria-label')).toBe('Copy');
  const svg = await add((e) => {
    e.append(document.createElement('span'));
  });
  expect(native(svg).getAttribute('aria-label')).toBe('Copy');
});

test('accessibility: a visually hidden polite live region announces the result', async () => {
  const el = await add((e) => (e.value = 'x'));
  const live = el.shadowRoot!.querySelector('[role=status]')!;
  expect(live.getAttribute('aria-live')).toBe('polite');
  expect(live.textContent?.trim()).toBe('');
  await el.copy();
  await el.updateComplete;
  expect(live.textContent?.trim()).toBe('Copied');
  el.value = '';
  await el.copy();
  await el.updateComplete;
  expect(live.textContent?.trim()).toBe('Nothing to copy');
  expect(live.className).toContain('visually-hidden');
});

test('shared vocabulary: invalid tone, appearance and size fall back', async () => {
  const el = await add((e) => {
    (e as unknown as Record<string, unknown>).tone = 'nope';
    (e as unknown as Record<string, unknown>).appearance = 'nope';
    (e as unknown as Record<string, unknown>).size = 'huge';
  });
  expect([el.tone, el.appearance, el.size]).toEqual([
    undefined,
    undefined,
    'md',
  ]);
  el.tone = 'danger';
  el.size = 'lg';
  await el.updateComplete;
  expect(el.getAttribute('tone')).toBe('danger');
  expect(el.getAttribute('size')).toBe('lg');
});

test('accessibility: native button operates by click and disabled blocks copy', async () => {
  const el = await add((e) => (e.value = 'x'));
  expect(native(el).hasAttribute('tabindex')).toBe(false);
  native(el).click(); // Enter and Space on a native button dispatch this click
  await vi.waitFor(() => expect(clipboard.writeText).toHaveBeenCalledTimes(1));
  el.disabled = true;
  await el.updateComplete;
  expect(native(el).disabled).toBe(true);
  native(el).click();
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledTimes(1);
});

test('soft-disabled and loading block clicks and copy() but keep aria state', async () => {
  const el = await add((e) => {
    e.value = 'x';
    e.softDisabled = true;
  });
  await el.updateComplete;
  expect(native(el).disabled).toBe(false);
  expect(native(el).getAttribute('aria-disabled')).toBe('true');
  native(el).click();
  expect(clipboard.writeText).not.toHaveBeenCalled();
  expect(await el.copy()).toEqual({ ok: false, reason: 'disabled' });
  el.softDisabled = false;
  el.loading = true;
  await el.updateComplete;
  expect(native(el).getAttribute('aria-busy')).toBe('true');
  native(el).click();
  expect(await el.copy()).toEqual({ ok: false, reason: 'disabled' });
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

test('aria-busy is set while a copy runs', async () => {
  let release: (value: string) => void = () => {};
  const el = await add((e) => {
    e.getValue = () => new Promise<string>((r) => (release = r));
  });
  const run = el.copy();
  await el.updateComplete;
  expect(native(el).getAttribute('aria-busy')).toBe('true');
  release('ok');
  await run;
  await el.updateComplete;
  expect(native(el).getAttribute('aria-busy')).toBe('false');
});

test('user gesture: the clipboard is called synchronously inside the click', async () => {
  const el = await add((e) => (e.value = 'now'));
  native(el).click();
  expect(clipboard.writeText).toHaveBeenCalledWith('now'); // no await before this
  const html = await add((e) => {
    e.format = 'html';
    e.html = '<b>x</b>';
  });
  native(html).click();
  expect(clipboard.write).toHaveBeenCalledTimes(1);
  const later = await add((e) => {
    e.getValue = () => Promise.resolve('late');
  });
  native(later).click();
  expect(clipboard.write).toHaveBeenCalledTimes(2); // promise-backed ClipboardItem
  await vi.waitFor(async () => expect(await written()).toBe('late'));
});

test('war-copy fires synchronously before the clipboard is written', async () => {
  const el = await add((e) => (e.value = 'a'));
  const order: string[] = [];
  el.addEventListener('war-copy', () => order.push('event'));
  clipboard.writeText.mockImplementation(() => {
    order.push('write');
    return Promise.resolve();
  });
  native(el).click();
  expect(order).toEqual(['event', 'write']);
});

// ---- F01 ------------------------------------------------------------

test('COPY-A01-F01: copies the value on click and reports success', async () => {
  const el = await add((e) => (e.value = 'hello'));
  const success = vi.fn();
  el.addEventListener('war-copy-success', success);
  native(el).click();
  await vi.waitFor(() => expect(success).toHaveBeenCalled());
  expect(clipboard.writeText).toHaveBeenCalledWith('hello');
  const detail = (success.mock.calls[0]?.[0] as CustomEvent<unknown>).detail;
  const source: WarCopySource = (detail as { source: WarCopySource }).source;
  expect(source).toBe('value');
  expect(detail).toMatchObject({
    text: 'hello',
    source: 'value',
    method: 'clipboard',
  });
});

test('COPY-A01-F01: war-copy is cancelable and fires before writing', async () => {
  const el = await add((e) => (e.value = 'hello'));
  el.addEventListener('war-copy', (event) => {
    expect(clipboard.writeText).not.toHaveBeenCalled();
    event.preventDefault();
  });
  const errors: string[] = [];
  el.addEventListener('war-copy-error', (e) =>
    errors.push((e as CustomEvent<WarCopyErrorDetail>).detail.reason),
  );
  const result = await el.copy();
  expect(fail(result).reason).toBe('canceled');
  expect(errors).toEqual(['canceled']);
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

test('COPY-A01-F01: empty value is reported, unless allow-empty', async () => {
  const el = await add();
  const errors: string[] = [];
  el.addEventListener('war-copy-error', (e) =>
    errors.push((e as CustomEvent<WarCopyErrorDetail>).detail.reason),
  );
  expect(fail(await el.copy()).reason).toBe('empty');
  expect(errors).toEqual(['empty']);
  el.allowEmpty = true;
  expect((await el.copy()).ok).toBe(true);
});

test('COPY-A01-F01: huge text is rejected beyond max-length (characters)', async () => {
  const el = await add((e) => {
    e.value = 'x'.repeat(11);
    e.maxLength = 10;
  });
  expect(fail(await el.copy()).reason).toBe('too-large');
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

test('COPY-A01-F01: denied clipboard is reported as denied', async () => {
  clipboard.writeText.mockRejectedValue(
    Object.assign(new Error('no'), { name: 'NotAllowedError' }),
  );
  const el = await add((e) => {
    e.value = 'a';
    e.noFallback = true;
  });
  expect(fail(await el.copy()).reason).toBe('denied');
});

test('COPY-A01-F01: falls back to execCommand when the async API is missing', async () => {
  const exec = vi.fn(() => true);
  Object.defineProperty(document, 'execCommand', {
    value: exec,
    configurable: true,
  });
  const el = await add((e) => {
    e.clipboard = undefined;
    e.value = 'legacy';
  });
  vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue(undefined as never);
  const result = await el.copy();
  expect(result).toMatchObject({ ok: true, method: 'legacy' });
  expect(exec).toHaveBeenCalledWith('copy');
  expect(document.querySelector('textarea')).toBeNull();
  el.noFallback = true;
  expect(fail(await el.copy()).reason).toBe('unsupported');
});

test('COPY-A01-F01: double clicks copy once', async () => {
  const el = await add((e) => (e.value = 'a'));
  native(el).click();
  native(el).click();
  expect(el.copy()).toBe(el.copy());
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledTimes(1);
});

test('COPY-A01-F01: the legacy path restores the focused element and the selection', async () => {
  Object.defineProperty(document, 'execCommand', {
    value: () => true,
    configurable: true,
  });
  const el = await add((e) => {
    e.clipboard = undefined;
    e.value = 'legacy';
  });
  vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue(undefined as never);
  const host = field('<p id="p">select me</p>');
  const range = document.createRange();
  range.selectNodeContents(host.querySelector('#p')!);
  window.getSelection()!.removeAllRanges();
  window.getSelection()!.addRange(range);
  native(el).focus();
  expect(el.shadowRoot!.activeElement).toBe(native(el));
  expect(await el.copy()).toMatchObject({ ok: true, method: 'legacy' });
  expect(el.shadowRoot!.activeElement).toBe(native(el));
  expect(window.getSelection()!.toString()).toBe('select me');
});

// ---- F02 ------------------------------------------------------------

test('COPY-A01-F02: reads the target text at click time', async () => {
  const host = field('<p id="src">first</p>');
  const el = await add((e) => (e.for = '#src'));
  host.querySelector('#src')!.textContent = 'changed';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('changed');
});

test('COPY-A01-F02: accepts an element reference and attribute/property sources', async () => {
  const host = field('<a id="l" href="/x" data-k="v">link</a>');
  const link = host.querySelector('a')!;
  const el = await add((e) => (e.for = link));
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('link');
  el.from = 'attribute:data-k';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('v');
  el.from = 'property:id';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('l');
});

test('COPY-A01-F02: missing target and invalid selectors fail safely', async () => {
  const el = await add((e) => (e.for = '#nope'));
  expect(fail(await el.copy()).reason).toBe('missing-target');
  el.for = '###';
  expect(fail(await el.copy()).reason).toBe('invalid');
  el.for = null;
  expect(fail(await el.copy()).reason).toBe('empty');
});

test('COPY-A01-F02: hidden targets are still read', async () => {
  field('<p id="h" hidden>secret text</p>');
  const el = await add((e) => (e.for = '#h'));
  expect((await el.copy()).ok).toBe(true);
  expect(clipboard.writeText).toHaveBeenCalledWith('secret text');
});

test('COPY-A01-F02: resolves selectors inside the host shadow root', async () => {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<span id="in">shadow</span>';
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  el.for = '#in';
  root.append(el);
  document.body.append(host);
  await el.updateComplete;
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('shadow');
});

// ---- F03 ------------------------------------------------------------

test('COPY-A01-F03: copies the live value of an input', async () => {
  const host = field('<input id="i" value="a"><textarea id="t"></textarea>');
  const input = host.querySelector('input')!;
  const el = await add((e) => (e.for = '#i'));
  input.value = 'typed';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('typed');
  el.for = '#t';
  expect(fail(await el.copy()).reason).toBe('empty');
});

test('COPY-A01-F03: password fields are blocked unless allowed', async () => {
  field('<input id="p" type="password" value="hunter2">');
  const el = await add((e) => (e.for = '#p'));
  expect(fail(await el.copy()).reason).toBe('blocked');
  expect(clipboard.writeText).not.toHaveBeenCalled();
  el.allowPassword = true;
  expect((await el.copy()).ok).toBe(true);
  expect(clipboard.writeText).toHaveBeenCalledWith('hunter2');
});

test('COPY-A01-F03: password detection uses the type property, autocomplete and containers', async () => {
  const fake = document.createElement('x-field') as HTMLElement & {
    type?: string;
  };
  fake.id = 'f';
  fake.type = 'password';
  document.body.append(fake);
  field(
    '<input id="a" type="text" autocomplete="new-password" value="s3cret">',
  );
  field(
    '<form id="box"><input type="password" value="pw"><span>name</span></form>',
  );
  const el = await add((e) => (e.for = '#f'));
  expect(fail(await el.copy()).reason).toBe('blocked');
  el.for = '#a';
  expect(fail(await el.copy()).reason).toBe('blocked');
  el.for = '#box';
  el.from = 'html';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('<span>name</span>');
  el.allowPassword = true;
  el.from = 'auto';
  el.for = '#a';
  expect((await el.copy()).ok).toBe(true);
});

test('COPY-A01-F03: html rich copy of a container never includes password inputs', async () => {
  field('<div id="c"><input type="password" value="pw"><b>ok</b></div>');
  const el = await add((e) => {
    e.format = 'html';
    e.for = '#c';
  });
  await el.copy();
  expect(await written('text/html')).toBe('<b>ok</b>');
});

test('COPY-A01-F03: disabled inputs can still be copied', async () => {
  field('<input id="d" disabled value="ro">');
  const el = await add((e) => (e.for = '#d'));
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('ro');
});

// ---- F04 ------------------------------------------------------------

test('COPY-A01-F04: awaits an async function at click time', async () => {
  let n = 0;
  const el = await add((e) => {
    e.getValue = () => Promise.resolve(`v${++n}`);
  });
  await el.copy();
  expect(await written()).toBe('v1');
  await el.copy();
  expect(await written()).toBe('v2');
});

test('COPY-A01-F04: a sync function is called synchronously with an AbortSignal', async () => {
  const getValue = vi.fn((context: { signal: AbortSignal }) => {
    expect(context.signal.aborted).toBe(false);
    return 'sync';
  });
  const el = await add((e) => (e.getValue = getValue));
  native(el).click();
  expect(getValue).toHaveBeenCalledTimes(1);
  await vi.waitFor(async () => expect(await written()).toBe('sync'));
});

test('COPY-A01-F04: rejection and non-string results are reported', async () => {
  const el = await add((e) => {
    e.getValue = () => Promise.reject(new Error('boom'));
  });
  const result = fail(await el.copy());
  expect(result.reason).toBe('source');
  expect((result.error as Error).message).toBe('boom');
  el.getValue = () => {
    throw new Error('sync boom');
  };
  expect(fail(await el.copy()).reason).toBe('source');
  el.getValue = (() => 42) as unknown as () => string;
  expect(fail(await el.copy()).reason).toBe('invalid');
});

test('COPY-A01-F04: slow calls abort on timeout and double clicks run once', async () => {
  vi.useFakeTimers();
  try {
    let signal: AbortSignal | undefined;
    const getValue = vi.fn((context: { signal: AbortSignal }) => {
      signal = context.signal;
      return new Promise<string>(() => {});
    });
    const el = await add((e) => {
      e.getValue = getValue;
      e.timeout = 50;
    });
    const errors: string[] = [];
    el.addEventListener('war-copy-error', (e) =>
      errors.push((e as CustomEvent<WarCopyErrorDetail>).detail.reason),
    );
    native(el).click();
    native(el).click();
    const done = el.copy();
    await vi.advanceTimersByTimeAsync(60);
    expect(fail(await done).reason).toBe('timeout');
    expect(getValue).toHaveBeenCalledTimes(1);
    expect(clipboard.write).toHaveBeenCalledTimes(1);
    expect(signal?.aborted).toBe(true);
    expect(errors).toEqual(['timeout']);
  } finally {
    vi.useRealTimers();
  }
});

test('COPY-A01-F04: removing the button aborts a pending function', async () => {
  let signal: AbortSignal | undefined;
  const el = await add((e) => {
    e.getValue = ({ signal: s }) => {
      signal = s;
      return new Promise<string>(() => {});
    };
  });
  void el.copy();
  el.remove();
  expect(signal?.aborted).toBe(true);
});

test('COPY-A01-F04: an async transform keeps the gesture through a promise item', async () => {
  const el = await add((e) => {
    e.value = 'abc';
    e.transform = (text) => Promise.resolve(text.toUpperCase());
  });
  native(el).click();
  expect(clipboard.write).toHaveBeenCalledTimes(1);
  await vi.waitFor(async () => expect(await written()).toBe('ABC'));
});

// ---- F05 ------------------------------------------------------------

async function htmlOf(): Promise<string> {
  return written('text/html');
}

async function rich(
  html: string,
  setup: (e: WarCopyButton) => void = () => {},
) {
  const el = await add((e) => {
    e.format = 'html';
    e.html = html;
    setup(e);
  });
  const result = await el.copy();
  return { el, result, html: await htmlOf() };
}

test('COPY-A01-F05: writes html and a plain-text fallback with a ClipboardItem', async () => {
  const { result, html } = await rich('<p>Hello <b>world</b></p>');
  expect(result).toMatchObject({
    ok: true,
    degraded: false,
    text: 'Hello world',
  });
  expect(html).toBe('<p>Hello <b>world</b></p>');
  const item = clipboard.write.mock.calls[0]![0][0] as unknown as FakeItem;
  expect(Object.keys(item.items).sort()).toEqual(['text/html', 'text/plain']);
  expect(await written()).toBe('Hello world');
});

test('COPY-A01-F05: html from an element is read, never inserted into the page', async () => {
  const host = field('<div id="r"><em>rich</em></div>');
  const el = await add((e) => {
    e.format = 'html';
    e.for = '#r';
  });
  const before = host.innerHTML;
  await el.copy();
  expect(host.innerHTML).toBe(before);
  expect(document.body.querySelectorAll('em')).toHaveLength(1);
  expect(await htmlOf()).toBe('<em>rich</em>');
});

test('COPY-A01-F05: the allow-list drops active content together with its content', async () => {
  const { html } = await rich(
    '<script>x()</script><style>p{}</style><svg><a href="javascript:1">s</a></svg>' +
      '<math>m</math><form><input value="v"><button>b</button></form><iframe src="//x"></iframe>' +
      '<video src="a.mp4"></video><object data="x"></object><b>ok</b>',
  );
  expect(html).toBe('<b>ok</b>');
});

test('COPY-A01-F05: only allow-listed attributes and safe link schemes survive', async () => {
  const { html } = await rich(
    '<p style="color:red" onclick="x()" class="c" id="i" title="t" lang="en" dir="rtl" data-x="1">a</p>' +
      '<a href="https://a.test/x" target="_blank" onmouseover="y()">ok</a>' +
      '<a href=" java\nscript:alert(1)">bad</a><a href="data:text/html,x">bad2</a>' +
      '<a href="mailto:a@b.c">m</a><a href="tel:123">t</a><a href="/rel">r</a>' +
      '<table><tr><td colspan="2" rowspan="x" style="x">c</td></tr></table>',
  );
  expect(html).toBe(
    '<p title="t" lang="en" dir="rtl">a</p>' +
      '<a href="https://a.test/x">ok</a><a>bad</a><a>bad2</a>' +
      '<a href="mailto:a@b.c">m</a><a href="tel:123">t</a><a href="/rel">r</a>' +
      '<table><tbody><tr><td colspan="2">c</td></tr></tbody></table>',
  );
});

test('COPY-A01-F05: comments, including Office conditional comments, are removed', async () => {
  const { html } = await rich(
    '<p>a<!-- hidden --></p><!--[if gte mso 9]><xml>x</xml><![endif]--><p>b</p>',
  );
  expect(html).toBe('<p>a</p><p>b</p>');
});

test('COPY-A01-F05: images keep only http(s) same-origin or raster data urls', async () => {
  const origin = document.location.origin;
  const png = 'data:image/png;base64,AAAA';
  const { html } = await rich(
    `<img src="${png}" alt="d" onerror="x()"><img src="data:image/svg+xml,<svg/>" alt="svg">` +
      `<img src="${origin}/a.png" alt="same"><img src="/rel.png" alt="rel">` +
      '<img src="https://evil.test/p.png" alt="remote"><img src="javascript:1" alt="js">',
  );
  expect(html).toBe(
    `<img src="${png}" alt="d">svg<img src="${origin}/a.png" alt="same">` +
      '<img src="/rel.png" alt="rel">remotejs',
  );
});

test('COPY-A01-F05: remote-images keeps cross-origin http(s) images', async () => {
  const { html } = await rich(
    '<img src="https://cdn.test/p.png" alt="r">',
    (e) => {
      e.remoteImages = true;
    },
  );
  expect(html).toBe('<img src="https://cdn.test/p.png" alt="r">');
});

test('COPY-A01-F05: no-sanitize passes trusted html through unchanged', async () => {
  const { html } = await rich(
    '<p style="x">a</p>',
    (e) => (e.noSanitize = true),
  );
  expect(html).toBe('<p style="x">a</p>');
});

test('COPY-A01-F05: unsupported rich clipboard degrades to plain text', async () => {
  vi.stubGlobal('ClipboardItem', undefined);
  const el = await add((e) => {
    e.format = 'html';
    e.html = '<p>plain <i>me</i></p>';
  });
  const result = await el.copy();
  expect(result).toMatchObject({ ok: true, degraded: true });
  expect(clipboard.writeText).toHaveBeenCalledWith('plain me');
});

test('COPY-A01-F05: large html is rejected and an unknown format is text', async () => {
  const el = await add((e) => {
    e.format = 'html';
    e.html = '<p>' + 'a'.repeat(50) + '</p>';
    e.maxLength = 20;
  });
  expect(fail(await el.copy()).reason).toBe('too-large');
  (el as unknown as Record<string, unknown>).format = 'bogus';
  await el.updateComplete;
  expect(el.format).toBe('text');
});

// ---- F06 ------------------------------------------------------------

const png = () => new Blob(['x'], { type: 'image/png' });

test('COPY-A01-F06: copies a png blob through ClipboardItem', async () => {
  const blob = png();
  const el = await add((e) => {
    e.format = 'image';
    e.image = blob;
  });
  native(el).click();
  expect(clipboard.write).toHaveBeenCalledTimes(1);
  const item = clipboard.write.mock.calls[0]![0][0] as unknown as FakeItem;
  expect(Object.keys(item.items)).toEqual(['image/png']);
  expect(await item.items['image/png']).toBe(blob);
});

test('COPY-A01-F06: a canvas is rendered to image/png', async () => {
  const host = field('<canvas id="c"></canvas>');
  const canvas = host.querySelector('canvas')!;
  const toBlob = vi.fn((cb: BlobCallback, type?: string) =>
    cb(new Blob(['png'], { type })),
  );
  canvas.toBlob = toBlob;
  const el = await add((e) => {
    e.format = 'image';
    e.image = '#c';
  });
  expect((await el.copy()).ok).toBe(true);
  expect(toBlob.mock.calls[0]![1]).toBe('image/png');
  const item = clipboard.write.mock.calls[0]![0][0] as unknown as FakeItem;
  expect((await item.items['image/png'])!.type).toBe('image/png');
});

test('COPY-A01-F06: only image/png blobs are accepted', async () => {
  const el = await add((e) => {
    e.format = 'image';
    e.image = new Blob(['<svg/>'], { type: 'image/svg+xml' });
  });
  expect(fail(await el.copy()).reason).toBe('invalid');
  el.image = new Blob(['x']);
  expect(fail(await el.copy()).reason).toBe('invalid');
});

test('COPY-A01-F06: unsupported clipboard falls back to the text value, else errors', async () => {
  vi.stubGlobal('ClipboardItem', undefined);
  const el = await add((e) => {
    e.format = 'image';
    e.image = png();
    e.value = 'alt text';
  });
  expect(await el.copy()).toMatchObject({ ok: true, degraded: true });
  expect(clipboard.writeText).toHaveBeenCalledWith('alt text');
  el.value = '';
  el.noFallback = true;
  expect(fail(await el.copy()).reason).toBe('unsupported');
});

test('COPY-A01-F06: missing, empty, oversized or invalid images fail safely', async () => {
  const el = await add((e) => (e.format = 'image'));
  expect(fail(await el.copy()).reason).toBe('missing-target');
  el.image = new Blob([], { type: 'image/png' });
  expect(fail(await el.copy()).reason).toBe('empty');
  el.image = new Blob(['12345'], { type: 'image/png' });
  el.maxBytes = 2;
  expect(fail(await el.copy()).reason).toBe('too-large');
  field('<p id="p"></p>');
  el.image = '#p';
  expect(fail(await el.copy()).reason).toBe('invalid');
});

test('COPY-A01-F06: max-bytes is separate from max-length', async () => {
  const el = await add((e) => {
    e.format = 'image';
    e.image = new Blob(['12345'], { type: 'image/png' });
    e.maxLength = 2;
  });
  expect((await el.copy()).ok).toBe(true);
});

test('COPY-A01-F06: a clipboard permission error is reported as denied', async () => {
  clipboard.write.mockRejectedValue(
    Object.assign(new Error('x'), { name: 'NotAllowedError' }),
  );
  const el = await add((e) => {
    e.format = 'image';
    e.image = png();
    e.noFallback = true;
  });
  expect(fail(await el.copy()).reason).toBe('denied');
});

// ---- F07 ------------------------------------------------------------

test('COPY-A01-F07: copies a table as tab-separated text', async () => {
  field(
    '<table id="t"><tr><th>Name</th><th>Qty</th></tr><tr><td>Tea</td><td>2</td></tr></table>',
  );
  const el = await add((e) => {
    e.format = 'tsv';
    e.for = '#t';
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('Name\tQty\nTea\t2');
});

test('COPY-A01-F07: csv quotes cells and the delimiter is configurable', async () => {
  const el = await add((e) => {
    e.format = 'csv';
    e.rows = [
      ['a,b', 'say "hi"', 'line\nbreak'],
      ['plain', '', null],
    ];
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith(
    '"a,b","say ""hi""","line\nbreak"\nplain,,',
  );
  el.delimiter = ';';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith(
    'a,b;"say ""hi""";"line\nbreak"\nplain;;',
  );
});

test('COPY-A01-F07: lists become one column and empty rows are reported', async () => {
  field('<ul id="l"><li>one</li><li>two</li></ul>');
  const el = await add((e) => {
    e.format = 'tsv';
    e.for = '#l';
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('one\ntwo');
  el.for = null;
  el.rows = [];
  expect(fail(await el.copy()).reason).toBe('empty');
});

test('COPY-A01-F07: tsv replaces tabs and line breaks inside cells with spaces', async () => {
  const el = await add((e) => {
    e.format = 'tsv';
    e.rows = [['a\tb\r\nc', 'd']];
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('a b  c\td');
});

test('COPY-A01-F07: formula-like cells are neutralised in rows, tables and lists', async () => {
  const el = await add((e) => {
    e.format = 'csv';
    e.rows = [['=1+1', ' +SUM(A1)', '-2', '@x', '\tcmd', '\uFF1Dfull', 'safe']];
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith(
    "'=1+1,' +SUM(A1),'-2,'@x,'\tcmd,'\uFF1Dfull,safe",
  );
  field(
    '<table id="t"><tr><td>=HYPERLINK("x")</td><td>ok</td></tr></table><ul id="l"><li>@a</li></ul>',
  );
  el.rows = undefined;
  el.format = 'tsv';
  el.for = '#t';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('\'=HYPERLINK("x")\tok');
  el.for = '#l';
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith("'@a");
});

test('COPY-A01-F07: no-formula-guard copies cells verbatim', async () => {
  const el = await add((e) => {
    e.format = 'csv';
    e.noFormulaGuard = true;
    e.rows = [['=1+1', '-2']];
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('=1+1,-2');
});

// ---- F08 ------------------------------------------------------------

test('COPY-A01-F08: strips prompts and trims code', async () => {
  field('<pre id="c"><code>\n$ npm install  \n$ npm test\n\n</code></pre>');
  const el = await add((e) => {
    e.for = '#c';
    e.strip = '$ ';
    e.trim = true;
    e.language = 'bash';
  });
  const result = await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('npm install\nnpm test');
  expect(result).toMatchObject({ ok: true, language: 'bash' });
});

test('COPY-A01-F08: without strip or trim the code is copied verbatim', async () => {
  const code = '  $ a  \n\tb\n';
  const el = await add((e) => (e.value = code));
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith(code);
});

test('COPY-A01-F08: long code and CRLF are handled', async () => {
  const lines = Array.from({ length: 5000 }, (_, i) => `> line ${i}`);
  const el = await add((e) => {
    e.value = lines.join('\r\n');
    e.strip = '> ';
  });
  await el.copy();
  const copied = clipboard.writeText.mock.calls[0]![0];
  expect(copied.startsWith('line 0\nline 1')).toBe(true);
  expect(copied.split('\n')).toHaveLength(5000);
});

// ---- F09 ------------------------------------------------------------

test('COPY-A01-F09: joins values with newline by default', async () => {
  const el = await add((e) => (e.values = ['a', 'b', 'c']));
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('a\nb\nc');
});

test('COPY-A01-F09: custom separator, duplicates and unique', async () => {
  const el = await add((e) => {
    e.values = ['a', 'b', 'a', null, 3];
    e.separator = ', ';
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('a, b, a, 3');
  el.unique = true;
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('a, b, 3');
});

test('COPY-A01-F09: empty lists are reported and huge lists are limited', async () => {
  const el = await add((e) => (e.values = []));
  expect(fail(await el.copy()).reason).toBe('empty');
  el.values = Array.from({ length: 100 }, () => 'item');
  el.maxLength = 50;
  expect(fail(await el.copy()).reason).toBe('too-large');
});

// ---- F10 ------------------------------------------------------------

test('COPY-A01-F10: copies the current page url', async () => {
  const el = await add((e) => (e.currentUrl = true));
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith(document.location.href);
});

test('COPY-A01-F10: resolves relative urls, merges params and removes sensitive ones', async () => {
  const el = await add((e) => {
    e.url = '/docs?token=secret&a=1#intro';
    e.params = { utm: 'x y' };
    e.removeParams = 'token, session';
  });
  await el.copy();
  const copied = new URL(clipboard.writeText.mock.calls[0]![0]);
  expect(copied.pathname).toBe('/docs');
  expect(copied.searchParams.get('token')).toBeNull();
  expect(copied.searchParams.get('a')).toBe('1');
  expect(copied.searchParams.get('utm')).toBe('x y');
  expect(copied.search).toContain('utm=x+y');
  expect(copied.hash).toBe('');
});

test('COPY-A01-F10: the hash is dropped by default and kept with keep-hash', async () => {
  const el = await add((e) => {
    e.url = 'https://user:pw@example.com/p#frag';
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith('https://example.com/p');
  el.keepHash = true;
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith(
    'https://example.com/p#frag',
  );
});

test('COPY-A01-F10: current-url strips the hash by default', async () => {
  window.history.replaceState(null, '', '/page?secret=1#access_token=abc');
  const el = await add((e) => {
    e.currentUrl = true;
    e.removeParams = 'secret';
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith(
    `${document.location.origin}/page`,
  );
  el.keepHash = true;
  await el.copy();
  expect(clipboard.writeText).toHaveBeenLastCalledWith(
    `${document.location.origin}/page#access_token=abc`,
  );
  window.history.replaceState(null, '', '/');
});

test('COPY-A01-F10: non-http urls are rejected', async () => {
  const el = await add((e) => (e.url = 'javascript:alert(1)'));
  expect(fail(await el.copy()).reason).toBe('invalid');
  el.url = 'http://[bad';
  expect(fail(await el.copy()).reason).toBe('invalid');
});

// ---- F11 ------------------------------------------------------------

test('COPY-A01-F11: applies a transform before copying and exposes it in war-copy', async () => {
  const el = await add((e) => {
    e.value = '4111111111111111';
    e.transform = (text) =>
      text.slice(0, -4).replace(/\d/g, '*') + text.slice(-4);
  });
  const seen = vi.fn<(text: string) => void>();
  el.addEventListener('war-copy', (e) => {
    seen((e as CustomEvent<{ text: string }>).detail.text);
  });
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('************1111');
  expect(seen).toHaveBeenCalledWith('************1111');
});

test('COPY-A01-F11: a throwing or non-string transform is reported', async () => {
  const el = await add((e) => {
    e.value = 'a';
    e.transform = () => {
      throw new Error('bad');
    };
  });
  expect(fail(await el.copy()).reason).toBe('transform');
  el.transform = (() => 1) as unknown as (t: string) => string;
  expect(fail(await el.copy()).reason).toBe('transform');
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

test('COPY-A01-F11: empty and large transform results are checked', async () => {
  const el = await add((e) => {
    e.value = 'abc';
    e.transform = () => '';
  });
  expect(fail(await el.copy()).reason).toBe('empty');
  el.transform = (t) => t.repeat(10);
  el.maxLength = 10;
  expect(fail(await el.copy()).reason).toBe('too-large');
});

// ---- F12 ------------------------------------------------------------

function select(node: Node): void {
  const range = document.createRange();
  range.selectNodeContents(node);
  const selection = window.getSelection()!;
  selection.removeAllRanges();
  selection.addRange(range);
}

test('COPY-A01-F12: copies the selected text inside the container', async () => {
  const host = field(
    '<div id="box"><p id="p">pick me</p></div><p id="out">outside</p>',
  );
  const el = await add((e) => {
    e.copySelection = true;
    e.for = '#box';
  });
  select(host.querySelector('#p')!);
  const result = await el.copy();
  expect(result).toMatchObject({ ok: true, source: 'selection' });
  expect(clipboard.writeText).toHaveBeenCalledWith('pick me');
});

test('COPY-A01-F12: an empty selection or one outside the container is reported', async () => {
  const host = field('<div id="box">a</div><p id="out">outside</p>');
  const el = await add((e) => {
    e.copySelection = true;
    e.for = '#box';
  });
  expect(fail(await el.copy()).reason).toBe('empty');
  select(host.querySelector('#out')!);
  expect(fail(await el.copy()).reason).toBe('empty');
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

test('COPY-A01-F12: without a target the whole-document selection is used', async () => {
  const host = field('<p id="p">anywhere</p>');
  const el = await add((e) => (e.copySelection = true));
  select(host.querySelector('#p')!);
  await el.copy();
  expect(clipboard.writeText).toHaveBeenCalledWith('anywhere');
});

test('COPY-A01-F12: a cross-origin iframe selection is reported as denied', async () => {
  const frame = document.createElement('iframe');
  document.body.append(frame);
  Object.defineProperty(frame, 'contentWindow', {
    get() {
      throw new DOMException('blocked', 'SecurityError');
    },
  });
  const el = await add((e) => {
    e.copySelection = true;
    e.for = frame;
  });
  expect(fail(await el.copy()).reason).toBe('denied');
});
