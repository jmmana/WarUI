import { expect, test } from 'vitest';
import {
  DiagramLabelEditSession,
  DiagramTextHistory,
  diagramAnnotationAria,
  diagramAnnotationPosition,
  diagramBreakMode,
  diagramCalloutTail,
  diagramCreateNote,
  diagramEditorKeyAction,
  diagramEditorLines,
  diagramLabelBox,
  diagramLabelDragOffset,
  diagramParseRichText,
  diagramResizeNote,
  diagramRestoreAnnotations,
  diagramRichTextToPlain,
  diagramSerializeAnnotations,
  diagramTextDirection,
  diagramToggleMark,
  diagramWritingMode,
} from './annotations.js';

test('rich text subset and mark toggling', () => {
  const runs = diagramParseRichText('a <b>bold <i>both</i></b><br><a href="javascript:x()">l</a> &lt;x&gt;<script>y</script>');
  expect(runs[0]).toEqual({ text: 'a ', marks: [] });
  expect(runs[1]!.marks).toEqual(['bold']);
  expect(runs[2]!.marks).toEqual(['bold', 'italic']);
  expect(runs.find((r) => r.text === 'l')!.href).toBeUndefined();
  expect(diagramRichTextToPlain(runs)).toContain('<x>');
  const toggled = diagramToggleMark([{ text: 'hello', marks: [] }], 'bold', 1, 3);
  expect(toggled.map((r) => [r.text, r.marks.length])).toEqual([['h', 0], ['el', 1], ['lo', 0]]);
  expect(diagramToggleMark(toggled, 'bold', 1, 3).every((r) => r.marks.length === 0)).toBe(true);
});
test('multi-line editor and edit session', () => {
  expect(diagramEditorLines('a\nb\nc', 1, 2)).toBe(2);
  expect(diagramEditorKeyAction('Enter', { shift: true })).toBe('newline');
  expect(diagramEditorKeyAction('Enter', {})).toBe('commit');
  expect(diagramEditorKeyAction('Enter', {}, 'enter')).toBe('newline');
  expect(diagramEditorKeyAction('Enter', { ctrl: true }, 'enter')).toBe('commit');
  expect(diagramEditorKeyAction('Escape', {})).toBe('cancel');
  const s = new DiagramLabelEditSession('n1', 'old');
  s.change('new');
  expect(s.commit()).toEqual({ changed: true, text: 'new' });
  expect(s.commit()).toBeNull();
  const c = new DiagramLabelEditSession('n1', 'old');
  c.change('x');
  expect(c.cancel()).toBe('old');
});
test('label box, callout tail, notes and attachment', () => {
  const box = diagramLabelBox({ x: 10, y: 10 }, { width: 40, height: 10 }, { padding: 4, borderWidth: 1, radius: 99, halo: 2 });
  expect(box.rect).toEqual({ x: 5, y: 5, width: 50, height: 20 });
  expect(box.radius).toBe(9);
  expect(box.haloStrokeWidth).toBe(4);
  const tail = diagramCalloutTail({ rect: { x: 0, y: 0, width: 100, height: 50 }, anchor: { x: 200, y: 25 } });
  expect(tail.side).toBe('right');
  expect(tail.base[0].x).toBe(100);
  expect(diagramCalloutTail({ rect: { x: 0, y: 0, width: 100, height: 50 }, anchor: { x: 50, y: -80 } }).side).toBe('top');
  const note = diagramCreateNote('n', { x: 1, y: 2 }, 5);
  expect(note.colorToken).toBe('note-green');
  expect(diagramResizeNote(note, { width: 10, height: 500 })).toMatchObject({ width: 80, height: 500 });
  const a = { ...note, x: 10, y: 20, attach: { mode: 'element' as const, elementId: 'e', hideWithElement: true } };
  expect(diagramAnnotationPosition(a, { x: 0, y: 0, zoom: 1 }, { x: 100, y: 100, width: 5, height: 5 })).toEqual({ x: 110, y: 120 });
  expect(diagramAnnotationPosition(a, { x: 0, y: 0, zoom: 1 })).toBeNull();
  expect(diagramAnnotationPosition({ ...a, attach: { mode: 'viewport' } }, { x: 100, y: 0, zoom: 2 })).toEqual({ x: -45, y: 10 });
});
test('label drag, bidi and break modes', () => {
  const route = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
  const r = diagramLabelDragOffset(route, { x: 25, y: -10 });
  expect(r.t).toBeCloseTo(0.25);
  expect(r.offset).toBe(-10);
  expect(diagramLabelDragOffset(route, { x: 25, y: 10 }).offset).toBe(10);
  expect(diagramTextDirection('123 שלום')).toBe('rtl');
  expect(diagramTextDirection('hello')).toBe('ltr');
  expect(diagramBreakMode('日本語')).toBe('char');
  expect(diagramBreakMode('ภาษาไทย')).toBe('char');
  expect(diagramWritingMode('日本語', true)).toBe('vertical-rl');
  expect(diagramWritingMode('abc', true)).toBe('horizontal-tb');
});
test('aria, history and serialization', () => {
  expect(diagramAnnotationAria({ kind: 'note', text: 'Check' }, { name: 'Payment' })).toMatchObject({ label: 'Check', description: 'About Payment' });
  const h = new DiagramTextHistory(100);
  h.record('n1', 'a', 0);
  h.record('n1', 'ab', 50);
  h.record('n1', 'abc', 500);
  expect(h.depth).toBe(2);
  expect(h.undo('abcd')).toEqual({ key: 'n1', value: 'abc' });
  expect(h.redo('abc')).toEqual({ key: 'n1', value: 'abcd' });
  const note = diagramCreateNote('n', { x: 1, y: 2 });
  const json = diagramSerializeAnnotations([note], { l: [{ text: 'x', marks: ['bold'] }] });
  expect(diagramRestoreAnnotations(json)).toEqual({ annotations: [note], labels: { l: [{ text: 'x', marks: ['bold'] }] } });
  expect(() => diagramRestoreAnnotations('{"version":3,"annotations":[]}')).toThrow();
});
