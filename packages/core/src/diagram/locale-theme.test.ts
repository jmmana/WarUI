import { expect, test } from 'vitest';
import {
  DiagramImeSession,
  diagramCaretScreenPosition,
  diagramDensity,
  diagramEdgeLabelPlacement,
  diagramEditorDirection,
  diagramEditorKeyDuringIme,
  diagramElementLang,
  diagramExportTextAttrs,
  diagramHighContrastTokens,
  diagramHomeEndTarget,
  diagramLabelTokens,
  diagramLinkStyle,
  diagramLogicalAlign,
  diagramLogicalPort,
  diagramResolveForExport,
  diagramScopedTokens,
  diagramStyleUpdatePlan,
  diagramWrapLocale,
} from './locale-theme.js';

test('alignment, wrapping, edge labels, ports', () => {
  expect([
    diagramLogicalAlign('start', 'ltr'),
    diagramLogicalAlign('start', 'rtl'),
    diagramLogicalAlign('end', 'rtl'),
    diagramLogicalAlign('left', 'rtl'),
  ]).toEqual(['left', 'right', 'left', 'left']);
  expect(diagramWrapLocale('one two three four', 8)).toEqual([
    'one two',
    'three',
    'four',
  ]);
  expect(
    diagramWrapLocale('これは長い日本語の文章です', 6, 'ja').length,
  ).toBeGreaterThan(1);
  const l = diagramEdgeLabelPlacement(
    [
      { x: 100, y: 0 },
      { x: 0, y: 0 },
    ],
    'middle',
    'ltr',
  );
  expect(l).toMatchObject({ x: 50, rotation: 0, upright: true });
  expect(
    diagramEdgeLabelPlacement(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ],
      'start',
      'rtl',
    ).x,
  ).toBe(85);
  expect(diagramLogicalPort('inline-start', 'rtl')).toEqual({
    side: 'right',
    arrowFlip: false,
    mirrorGlyph: false,
  });
  expect(diagramLogicalPort('block-end', 'ltr').side).toBe('bottom');
});
test('ime and editor', () => {
  expect(diagramEditorKeyDuringIme({ composing: true }, 'Enter')).toBe(
    'ignore',
  );
  expect(diagramEditorKeyDuringIme({ composing: false }, 'Enter')).toBe(
    'commit',
  );
  expect(diagramEditorKeyDuringIme({ composing: false }, 'Escape')).toBe(
    'cancel',
  );
  expect(diagramEditorKeyDuringIme({ composing: true }, 'a')).toBe('pass');
  const s = new DiagramImeSession();
  expect(s.handle('compositionstart')).toBe(true);
  s.handle('compositionupdate', 'ni');
  expect(s.handle('compositionend', '你')).toBe(false);
  expect([s.text, s.log.length]).toEqual(['你', 3]);
  expect(
    diagramCaretScreenPosition(
      { x: 10, y: 0 },
      { x: 100, y: 100 },
      { x: 5, y: 5, zoom: 2 },
    ),
  ).toEqual({ x: 225, y: 205 });
  expect(
    diagramCaretScreenPosition(
      { x: 10, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 0, zoom: 1 },
      'rtl',
      100,
    ).x,
  ).toBe(190);
  const r = diagramCaretScreenPosition(
    { x: 10, y: 0 },
    { x: 0, y: 0, rotation: 90 },
    { x: 0, y: 0, zoom: 1 },
  );
  expect([Math.round(r.x), Math.round(r.y)]).toEqual([0, 10]);
  expect([
    diagramEditorDirection('hello'),
    diagramEditorDirection('مرحبا'),
    diagramEditorDirection('12 مرحبا'),
    diagramEditorDirection('hello', 'rtl'),
  ]).toEqual(['ltr', 'rtl', 'rtl', 'rtl']);
  expect([
    diagramHomeEndTarget('Home', 'ltr'),
    diagramHomeEndTarget('Home', 'rtl'),
  ]).toEqual(['visual-left', 'visual-right']);
  expect(
    diagramElementLang(
      { lang: 'ar', text: 'مرحبا' },
      { lang: 'en', dir: 'ltr' },
    ),
  ).toMatchObject({ lang: 'ar', dir: 'rtl' });
  expect(diagramElementLang({}, { lang: 'en', dir: 'ltr' }).attrs).toBe(
    'lang="en" dir="ltr"',
  );
  expect(
    diagramExportTextAttrs([{ text: 'hi' }], {
      lang: 'ar',
      dir: 'rtl',
      numbering: 'arab',
    }).root,
  ).toBe('lang="ar" dir="rtl" data-numbering="arab"');
});
test('theme helpers', () => {
  expect(diagramHighContrastTokens({})).toBeNull();
  expect(diagramHighContrastTokens({ forcedColors: true })).toMatchObject({
    strokeWidth: 3,
    selection: 'system.highlight',
  });
  const t = diagramScopedTokens(
    [
      { id: 'lane', tokens: { accent: 'warn' } },
      { id: 'n', parentId: 'lane' },
      { id: 'o' },
    ],
    { accent: 'base', text: 'ink' },
  );
  expect(t.n).toEqual({ accent: 'warn', text: 'ink' });
  expect(t.o?.accent).toBe('base');
  expect(
    diagramLinkStyle(
      'dep',
      { dep: { dash: '4 2', arrow: 'open' } },
      { width: 3 },
    ),
  ).toMatchObject({ dash: '4 2', arrow: 'open', width: 3, cornerRadius: 0 });
  expect(diagramLabelTokens('link', true)).toMatchObject({
    haloWidth: 3,
    classes: ['label-link'],
  });
  expect(diagramLabelTokens('node').haloWidth).toBe(0);
  expect(
    diagramStyleUpdatePlan([
      { id: 'a', fields: ['status'] },
      { id: 'b', fields: ['text'] },
    ]),
  ).toEqual({ restyle: ['a'], relayout: ['b'], needsLayout: true });
  expect(diagramDensity(1.5).spacing).toBe(24);
  expect(diagramDensity(10).hit).toBe(48);
  const r = diagramResolveForExport(
    { 'node.fill': 'dark' },
    { light: { 'node.fill': 'paper' } },
    'dark',
    'light',
  );
  expect(r).toMatchObject({ theme: 'light', css: '--node-fill: paper;' });
  expect(diagramResolveForExport({ a: '1' }, {}, 'x', 'nope').theme).toBe('x');
});
