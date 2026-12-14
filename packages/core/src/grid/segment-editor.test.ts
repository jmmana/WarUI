import { expect, it } from 'vitest';
import { createSegmentEditor } from './segment-editor.js';

const scale = { start: 0, end: 24, unit: 1 };
it('snaps edits to the unit and keeps segments ordered', () => {
  const e = createSegmentEditor(
    [
      { label: 'B', start: 10, end: 14 },
      { label: 'A', start: 1.4, end: 4.6 },
    ],
    { segmentScale: scale },
  );
  expect(e.segments().map((s) => [s.label, s.start, s.end])).toEqual([
    ['A', 1, 5],
    ['B', 10, 14],
  ]);
  expect(e.drag(0, 'end', 6.4)).toBe(true);
  expect(e.segments()[0]).toMatchObject({ end: 6 });
});
it('enforces overlap rules, scale bounds and a minimum length', () => {
  const e = createSegmentEditor([{ label: 'A', start: 0, end: 4 }], {
    segmentScale: scale,
  });
  expect(e.add({ label: 'B', start: 3, end: 6 })).toEqual({
    ok: false,
    reason: 'overlap',
  });
  expect(e.add({ label: 'C', start: 5, end: 5 })).toEqual({
    ok: false,
    reason: 'invalid',
  });
  expect(e.drag(0, 'body', 100)).toBe(true);
  expect(e.segments()[0]).toMatchObject({ start: 20, end: 24 });
  const free = createSegmentEditor([{ label: 'A', start: 0, end: 4 }], {
    segmentScale: scale,
    allowOverlap: true,
  });
  expect(free.add({ label: 'B', start: 3, end: 6 }).ok).toBe(true);
});
it('reports each change once', () => {
  const seen: number[] = [];
  const e = createSegmentEditor([], {
    segmentScale: scale,
    onSegmentChange: (s) => seen.push(s.length),
  });
  e.add({ label: 'A', start: 0, end: 2 });
  e.remove(0);
  expect(seen).toEqual([1, 0]);
});
