import { afterEach, expect, it, vi } from 'vitest';
import { createClipboardPaste } from './clipboard-paste.js';
import { createGrid } from './create-grid.js';
import { renderGridImage } from './image-column.js';
import { renderGridLink } from './link-column.js';
import { createGridPatternFilter } from './pattern-filter.js';
import { sanitizeGridImport } from './safe-import.js';
import {
  createGridSecurityEvents,
  gridSecurityEventTypes,
  type GridSecurityEvent,
} from './security-events.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';
import {
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
} from './trusted-cell-html.js';

afterEach(() => vi.restoreAllMocks());

function collect(options: Parameters<typeof createGridSecurityEvents>[0] = {}) {
  const seen: GridSecurityEvent[] = [];
  const events = createGridSecurityEvents({
    ...options,
    onSecurityEvent: (e) => seen.push(e),
  });
  return { events, seen };
}

it('AC1: emits typed, frozen events with a stable type enum', () => {
  expect(Object.isFrozen(gridSecurityEventTypes)).toBe(true);
  expect(gridSecurityEventTypes).toContain('url-blocked');
  expect(gridSecurityEventTypes).toContain('sensitive-reveal');
  const { events, seen } = collect();
  events.emit('sensitive-reveal', { columnId: 'ssn', nested: { a: ['x'] } });
  const [e] = seen;
  expect(e?.type).toBe('sensitive-reveal');
  expect(e?.severity).toBe('warning');
  expect(e?.sequence).toBe(1);
  expect(Object.isFrozen(e)).toBe(true);
  expect(Object.isFrozen(e?.detail)).toBe(true);
  expect(() => events.emit('nope' as never)).toThrow(TypeError);
});

it('AC1: bridge calls the app handler unchanged and emits the unified event', () => {
  const { events, seen } = collect();
  const app = vi.fn();
  const handler = events.bridge('filter-rejected', app);
  handler({ code: 'x' });
  expect(app).toHaveBeenCalledWith({ code: 'x' });
  expect(seen.map((e) => e.type)).toEqual(['filter-rejected']);
  const throwing = events.bridge('filter-rejected', () => {
    throw new Error('app');
  });
  expect(() => throwing({})).toThrow('app');
  expect(seen).toHaveLength(2);
});

it('AC1: real F12 pattern filter emits filter-rejected', () => {
  const { events, seen } = collect();
  const filter = createGridPatternFilter({
    mode: 'regex',
    onFilterRejected: events.bridge('filter-rejected'),
  });
  expect(filter.compile('(a+)+$').ok).toBe(false);
  expect(seen).toHaveLength(1);
  expect(seen[0]?.type).toBe('filter-rejected');
  expect(seen[0]?.detail.code).toBe('nested-quantifier');
});

it('AC1: real F07 link column emits url-blocked', () => {
  const { events, seen } = collect();
  renderGridLink(
    document.createElement('td'),
    'javascript:alert(1)',
    undefined,
    {
      onUrlBlocked: events.bridge('url-blocked'),
    },
  );
  expect(seen).toHaveLength(1);
  expect(seen[0]?.type).toBe('url-blocked');
  expect(JSON.stringify(seen[0]?.detail)).not.toContain('alert');
});

it('AC1: real F09 image column emits image-blocked', () => {
  const { events, seen } = collect();
  renderGridImage(document.createElement('td'), 'javascript:alert(1)', {
    alt: 'x',
    onImageBlocked: events.bridge('image-blocked'),
  });
  expect(seen).toHaveLength(1);
  expect(seen[0]?.type).toBe('image-blocked');
});

it('AC1: real F10 export guard emits export-guarded without the row', () => {
  const { events, seen } = collect();
  protectSpreadsheetValue(
    '=HYPERLINK("http://x","y")',
    { onExportCellGuarded: events.bridge('export-guarded') },
    { row: { secret: 'row-secret' }, columnId: 'link', format: 'csv' },
  );
  expect(seen).toHaveLength(1);
  expect(seen[0]?.type).toBe('export-guarded');
  expect(seen[0]?.detail.columnId).toBe('link');
  expect(seen[0]?.detail).not.toHaveProperty('row');
});

it('AC1: real F03 sanitizer emits html-sanitized only when it removed something', () => {
  const { events, seen } = collect();
  const render = createGridHtmlRenderer({
    sanitizer: createGridHtmlSanitizer(),
    onSanitized: events.bridge('html-sanitized', undefined, {
      when: (r: { removedNodes: number; removedAttributes: number }) =>
        r.removedNodes + r.removedAttributes > 0,
    }),
  });
  render(document.createElement('td'), '<b>ok</b>', 'html');
  expect(seen).toHaveLength(0);
  render(
    document.createElement('td'),
    '<b onclick="x()">ok</b><script>1</script>',
    'html',
  );
  expect(seen).toHaveLength(1);
  expect(seen[0]?.type).toBe('html-sanitized');
  expect(seen[0]?.severity).toBe('info');
  expect(Number(seen[0]?.detail.removedNodes)).toBeGreaterThan(0);
});

it('AC1: real F11 clipboard paste emits paste-rejected', () => {
  const { events, seen } = collect();
  const api = createGrid({
    rows: [{ id: 1, a: 'x' }],
    getRowId: (r) => r.id,
    columns: [{ id: 'a', field: 'a' }],
  });
  const paste = createClipboardPaste(api, {
    maxPasteCells: 1,
    setValue: () => undefined,
    onPasteRejected: events.bridge('paste-rejected'),
  });
  paste.paste({ text: 'a\tb\tc' }, { rowIndex: 0, columnIndex: 0 });
  expect(seen).toHaveLength(1);
  expect(seen[0]?.type).toBe('paste-rejected');
  expect(seen[0]?.detail.code).toBe('too-many-cells');
});

it('AC1: real F15 import emits import-rejected', () => {
  const { events, seen } = collect();
  sanitizeGridImport('{not json', {
    onImportRejected: events.bridge('import-rejected'),
  });
  expect(seen).toHaveLength(1);
  expect(seen[0]?.type).toBe('import-rejected');
  expect(seen[0]?.detail.code).toBe('invalid-json');
});

it('AC2: redactValues defaults to true and replaces strings by length and hash', () => {
  const { events, seen } = collect();
  events.emit('url-blocked', {
    value: 'secret-token',
    reason: 'scheme',
    items: ['a', ['bb']],
    count: 3,
  });
  const d = seen[0]?.detail as Record<string, unknown>;
  const v = d.value as { redacted: boolean; length: number; hash: string };
  expect([v.redacted, v.length]).toEqual([true, 12]);
  expect(v.hash).toMatch(/^[0-9a-f]{8}$/);
  expect(d.reason).toBe('scheme');
  expect(d.count).toBe(3);
  expect(JSON.stringify(d)).not.toContain('secret-token');
  const inner = ((d.items as unknown[])[1] as { length: number }[])[0];
  expect(inner?.length).toBe(2);
  // equal values correlate
  events.emit('url-blocked', { value: 'secret-token' });
  expect((seen[1]?.detail.value as { hash: string }).hash).toBe(
    (d.value as { hash: string }).hash,
  );
});

it('redaction can be disabled, or limited to length only', () => {
  const raw = collect({ redactValues: false });
  raw.events.emit('url-blocked', { value: 'plain' });
  expect(raw.seen[0]?.detail.value).toBe('plain');
  const noHash = collect({ hash: false });
  noHash.events.emit('url-blocked', { value: 'abc' });
  expect(noHash.seen[0]?.detail.value).toEqual({ redacted: true, length: 3 });
});

it('bounds the detail walk and drops non-plain values', () => {
  const { events, seen } = collect({ redactValues: false });
  let deep: Record<string, unknown> = { v: 'x' };
  for (let i = 0; i < 20; i++) deep = { n: deep };
  events.emit('query-rejected', {
    deep,
    big: Array.from({ length: 1000 }, (_, i) => i),
    fn: () => 1,
    date: new Date(),
  });
  const d = seen[0]?.detail as Record<string, unknown>;
  expect(JSON.stringify(d.deep)).toContain('[truncated]');
  expect((d.big as unknown[]).length).toBe(32);
  expect(d.fn).toBeUndefined();
  expect(d.date).toBe('[object]');
});

it('AC3: events are synchronous and cost under 1 ms each', () => {
  const seen: number[] = [];
  const events = createGridSecurityEvents({
    onSecurityEvent: (e) => seen.push(e.sequence),
    rateLimit: { maxEvents: 1_000_000 },
  });
  events.emit('url-blocked', { value: 'warm-up' });
  const start = performance.now();
  for (let i = 0; i < 2000; i++)
    events.emit('url-blocked', {
      value: `https://example.test/${i}`,
      reason: 'scheme',
    });
  const mean = (performance.now() - start) / 2000;
  expect(seen).toHaveLength(2001); // delivered before emit returned
  expect(mean).toBeLessThan(1);
});

it('AC4: emitting every event type makes no network request', () => {
  const fetchSpy = vi.fn();
  const open = vi
    .spyOn(XMLHttpRequest.prototype, 'open')
    .mockImplementation(() => undefined);
  const send = vi
    .spyOn(XMLHttpRequest.prototype, 'send')
    .mockImplementation(() => undefined);
  vi.stubGlobal('fetch', fetchSpy);
  const beacon = vi.fn();
  Object.defineProperty(navigator, 'sendBeacon', {
    value: beacon,
    configurable: true,
  });
  const ws = vi.fn();
  vi.stubGlobal('WebSocket', ws);
  const imgSrc = vi.fn();
  const descriptor = Object.getOwnPropertyDescriptor(
    HTMLImageElement.prototype,
    'src',
  );
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    set: imgSrc,
  });
  try {
    const { events, seen } = collect({ redactValues: false });
    for (const t of gridSecurityEventTypes)
      if (t !== 'rate-limited')
        events.emit(t, { value: 'https://evil.test/x.png' });
    events.flush();
    expect(seen).toHaveLength(gridSecurityEventTypes.length - 1);
  } finally {
    if (descriptor)
      Object.defineProperty(HTMLImageElement.prototype, 'src', descriptor);
  }
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
  expect(beacon).not.toHaveBeenCalled();
  expect(ws).not.toHaveBeenCalled();
  expect(imgSrc).not.toHaveBeenCalled();
});

it('edge: an event storm is rate limited with one summary event', () => {
  let t = 0;
  const { events, seen } = collect({
    rateLimit: { maxEvents: 3, windowMs: 1000 },
    now: () => t,
  });
  for (let i = 0; i < 10; i++) events.emit('url-blocked', { reason: 'x' });
  events.emit('paste-rejected', { code: 'c' });
  expect(seen).toHaveLength(3);
  t = 1500; // window rolls on the next emit
  events.emit('filter-rejected', { code: 'c' });
  const types = seen.map((e) => e.type);
  expect(types).toEqual([
    'url-blocked',
    'url-blocked',
    'url-blocked',
    'rate-limited',
    'filter-rejected',
  ]);
  expect(seen[3]?.detail).toMatchObject({
    suppressed: 8,
    byType: { 'url-blocked': 7, 'paste-rejected': 1 },
  });
});

it('edge: flush emits the pending summary once', () => {
  const { events, seen } = collect({ rateLimit: { maxEvents: 1 } });
  events.emit('url-blocked');
  events.emit('url-blocked');
  expect(events.flush()?.type).toBe('rate-limited');
  expect(events.flush()).toBeUndefined();
  expect(seen.map((e) => e.type)).toEqual(['url-blocked', 'rate-limited']);
});

it('edge: a throwing listener does not stop others or the caller', () => {
  const onListenerError = vi.fn();
  const events = createGridSecurityEvents({
    onListenerError,
    onSecurityEvent: () => {
      throw new Error('boom secret');
    },
  });
  const later = vi.fn();
  const off = events.subscribe(later);
  expect(() => events.emit('url-blocked')).not.toThrow();
  expect(later).toHaveBeenCalledTimes(1);
  expect(onListenerError).toHaveBeenCalledTimes(1);
  off();
  events.emit('url-blocked');
  expect(later).toHaveBeenCalledTimes(1);
});

it('edge: the default listener error handler never echoes values', () => {
  const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const events = createGridSecurityEvents({
    onSecurityEvent: () => {
      throw new Error('super-secret');
    },
  });
  events.emit('url-blocked', { value: 'super-secret' });
  expect(spy).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(spy.mock.calls)).not.toContain('super-secret');
});
