import { describe, expect, it } from 'vitest';
import {
  warTextBoxAxeReport,
  warTextBoxBindValue,
  warTextBoxBudgetReport,
  warTextBoxBundle,
  warTextBoxCompositionLog,
  warTextBoxFieldEvent,
  warTextBoxFilterChangelog,
  warTextBoxFilterReaderMatrix,
  warTextBoxFormState,
  warTextBoxMigrate,
  warTextBoxPasteRecipe,
  warTextBoxPixelDiff,
  warTextBoxPlaygroundDecode,
  warTextBoxPlaygroundEncode,
  warTextBoxPlaygroundSource,
  warTextBoxPreserveEarlyInput,
  warTextBoxResetDeprecationWarnings,
  warTextBoxResolveDeprecated,
  warTextBoxSabotage,
  warTextBoxScenarioDiff,
  warTextBoxStateMatrix,
  warTextBoxTypeSnippet,
} from './text-box-docs.js';

describe('TEXT-A09 reader matrix', () => {
  it('filters by reader and platform', () => {
    expect(
      warTextBoxFilterReaderMatrix({ platform: 'Windows' }).every(
        (r) => r.platform === 'Windows',
      ),
    ).toBe(true);
    expect(
      warTextBoxFilterReaderMatrix({
        scenario: 'Password with reveal toggle',
        platform: 'iOS',
      }),
    ).toHaveLength(1);
  });
});
describe('TEXT-A12 bundle and budget', () => {
  it('adds module bytes and import names', () => {
    const base = warTextBoxBundle([]).bytes;
    const full = warTextBoxBundle(['mask', 'counter']);
    expect(full.bytes).toBeGreaterThan(base);
    expect(full.snippet).toContain('withMask, withCounter');
    expect(warTextBoxBundle([], 'brotli').bytes).toBeLessThan(base);
  });
  it('flags over-budget entries', () => {
    const [a, b] = warTextBoxBudgetReport([
      { entry: 'core', budget: 100, size: 90 },
      { entry: 'mask', budget: 100, size: 120 },
    ]);
    expect([a!.ok, b!.ok, a!.headroom]).toEqual([true, false, 10]);
  });
});
describe('TEXT-A13 adapters', () => {
  it('shapes events and tracks form state', () => {
    expect(warTextBoxFieldEvent('email', { value: 'a' }).target).toEqual({
      name: 'email',
      value: 'a',
    });
    const f = warTextBoxFormState({ a: '' });
    f.change('a', 'x');
    expect(f.dirty()).toEqual(['a']);
    f.validate({ a: (v) => (v === 'x' ? 'bad' : '') });
    expect(f.visibleErrors()).toEqual({});
    f.blur('a');
    expect(f.visibleErrors()).toEqual({ a: 'bad' });
    f.reset();
    expect(f.values.a).toBe('');
    expect(f.errors).toEqual({});
  });
  it('binds without feedback and disposes', () => {
    const el = new EventTarget() as EventTarget & { value?: string };
    const seen: string[] = [];
    const b = warTextBoxBindValue(el, (v) => seen.push(v));
    el.dispatchEvent(
      new CustomEvent('war-value-change', { detail: { value: 'a' } }),
    );
    b.update('b');
    expect(el.value).toBe('b');
    b.destroy();
    el.dispatchEvent(
      new CustomEvent('war-value-change', { detail: { value: 'c' } }),
    );
    expect(seen).toEqual(['a']);
  });
  it('reports type diagnostics only for the wrong snippet', () => {
    expect(warTextBoxTypeSnippet('vue', false).diagnostic).toBeNull();
    expect(warTextBoxTypeSnippet('react', true).diagnostic).toMatch(
      /not assignable/,
    );
  });
  it('keeps early input by policy', () => {
    expect(warTextBoxPreserveEarlyInput({ value: '' }, 'hi')).toBe('hi');
    expect(
      warTextBoxPreserveEarlyInput({ value: 'srv' }, 'hi', 'prefer-state'),
    ).toBe('srv');
  });
  it('names the first diverging event', () => {
    const d = warTextBoxScenarioDiff([
      { adapter: 'ref', events: ['a', 'b'], value: 'x' },
      { adapter: 'vue', events: ['a', 'c'], value: 'x' },
      { adapter: 'ok', events: ['a', 'b'], value: 'x' },
    ]);
    expect(d).toEqual([{ adapter: 'vue', difference: 'event[1] c != b' }]);
  });
});
describe('TEXT-A14', () => {
  it('truncates paste and defers composition values', () => {
    expect(
      warTextBoxPasteRecipe('ab', ' cdef ', { maxLength: 4, trim: true }),
    ).toEqual({ value: 'abcd', truncated: true });
    expect(
      warTextBoxCompositionLog([
        { type: 'start' },
        { type: 'update' },
        { type: 'end', data: 'x' },
      ]).filter((e) => e.startsWith('valueChange')),
    ).toHaveLength(1);
  });
  it('enumerates the matrix and thresholds diffs', () => {
    expect(
      warTextBoxStateMatrix({ a: ['x', 'y'], b: [true, false] }),
    ).toHaveLength(4);
    const a = new Uint8Array(40);
    const b = new Uint8Array(40);
    b[0] = 1;
    expect(warTextBoxPixelDiff(a, b, 0.2).failing).toBe(false);
    expect(warTextBoxPixelDiff(a, b, 0.05).failing).toBe(true);
  });
  it('orders failures before exceptions and hides them by default', () => {
    const r = [
      {
        cell: 'a',
        rule: 'r',
        node: 'n',
        exception: { reason: 'x', issue: '#1' },
      },
      { cell: 'b', rule: 'r', node: 'n' },
    ];
    expect(warTextBoxAxeReport(r).map((o) => o.cell)).toEqual(['b']);
    expect(warTextBoxAxeReport(r, true).map((o) => o.cell)).toEqual(['b', 'a']);
    expect(warTextBoxSabotage('label').rule).toBe('label');
  });
  it('omits defaults and round-trips share links', () => {
    const src = warTextBoxPlaygroundSource(
      { label: 'Name', clearable: true, size: 'md' },
      { size: 'md', clearable: false },
    );
    expect(src).toBe('<war-text-box label="Name" clearable></war-text-box>');
    const p = { label: 'A b', n: 2 };
    expect(warTextBoxPlaygroundDecode(warTextBoxPlaygroundEncode(p))).toEqual(
      p,
    );
    expect(warTextBoxPlaygroundDecode('%7Bbroken')).toEqual({});
  });
  it('migrates props and lists behavioural differences', () => {
    const m = warTextBoxMigrate({ onChange: 1, error: true, weird: 1 });
    expect(Object.keys(m.config)).toEqual(['onValueChange', 'invalid']);
    expect(m.differences).toHaveLength(2);
    expect(m.unknown).toEqual(['weird']);
  });
  it('filters the changelog and warns once per deprecated prop', () => {
    expect(
      warTextBoxFilterChangelog(
        [
          { version: '0.1.0', category: 'added', text: '' },
          { version: '0.3.0', category: 'fixed', text: '' },
        ],
        { from: '0.2.0' },
      ),
    ).toHaveLength(1);
    warTextBoxResetDeprecationWarnings();
    const w: string[] = [];
    expect(
      warTextBoxResolveDeprecated({ maxlength: 5 }, (m) => w.push(m)),
    ).toEqual({ maxLength: 5 });
    warTextBoxResolveDeprecated({ maxlength: 5 }, (m) => w.push(m));
    expect(w).toHaveLength(1);
    expect(w[0]).toContain('1.0.0');
    expect(
      warTextBoxResolveDeprecated(
        { maxlength: 5, maxLength: 9 },
        () => undefined,
      ),
    ).toEqual({ maxLength: 9 });
  });
});
