import { expect, test } from 'vitest';
import {
  DiagramAutosave,
  DiagramFormatRegistry,
  DiagramImportReport,
  DiagramSerializerRegistry,
  diagramChunked,
  diagramExportBpmn,
  diagramExportRegion,
  diagramFontSubset,
  diagramFragment,
  diagramImportBpmn,
  diagramImportGraphml,
  diagramJpegOptions,
  diagramMigrate,
  diagramPageTemplate,
  diagramParseXml,
  diagramPasteFragment,
  diagramPdfPlacement,
  diagramPrintCss,
  diagramPrintPreview,
  diagramPrintTiles,
  diagramRasterSize,
  diagramRoundTrip,
  diagramRunExport,
  diagramSvgAccessibility,
} from './io.js';

test('round trip, migrations, serializers', () => {
  expect(diagramRoundTrip({ a: [1] }, (d) => d).identical).toBe(true);
  expect(diagramRoundTrip({ a: 1 }, () => ({ a: 2 })).identical).toBe(false);
  const m = diagramMigrate(
    { formatVersion: 1, x: 1 },
    { 1: (d) => ({ ...d, y: 2 }), 2: (d) => ({ ...d, z: 3 }) },
    3,
  );
  expect(m).toMatchObject({
    ok: true,
    applied: [1, 2],
    doc: { formatVersion: 3, y: 2, z: 3 },
  });
  expect(diagramMigrate({ formatVersion: 1 }, {}, 2)).toMatchObject({
    ok: false,
    error: 'no migration from 1',
  });
  expect(diagramMigrate({ formatVersion: 9 }, {}, 2)).toMatchObject({
    ok: false,
    error: 'newer-than-supported',
  });
  const s = new DiagramSerializerRegistry();
  const back = s.parse(
    s.stringify({ d: new Date(0), m: new Map([['k', 1]]) }),
  ) as { d: Date; m: Map<string, number> };
  expect(back.d.getTime()).toBe(0);
  expect(back.m.get('k')).toBe(1);
  s.register<{ n: number }>(
    'Pt',
    (v) =>
      typeof v === 'object' &&
      v !== null &&
      'n' in v &&
      Object.keys(v).length === 1,
    (v) => v.n,
    (j) => ({ n: j as number }),
  );
  expect(s.parse(s.stringify({ p: { n: 4 } }))).toEqual({ p: { n: 4 } });
  const json = diagramFragment(
    [{ id: 'a', x: 0, y: 0, width: 1, height: 1 }],
    [],
    ['a'],
  )!;
  expect(diagramPasteFragment(json, ['a'])!.nodes[0]!.id).not.toBe('a');
  expect(diagramFragment([], [], ['a'])).toBeNull();
});
test('autosave and recovery', () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  let fn: (() => void) | null = null,
    cleared = 0;
  const a = new DiagramAutosave({
    storage,
    set: (f) => {
      fn = f;
      return 1;
    },
    clear: () => cleared++,
    now: () => 100,
  });
  a.schedule(() => 'one');
  a.schedule(() => 'two');
  expect(cleared).toBe(1);
  fn!();
  expect(a.recover(50)).toEqual({ at: 100, data: 'two' });
  expect(a.recover(200)).toBeNull();
  a.discard();
  expect(a.recover(0)).toBeNull();
  store.set('warui-diagram-autosave', '{');
  expect(a.recover(0)).toBeNull();
});
test('raster, jpeg, region, pdf, fonts, css', () => {
  expect(diagramRasterSize(100, 50, { dpi: 192 })).toEqual({
    width: 200,
    height: 100,
    dpi: 192,
  });
  expect(diagramJpegOptions({})).toEqual({
    ok: false,
    error: 'background-required',
  });
  expect(diagramJpegOptions({ background: 'paper', quality: 5 })).toMatchObject(
    { ok: true, quality: 1 },
  );
  const b = (x: number) => ({ x, y: 0, width: 1, height: 1 });
  expect(
    diagramExportRegion('selection', {
      all: b(1),
      viewport: b(2),
      selection: b(3),
    }).x,
  ).toBe(3);
  expect(
    diagramExportRegion('selection', { all: b(1), viewport: b(2) }).x,
  ).toBe(1);
  const p = diagramPdfPlacement(
    { width: 1000, height: 500 },
    'A4',
    'landscape',
  );
  expect(p.page).toEqual({ width: 842, height: 595 });
  expect(p.overflow).toBe(false);
  expect(
    diagramPdfPlacement(
      { width: 1000, height: 500 },
      'A4',
      'portrait',
      'fixed',
      24,
      1,
    ).overflow,
  ).toBe(true);
  expect(
    diagramFontSubset([
      { fontFamily: 'X', text: 'abba' },
      { fontFamily: 'X', text: 'c' },
    ]),
  ).toEqual({ X: 'abc' });
  expect(diagramPrintCss()).toContain('@media print');
});
test('tiles, templates, preview, export lifecycle, chunks, a11y', async () => {
  const t = diagramPrintTiles(
    { x: 0, y: 0, width: 2000, height: 1000 },
    { width: 800, height: 600 },
    { overlap: 0 },
  );
  expect([t.cols, t.rows, t.tiles.length]).toEqual([3, 2, 6]);
  expect(
    diagramPrintTiles(
      { x: 0, y: 0, width: 2000, height: 1000 },
      { width: 800, height: 600 },
      { order: 'columns' },
    ).tiles[1],
  ).toMatchObject({ col: 1, row: 2 });
  expect(
    diagramPageTemplate('{title} {page}/{pages} {tile}', {
      page: 2,
      pages: 6,
      title: 'Map',
      tile: 'B1',
    }),
  ).toBe('Map 2/6 B1');
  expect(diagramPrintPreview(t.tiles, 99)).toMatchObject({
    page: 6,
    hasNext: false,
    hasPrev: true,
  });
  const log: string[] = [];
  expect(
    await diagramRunExport(() => Promise.resolve(5), {
      beforeExport: () => false,
    }),
  ).toBeNull();
  expect(
    await diagramRunExport(
      ({ progress }) => {
        progress(0.5);
        return Promise.resolve('x');
      },
      {
        onProgress: (p) => log.push(`p${p}`),
        afterExport: (r) => log.push(String(r.ok)),
      },
    ),
  ).toBe('x');
  expect(log).toEqual(['p0.5', 'true']);
  const ac = new AbortController();
  expect(
    await diagramRunExport(
      () => {
        ac.abort();
        return Promise.resolve(1);
      },
      { signal: ac.signal, afterExport: (r) => log.push(String(r.ok)) },
    ),
  ).toBeNull();
  expect(
    await diagramRunExport(() => Promise.reject(new Error('x'))),
  ).toBeNull();
  expect(
    await diagramChunked([1, 2, 3, 4, 5], 2, () => {}, { worker: true }),
  ).toEqual({ chunks: 3, mode: 'worker' });
  expect(
    diagramSvgAccessibility('A & B', 'd', [{ id: 'n1', label: 'Node' }]).head,
  ).toContain('A &amp; B');
});
test('format registry and report', () => {
  const r = new DiagramFormatRegistry();
  r.register({
    id: 'bpmn',
    mimes: ['application/xml'],
    extensions: ['bpmn'],
    sniff: (t) => t.includes('definitions'),
  });
  r.register({ id: 'json', mimes: ['application/json'], extensions: ['json'] });
  expect(r.detect({ name: 'a.BPMN' })).toBe('bpmn');
  expect(r.detect({ type: 'application/json' })).toBe('json');
  expect(r.detect({ text: '<definitions/>' })).toBe('bpmn');
  expect(r.detect({ name: 'x.zip' })).toBeNull();
  const rep = new DiagramImportReport().add('warning', 'w').add('repair', 'r');
  expect(rep.ok).toBe(true);
  expect(rep.summary).toEqual({ errors: 0, warnings: 1, repairs: 1 });
});
test('xml, bpmn, graphml', () => {
  expect(
    diagramParseXml('<a x="1"><b/><c>hi</c></a>')!.children.map((c) => c.name),
  ).toEqual(['b', 'c']);
  expect(diagramParseXml('<a><b></a>')).toBeNull();
  const xml = diagramExportBpmn(
    [
      {
        id: 's',
        type: 'startEvent',
        text: 'Go',
        x: 10,
        y: 20,
        width: 36,
        height: 36,
      },
      {
        id: 't',
        type: 'task',
        text: 'Do',
        x: 100,
        y: 10,
        width: 100,
        height: 80,
      },
    ],
    [{ id: 'f', from: 's', to: 't' }],
  );
  const imp = diagramImportBpmn(xml);
  expect(imp.nodes.map((n) => [n.id, n.x])).toEqual([
    ['s', 10],
    ['t', 100],
  ]);
  expect(imp.edges).toEqual([{ id: 'f', from: 's', to: 't' }]);
  expect(imp.report.ok).toBe(true);
  expect(diagramImportBpmn('<x/>').report.ok).toBe(false);
  expect(
    diagramImportBpmn(xml.replace('targetRef="t"', 'targetRef="zz"')).report
      .summary.repairs,
  ).toBe(1);
  const gml = `<graphml><key id="d0" for="node" attr.name="label"/><graph id="G"><node id="n1"><data key="d0">One</data><graph id="in"><node id="n2"/></graph></node><edge source="n1" target="n2"/><hyperedge id="h"/></graph></graphml>`;
  const g = diagramImportGraphml(gml);
  expect(g.nodes).toEqual([
    { id: 'n1', parentId: null, data: { label: 'One' } },
    { id: 'n2', parentId: 'n1', data: {} },
  ]);
  expect(g.edges).toHaveLength(1);
  expect(g.report.summary.warnings).toBe(1);
  expect(diagramImportGraphml('<x/>').report.ok).toBe(false);
});
