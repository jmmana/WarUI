import { expect, test } from 'vitest';
import {
  DIAGRAM_RENDERERS,
  DiagramBatcher,
  DiagramFrameScheduler,
  DiagramLayoutJob,
  DiagramPerfStats,
  diagramA11yMirror,
  diagramAppendChunks,
  diagramBenchmark,
  diagramCanvasBacking,
  diagramCull,
  diagramDetailTier,
  diagramExportPlan,
  diagramHitTest,
  diagramHybridPlan,
  diagramInteractionFidelity,
  diagramLabelCull,
  diagramMergeRegions,
  diagramMotionPolicy,
  diagramOffscreenSupport,
  diagramOverscan,
  diagramPickRenderer,
  diagramRenderDualTemplate,
  diagramSimplifyRoute,
  diagramSwitchRenderer,
} from './performance.js';

test('renderer selection and switching', () => {
  expect(DIAGRAM_RENDERERS.canvas.perElementEvents).toBe(false);
  expect(diagramPickRenderer(100)).toBe('svg');
  expect(diagramPickRenderer(2000)).toBe('hybrid');
  expect(diagramPickRenderer(20000)).toBe('canvas');
  expect(diagramPickRenderer(1400, { current: 'hybrid' })).toBe('hybrid');
  expect(diagramPickRenderer(14000, { current: 'canvas' })).toBe('canvas');
  expect(diagramPickRenderer(13000, { current: 'canvas' })).toBe('hybrid');
  const s = diagramSwitchRenderer(
    { renderer: 'svg' as const, selection: ['a'], viewport: { zoom: 2 } },
    'canvas',
  );
  expect(s).toMatchObject({
    renderer: 'canvas',
    selection: ['a'],
    switched: true,
  });
  const p = diagramHybridPlan([
    { id: 'e', kind: 'edge' },
    { id: 'e2', kind: 'edge', selected: true },
    { id: 'n', kind: 'node', width: 40 },
    { id: 'n2', kind: 'node', width: 200 },
    { id: 'g', kind: 'grid' },
  ]);
  expect(p).toEqual({ dom: ['e2', 'n2'], canvas: ['e', 'n', 'g'] });
  expect(diagramCanvasBacking(100, 50, 2)).toMatchObject({
    width: 200,
    height: 100,
    cssWidth: 100,
  });
});
test('culling, overscan, lod, labels, routes', () => {
  const vp = { x: 0, y: 0, width: 100, height: 100 };
  expect(diagramOverscan(vp, 50)).toEqual({
    x: -50,
    y: -50,
    width: 200,
    height: 200,
  });
  expect(diagramOverscan(vp, 50, 100, 300).x).toBe(-300);
  expect(
    diagramCull(
      [
        { id: 'a', x: 10, y: 10, width: 5, height: 5 },
        { id: 'b', x: 500, y: 0, width: 5, height: 5 },
      ],
      diagramOverscan(vp, 50),
    ).map((i) => i.id),
  ).toEqual(['a']);
  expect([
    diagramDetailTier(100, 50, 1),
    diagramDetailTier(100, 50, 0.3),
    diagramDetailTier(100, 50, 0.05),
  ]).toEqual(['full', 'box', 'dot']);
  const lab = (id: string, x: number, priority: number, fontSize = 12) => ({
    id,
    x,
    y: 0,
    width: 50,
    height: 10,
    priority,
    fontSize,
  });
  expect(
    diagramLabelCull([lab('a', 0, 1), lab('b', 20, 5), lab('c', 100, 0)], 1),
  ).toEqual(['b', 'c']);
  expect(diagramLabelCull([lab('a', 0, 1)], 0.1)).toEqual([]);
  const route = [
    { x: 0, y: 0 },
    { x: 50, y: 0.5 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
  ];
  expect(diagramSimplifyRoute(route, 0.1)).toHaveLength(2);
  expect(diagramSimplifyRoute(route, 1)).toHaveLength(3);
  expect(diagramSimplifyRoute(route.slice(0, 2), 1)).toHaveLength(2);
});
test('batching, frames, chunks, layout job', async () => {
  let n = 0;
  const b = new DiagramBatcher(() => n++);
  b.batch(() => {
    b.invalidate();
    b.batch(() => b.invalidate());
    b.invalidate();
  });
  expect([n, b.flushes]).toEqual([1, 1]);
  b.invalidate();
  expect(n).toBe(2);
  const cbs: (() => void)[] = [];
  const drawn: unknown[] = [];
  const fs = new DiagramFrameScheduler(
    (f) => cbs.push(f),
    (r) => drawn.push(r),
  );
  fs.invalidate({ x: 0, y: 0, width: 10, height: 10 });
  fs.invalidate({ x: 20, y: 20, width: 10, height: 10 });
  expect(cbs).toHaveLength(1);
  cbs[0]!();
  expect(drawn[0]).toEqual([{ x: 0, y: 0, width: 30, height: 30 }]);
  fs.invalidate();
  cbs[1]!();
  expect((drawn[1] as { width: number }[])[0]!.width).toBe(Infinity);
  expect(diagramMergeRegions([])).toEqual([]);
  expect(await diagramAppendChunks([1, 2, 3, 4, 5], 2, () => {})).toBe(3);
  const ac = new AbortController();
  ac.abort();
  expect(
    await diagramAppendChunks([1, 2], 1, () => {}, undefined, ac.signal),
  ).toBe(0);
  const seen: number[] = [];
  const job = new DiagramLayoutJob(
    (ctx) => {
      ctx.progress(0.5);
      return Promise.resolve('laid out');
    },
    { worker: true, onProgress: (p) => seen.push(p) },
  );
  expect(await job.start()).toBe('laid out');
  expect([job.state, job.mode, seen]).toEqual(['done', 'worker', [0.5]]);
  const j2 = new DiagramLayoutJob(() => {
    j2.cancel();
    return Promise.resolve(1);
  });
  expect(await j2.start()).toBeNull();
  expect(j2.state).toBe('cancelled');
  expect(
    await new DiagramLayoutJob(() => Promise.reject(new Error('x'))).start(),
  ).toBeNull();
});
test('fidelity, hit test, mirror, stats, motion, export, templates, offscreen, benchmark', async () => {
  expect(
    diagramInteractionFidelity({
      panning: true,
      zooming: false,
      elementCount: 5000,
    }),
  ).toMatchObject({ simplified: true, labels: false });
  expect(
    diagramInteractionFidelity({
      panning: true,
      zooming: false,
      elementCount: 10,
    }).simplified,
  ).toBe(false);
  const items = [
    { id: 'rect', x: 0, y: 0, width: 100, height: 100, z: 1 },
    {
      id: 'ell',
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      shape: 'ellipse' as const,
      z: 2,
    },
  ];
  expect(diagramHitTest({ x: 50, y: 50 }, items)).toBe('ell');
  expect(diagramHitTest({ x: 2, y: 2 }, items)).toBe('rect');
  expect(diagramHitTest({ x: 500, y: 2 }, items)).toBeNull();
  expect(
    diagramA11yMirror(
      [
        { id: 'a', text: 'A' },
        { id: 'b', text: 'B' },
      ],
      [{ from: 'a', to: 'b' }],
    ).items[0]!.relations,
  ).toEqual(['connects to B']);
  const st = new DiagramPerfStats(2);
  st.frame(10);
  st.frame(20);
  st.frame(30);
  expect(st.sample({ total: 100, rendered: 40 })).toMatchObject({
    frameMs: 25,
    fps: 40,
    rendered: 40,
    memoryEstimateKb: 60,
  });
  expect(new DiagramPerfStats().sample().fps).toBe(0);
  expect(diagramMotionPolicy({ reducedMotion: true })).toEqual({
    animate: false,
    inertia: false,
    maxFps: 60,
  });
  expect(
    diagramMotionPolicy({ reducedMotion: false, powerSaving: true }).maxFps,
  ).toBe(30);
  expect(
    diagramExportPlan({
      renderer: 'canvas',
      format: 'png',
      region: { x: 0, y: 0, width: 100, height: 50 },
      scale: 2,
    }),
  ).toEqual({ source: 'canvas-capture', width: 200, height: 100 });
  expect(
    diagramExportPlan({
      renderer: 'canvas',
      format: 'svg',
      region: { x: 0, y: 0, width: 1, height: 1 },
    }).source,
  ).toBe('model');
  const t = {
    svg: (d: { n: string }) => `<g>${d.n}</g>`,
    canvas: (d: { n: string }, c: { ops: string[] }) => {
      c.ops.push(`text ${d.n}`);
    },
  };
  expect(diagramRenderDualTemplate(t, { n: 'A' }, 'svg')).toBe('<g>A</g>');
  expect(diagramRenderDualTemplate(t, { n: 'A' }, 'canvas')).toEqual([
    'text A',
  ]);
  expect(diagramOffscreenSupport({ OffscreenCanvas: 1, Worker: 1 })).toBe(
    'worker',
  );
  expect(diagramOffscreenSupport({})).toBe('main-thread');
  let clock = 0;
  const r = await diagramBenchmark(
    {
      render: () => {
        clock += 5;
      },
      pan: () => {
        clock += 1;
      },
    },
    () => clock,
  );
  expect(r).toEqual({
    render: { runs: 3, medianMs: 5, minMs: 5 },
    pan: { runs: 3, medianMs: 1, minMs: 1 },
  });
});
