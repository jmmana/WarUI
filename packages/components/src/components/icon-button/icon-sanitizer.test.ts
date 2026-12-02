import { expect, test } from 'vitest';
import { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';

const html = (node: Element | null): string => node?.outerHTML ?? '';

test('ICON-A01-F02 keeps allow-listed shapes and drops scripts and handlers', () => {
  const node = sanitizeSvg(
    '<svg viewBox="0 0 24 24" onload="alert(1)"><path d="M0 0h4" onclick="x()" fill="currentColor"/><script>alert(1)</script></svg>',
  );
  const out = html(node);
  expect(out).toContain('viewBox="0 0 24 24"');
  expect(out).toContain('d="M0 0h4"');
  expect(out).toContain('fill="currentColor"');
  expect(out).not.toMatch(/script|onload|onclick|alert/i);
  expect(node?.getAttribute('aria-hidden')).toBe('true');
});

test('ICON-A01-F02 drops use, foreignObject, image, style, animation and links', () => {
  const out = html(
    sanitizeSvg(
      '<svg><circle r="2" style="fill:red" class="x"/><use href="https://evil.test/a.svg#x"/><foreignObject><div>hi</div></foreignObject><image href="x.png"/><set attributeName="href" to="javascript:1"/><a href="javascript:1"><path d="M0 0"/></a><style>*{x:y}</style></svg>',
    ),
  );
  expect(out).not.toMatch(
    /use|foreignObject|image|style|set|href|<a|class|div/i,
  );
  expect(out).toContain('<circle r="2">');
});

test('ICON-A01-F02 rejects javascript, data and external urls in attribute values', () => {
  const out = html(
    sanitizeSvg(
      '<svg><path d="M0 0" fill="url(https://evil.test/x)"/><path d="M1 1" stroke="java&#x09;script:alert(1)"/><path d="M2 2" fill="url(#g)"/><rect width="1" fill="data:text/html,x"/></svg>',
    ),
  );
  expect(out).not.toMatch(/evil|javascript|data:/i);
  expect(out).toContain('fill="url(#g)"');
});

test.each([
  ['empty', ''],
  ['whitespace', '   '],
  ['plain text', 'hello'],
  ['not svg', '<div><svg></svg></div>'],
  ['two roots', '<svg></svg><svg></svg>'],
  ['not a string', 42],
  ['too large', `<svg>${'<g/>'.repeat(6000)}</svg>`],
  ['too many nodes', `<svg>${'<g/>'.repeat(500)}</svg>`],
])('ICON-A01-F02 returns null for %s markup', (_name, value) => {
  expect(sanitizeSvg(value)).toBeNull();
});

test('ICON-A01-F02 never executes injected markup', () => {
  const calls: string[] = [];
  Object.assign(globalThis, { __pwned: (v: string) => calls.push(v) });
  sanitizeSvg(
    '<svg onload="__pwned(1)"><script>__pwned(2)</script><image href="x" onerror="__pwned(3)"/></svg>',
  );
  expect(calls).toEqual([]);
});

test('ICON-A01-F01 safeIconUrl allows only relative, http(s) and image data urls', () => {
  expect(safeIconUrl('/icons/a.svg')).toBe('/icons/a.svg');
  expect(safeIconUrl('  https://cdn.test/a.png ')).toBe(
    'https://cdn.test/a.png',
  );
  expect(safeIconUrl('data:image/png;base64,AAAA')).toBe(
    'data:image/png;base64,AAAA',
  );
  for (const bad of [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' java\tscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'data:application/javascript,1',
    'blob:https://x.test/1',
    'file:///etc/passwd',
    'vbscript:x',
    '',
    42,
  ]) {
    expect(safeIconUrl(bad)).toBeUndefined();
  }
});

test('ICON-A01-F11 safeHref allows web, mail and tel links only', () => {
  expect(safeHref('/home')).toBe('/home');
  expect(safeHref('mailto:a@b.test')).toBe('mailto:a@b.test');
  expect(safeHref('tel:+123')).toBe('tel:+123');
  expect(safeHref('javascript:alert(1)')).toBeUndefined();
  expect(safeHref('data:text/html,x')).toBeUndefined();
});
