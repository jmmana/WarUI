// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import {
  attachTooltips,
  createCellSpans,
  createCellStyler,
  createColumnSet,
  createColumnSummaries,
  createConditionalFormat,
  createHtmlCells,
  createRendererSelector,
  createValueParsing,
  currencyParser,
  dateParser,
  numberParser,
  renderImageCell,
  renderProgressCell,
  renderRatingCell,
  validateColumns,
} from './column-presentation.exports.js';

const host = () => document.body.appendChild(document.createElement('div'));

describe('column definitions', () => {
  it('merges defaults, types and the definition in order', () => {
    const warnings: string[] = [];
    const set = createColumnSet({
      defaultColumn: { width: 100, style: { a: 1 } },
      columnTypes: {
        money: { extends: 'currency', width: 200, style: { b: 2 } },
        bold: { width: 210 },
      },
      columns: [
        { id: 'a', type: ['money', 'bold'] },
        { id: 'b', type: 'nope', width: 90 },
      ],
      onWarning: (m) => warnings.push(m),
    });
    const a = set.getEffectiveColumnDef('a')!;
    expect(a).toMatchObject({ width: 210, align: 'end', style: { b: 2 } });
    expect(Object.isFrozen(a)).toBe(true);
    expect(set.getEffectiveColumnDef('b')!.width).toBe(90);
    expect(warnings).toHaveLength(1);
  });

  it('keeps user state by id across updates', () => {
    const changed: string[][] = [];
    const set = createColumnSet({
      columns: [{ id: 'a' }, { id: 'b' }],
      onColumnsChange: (c) => changed.push([...c.changed]),
    });
    set.setState('b', { width: 333 });
    set.moveColumn('b', 0);
    set.setColumns([{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
    expect(set.getColumns().map((c) => c.id)).toEqual(['b', 'a', 'c']);
    expect(set.getEffectiveColumnDef('b')!.width).toBe(333);
    set.updateColumn('c', { header: 'C' });
    expect(changed.at(-1)).toEqual(['c']);
    expect(validateColumns([{ id: 'x', widht: 1 }])[0]!.message).toContain(
      'Did you mean "width"',
    );
  });
});

describe('value parsers', () => {
  it('round-trips the formatter output of several locales', () => {
    for (const locale of [
      'en-US',
      'de-DE',
      'fr-FR',
      'es-CO',
      'en-IN',
      'ar-EG',
    ]) {
      const text = new Intl.NumberFormat(locale).format(-1234567.5);
      expect(numberParser(locale)(text), locale).toEqual({
        ok: true,
        value: -1234567.5,
      });
      const money = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'EUR',
      }).format(1234.5);
      expect(currencyParser(locale, 'EUR')(money), locale).toEqual({
        ok: true,
        value: 1234.5,
      });
      const date = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        calendar: 'gregory',
        numberingSystem: 'latn',
        timeZone: 'UTC',
      }).format(new Date(Date.UTC(2026, 2, 15)));
      expect(dateParser(locale)(date), locale).toEqual({
        ok: true,
        value: '2026-03-15',
      });
    }
  });

  it('never changes a row on a failed parse', () => {
    const onParseError = vi.fn();
    const parsing = createValueParsing<{ n: number }>({
      columns: [{ id: 'n', parser: numberParser() }],
      onParseError,
    });
    const row = { n: 1 };
    expect(parsing.apply(row, '0', 'n', '12abc').row).toBe(row);
    expect(onParseError).toHaveBeenCalledWith(
      expect.objectContaining({ rowId: '0', columnId: 'n' }),
    );
    expect(
      parsing.paste([row], ['0'], { rowIndex: 0, columnId: 'n' }, '7\n'),
    ).toMatchObject({ applied: 1, rows: [{ n: 7 }] });
  });
});

describe('cell renderers', () => {
  it('reserves image size and falls back only once', () => {
    expect(() => renderImageCell(host(), 'a.png', { alt: '' })).toThrow();
    const image = renderImageCell(host(), 'javascript:alert(1)', {
      alt: 'x',
      fallbackSrc: '/f.png',
    });
    expect(image.width).toBe(40);
    expect(image.src).toContain('/f.png');
    image.src = '/other.png';
    image.dispatchEvent(new Event('error'));
    expect(image.src).toContain('/other.png');
  });

  it('commits ratings only on Enter or click, on the precision step', () => {
    const onCommit = vi.fn();
    const el = renderRatingCell(host(), 2, { precision: 0.5, onCommit });
    const key = (name: string) =>
      el.dispatchEvent(new KeyboardEvent('keydown', { key: name }));
    key('ArrowRight');
    el.dispatchEvent(new MouseEvent('mousemove'));
    expect(onCommit).not.toHaveBeenCalled();
    key('Enter');
    expect(onCommit).toHaveBeenCalledWith(2.5);
  });

  it('clamps progress and marks null as indeterminate', () => {
    const over = renderProgressCell(host(), 150);
    expect(over.textContent).toBe('100%');
    expect(over.dataset.tone).toBe('success');
    expect(renderProgressCell(host(), null).dataset.indeterminate).toBe('true');
  });

  it('tears the old renderer down before a swap', () => {
    const cleanup = vi.fn();
    const selector = createRendererSelector<object>(({ value }) =>
      value ? { renderer: () => cleanup } : undefined,
    );
    const el = host();
    const props = { row: {}, columnId: 'a' };
    expect(selector.render(el, { ...props, value: 1 })).toBe(true);
    expect(selector.render(el, { ...props, value: 0 })).toBe(false);
    expect(cleanup).toHaveBeenCalledOnce();
  });

  it('renders HTML only through a sanitizer', () => {
    const onWarning = vi.fn();
    const plain = createHtmlCells({ onWarning });
    const el = host();
    plain(el, '<b>x</b>');
    plain(el, '<b>x</b>');
    expect(el.textContent).toBe('<b>x</b>');
    expect(onWarning).toHaveBeenCalledOnce();
    createHtmlCells({ sanitizer: (html) => html })(
      el,
      '<a href="javascript:alert(1)">y</a>',
    );
    expect(el.querySelector('a')!.getAttribute('href')).toBeNull();
  });
});

describe('summaries, styles, spans and tooltips', () => {
  it('formats aggregates with the column formatter and caches per data', () => {
    let rows = [{ a: 1 }, { a: 3 }];
    const renderer = vi.fn(() => 'custom');
    const summaries = createColumnSummaries<{ a: number }>({
      getRows: () => rows,
      columns: [
        {
          id: 'a',
          footerAggregate: 'sum',
          valueFormatter: (v) => `$${String(v)}`,
        },
        { id: 'b', footerRenderer: renderer },
      ],
    });
    expect(summaries.row()).toEqual({ a: '$4', b: 'custom' });
    summaries.row();
    expect(renderer).toHaveBeenCalledOnce();
    rows = [{ a: 10 }];
    expect(summaries.text('a')).toBe('$10');
  });

  it('rejects unsafe styles and clears old ones', () => {
    const onWarning = vi.fn();
    const styler = createCellStyler({ onWarning });
    const el = host();
    styler.apply(el, {
      fontWeight: 700,
      background: 'url(x)',
      position: 'fixed',
    });
    expect(el.style.fontWeight).toBe('700');
    expect(el.style.position).toBe('');
    expect(onWarning).toHaveBeenCalledTimes(2);
    styler.apply(el);
    expect(el.style.fontWeight).toBe('');
  });

  it('evaluates serializable conditional rules with priority', () => {
    let rows = Array.from({ length: 20 }, (_, i) => ({ v: i }));
    const format = createConditionalFormat({
      getRows: () => rows,
      rules: [
        {
          id: 't',
          columnId: 'v',
          type: 'topN',
          n: 2,
          tone: 'success',
          stopIfTrue: true,
        },
        { id: 'i', columnId: 'v', type: 'iconSet', set: 'arrows' },
      ],
    });
    expect(format.evaluate('v', 19).icon).toBeUndefined();
    expect(format.evaluate('v', 0).icon?.label).toBe('Low');
    rows = [...rows.slice(1), { v: 100 }];
    expect(format.statistics('v')).toMatchObject({
      min: 1,
      max: 100,
      count: 20,
    });
    const state = format.getState();
    format.removeRule('t');
    format.setState(state);
    expect(format.getRules()).toHaveLength(2);
  });

  it('merges equal values and never spans across a pinned edge', () => {
    const rows = [{ a: 1 }, { a: 1 }, { a: 2 }];
    const onWarning = vi.fn();
    const spans = createCellSpans<{ a: number }>({
      getRows: () => rows,
      getColumns: () => [
        { id: 'a', mergeIdentical: true },
        { id: 'b', pinned: 'left', colSpan: () => 2 },
        { id: 'c' },
      ],
      onWarning,
    });
    expect(spans.get(0, 0).rowSpan).toBe(2);
    expect(spans.anchorOf(1, 0)).toEqual({ row: 0, col: 0 });
    expect(spans.get(0, 1).colSpan).toBe(1);
    expect(onWarning).toHaveBeenCalledOnce();
  });

  it('shows one escaped tooltip and dismisses it with Escape', () => {
    vi.useFakeTimers();
    const root = host();
    root.innerHTML = '<div class="t" tabindex="0">a</div>';
    const tips = attachTooltips(root, {
      selector: '.t',
      resolve: () => ({ content: '<b>x</b>' }),
    });
    root.firstElementChild!.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true }),
    );
    vi.runAllTimers();
    expect(tips.element.hidden).toBe(false);
    expect(tips.element.textContent).toBe('<b>x</b>');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(tips.element.hidden).toBe(true);
    tips.destroy();
    vi.useRealTimers();
  });
});
