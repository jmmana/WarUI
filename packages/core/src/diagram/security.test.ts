import { expect, test } from 'vitest';
import {
  DIAGRAM_SECURITY_PROFILES,
  DiagramSecurityError,
  diagramAtomic,
  diagramBudgetedRun,
  diagramCheckFile,
  diagramCheckLimits,
  diagramCheckPaste,
  diagramCheckXml,
  diagramCspReport,
  diagramDetectHostile,
  diagramEscapeText,
  diagramEvalCondition,
  diagramEvalPath,
  diagramFuzzInputs,
  diagramImportDocument,
  diagramResourceAllowed,
  diagramSafeParse,
  diagramSafeRender,
  diagramSafeUrl,
  diagramSanitizeForExport,
  diagramSanitizeMarkup,
  diagramSanitizeSvg,
  diagramTrustedTypesPolicy,
  diagramValidateDocument,
} from './security.js';

test('text, html, urls, svg', () => {
  expect(diagramEscapeText('<b>"x"</b>')).toBe(
    '&lt;b&gt;&quot;x&quot;&lt;/b&gt;',
  );
  expect(
    diagramSanitizeMarkup(
      '<b>hi</b><script>x()</script><img src=x onerror=y><a href="javascript:alert(1)">l</a><a href="https://ok.test">ok</a>',
    ),
  ).toBe(
    '<b>hi</b>x()<a>l</a><a href="https://ok.test" rel="noopener noreferrer">ok</a>',
  );
  expect(
    diagramSanitizeMarkup('<b>x</b>', { extra: (h) => h.toUpperCase() }),
  ).toBe('<B>X</B>');
  expect([
    diagramSafeUrl('https://a.b'),
    diagramSafeUrl('JaVa\tscript:x'),
    diagramSafeUrl('/rel/path'),
    diagramSafeUrl('data:text/html,x'),
    diagramSafeUrl('mailto:a@b.c', ['https']),
  ]).toEqual([true, false, true, false, false]);
  const svg = diagramSanitizeSvg(
    '<svg viewBox="0 0 1 1" onload="x()"><script>x()</script><path d="M0 0" fill="url(#a)" stroke="x"/><a href="x"><rect width="1"/></a></svg>',
  );
  expect(svg).not.toMatch(/script|onload|url\(|<a/);
  expect(svg).toContain('<path d="M0 0" stroke="x"/>');
});
test('csp, trusted types, json, schema, xml', () => {
  expect(diagramCspReport().ok).toBe(true);
  expect(diagramCspReport(true, true).violations).toEqual([
    'eval',
    'inline-style',
  ]);
  expect(diagramTrustedTypesPolicy(undefined).mode).toBe('sanitize-only');
  let name = '';
  expect(
    diagramTrustedTypesPolicy({
      createPolicy: (n) => {
        name = n;
        return {};
      },
    }).mode,
  ).toBe('trusted-types');
  expect(name).toBe('warui-diagram');
  const parsed = diagramSafeParse('{"a":{"__proto__":{"x":1},"b":2}}') as {
    a: Record<string, unknown>;
  };
  expect(Object.keys(parsed.a)).toEqual(['b']);
  expect(() => diagramSafeParse('[[[[1]]]]', 2)).toThrow(DiagramSecurityError);
  expect(
    diagramValidateDocument({
      version: 1,
      nodes: [{ id: 'a', x: 0, y: 0 }],
      edges: [],
    }),
  ).toEqual([]);
  expect(
    diagramValidateDocument({ nodes: [{ id: 1 }] }).map((e) => e.code),
  ).toEqual(['schema.version', 'schema.node', 'schema.edges']);
  expect(diagramValidateDocument(null)[0]!.code).toBe('schema');
  expect(diagramCheckXml('<!DOCTYPE x [<!ENTITY a "b">]><x/>')!.code).toBe(
    'xml.dtd',
  );
  expect(diagramCheckXml('<x>&evil;</x>')!.code).toBe('xml.entity');
  expect(diagramCheckXml('<x>&amp;</x>')).toBeNull();
});
test('limits, paths, import, render, budget', () => {
  const l = {
    ...DIAGRAM_SECURITY_PROFILES.strict.limits,
    maxNodes: 2,
    maxDepth: 1,
    maxPortsPerNode: 1,
    maxStringBytes: 5,
  };
  const doc = {
    nodes: [
      { id: 'a' },
      { id: 'b', parentId: 'a', ports: [1, 2], text: 'too long text' },
      { id: 'c', parentId: 'b' },
    ],
    edges: [],
  };
  expect(
    diagramCheckLimits(doc, 10, l)
      .map((e) => e.code)
      .sort(),
  ).toEqual(['limit.depth', 'limit.nodes', 'limit.ports', 'limit.string']);
  expect(diagramCheckLimits({ nodes: [] }, 2_000_000, l)[0]!.code).toBe(
    'limit.bytes',
  );
  expect(diagramEvalPath({ a: { b: 3 } }, 'a.b')).toBe(3);
  expect(diagramEvalPath({}, '__proto__.x')).toBeUndefined();
  expect([
    diagramEvalCondition({ n: { cpu: 90 } }, 'n.cpu > 80'),
    diagramEvalCondition({ s: 'ok' }, "s == 'ok'"),
    diagramEvalCondition({}, 'alert(1)'),
  ]).toEqual([true, true, false]);
  const d = {
    nodes: [
      { id: 'a', x: 0, y: 0 },
      { id: 'b', x: 'bad' },
    ],
    edges: [
      { from: 'a', to: 'b' },
      { from: 'a', to: 'a' },
    ],
  };
  expect(diagramImportDocument(d, 'lenient')).toMatchObject({
    ok: true,
    skipped: ['nodes[1]', 'edges[0]'],
  });
  expect(diagramImportDocument(d, 'strict').ok).toBe(false);
  const errs: unknown[] = [];
  expect(
    diagramSafeRender(
      () => {
        throw new Error('x');
      },
      'placeholder',
      (e) => errs.push(e),
    ),
  ).toBe('placeholder');
  expect(errs).toHaveLength(1);
  let t = 0;
  expect(
    diagramBudgetedRun(
      [
        () => {
          t += 10;
          return 1;
        },
        () => 2,
        () => 3,
      ],
      5,
      () => t,
    ),
  ).toMatchObject({ complete: false, remaining: 2 });
  expect(diagramBudgetedRun([() => 1], 5, () => 0).complete).toBe(true);
});
test('paste, files, export, atomic, resources, hostile, fuzz', () => {
  expect(diagramCheckPaste('html', '<script>x</script><b>y</b>')).toEqual({
    ok: true,
    value: 'x<b>y</b>',
  });
  expect(diagramCheckPaste('text', 'x'.repeat(2_000_000), 'strict').ok).toBe(
    false,
  );
  expect(
    diagramCheckFile({
      name: 'a.png',
      type: 'image/png',
      bytes: [0x89, 0x50, 0x4e, 0x47],
    }),
  ).toEqual({ ok: true, reason: '' });
  expect(
    diagramCheckFile({ name: 'a.png', type: 'image/png', bytes: [1, 2, 3] })
      .reason,
  ).toBe('signature');
  expect(diagramCheckFile({ name: 'a.exe', type: '', bytes: [] }).reason).toBe(
    'extension',
  );
  expect(
    diagramCheckFile({ name: 'a.json', type: 'text/html', bytes: [] }).reason,
  ).toBe('mime');
  expect(diagramSanitizeForExport(['<x>'])).toEqual(['&lt;x&gt;']);
  expect(
    diagramAtomic<number>(1, [
      (s) => s + 1,
      () => {
        throw new Error('x');
      },
    ]),
  ).toEqual({ ok: false, state: 1, failedAt: 1 });
  expect(diagramAtomic<number>(1, [(s) => s + 1]).state).toBe(2);
  expect([
    diagramResourceAllowed('img/a.png'),
    diagramResourceAllowed('https://x.test/a.png'),
    diagramResourceAllowed('https://x.test/a.png', {
      allowRemote: true,
      allowList: ['x.test'],
    }),
    diagramResourceAllowed('https://y.test/a.png', {
      allowRemote: true,
      allowList: ['x.test'],
    }),
  ]).toEqual([true, false, true, false]);
  expect(
    diagramDetectHostile(
      [{ id: 'a', parentId: 'b' }, { id: 'b', parentId: 'a' }, { id: 'a' }],
      [
        { from: 'a', to: 'zz' },
        { from: 'a', to: 'a' },
      ],
    ),
  ).toEqual([
    'duplicate-id:a',
    'dangling-edge:0',
    'self-loop:1',
    'parent-cycle:a',
  ]);
  expect(diagramFuzzInputs(3, 4)).toEqual(diagramFuzzInputs(3, 4));
  expect(diagramFuzzInputs(3, 4)).toHaveLength(4);
  for (const f of diagramFuzzInputs(9, 30)) {
    expect(() => diagramSanitizeMarkup(f)).not.toThrow();
    expect(() => diagramSanitizeSvg(f)).not.toThrow();
  }
});
