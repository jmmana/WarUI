import { describe, expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  contrastRatio,
  createEnumColumn,
  enumColorTokens,
} from './enum-column.js';

const options = [
  { value: 'TODO', label: 'To do', color: 'info' as const },
  {
    value: 'IN_PROG',
    label: 'In progress',
    color: 'accent' as const,
    icon: '◑',
  },
  { value: 'DONE', label: 'Done', color: 'success' as const },
];

describe('enum column', () => {
  it('accepts an array of options or a record', () => {
    const a = createEnumColumn({ options });
    expect(a.getText('IN_PROG')).toBe('In progress');
    const b = createEnumColumn({ options: { A: 'Alpha', B: 'Beta' } });
    expect(b.getText('B')).toBe('Beta');
    expect(b.getChoices().map((c) => c.value)).toEqual(['A', 'B']);
  });

  it('rejects malformed options', () => {
    expect(() =>
      createEnumColumn({ options: [{ value: 'a' } as never] }),
    ).toThrow(GridConfigError);
    expect(() =>
      createEnumColumn({
        options: [{ value: 'a', label: 'A', color: 'pink' as never }],
      }),
    ).toThrow(GridConfigError);
    expect(() =>
      createEnumColumn({ options, enumDisplay: 'x' as never }),
    ).toThrow(GridConfigError);
  });

  it('keeps the first of duplicate values and warns', () => {
    const onWarning = vi.fn();
    const c = createEnumColumn({
      options: [
        { value: 'a', label: 'First' },
        { value: 'a', label: 'Second' },
      ],
      onWarning,
    });
    expect(c.getText('a')).toBe('First');
    expect(onWarning).toHaveBeenCalledTimes(1);
  });

  it('matches numeric and string codes as the same code', () => {
    const c = createEnumColumn({ options: [{ value: 1, label: 'One' }] });
    expect(c.getText(1)).toBe('One');
    expect(c.getText('1')).toBe('One');
  });

  it('never throws on unknown values and honors unknownValue', () => {
    const raw = createEnumColumn({ options });
    expect(raw.getText('ARCHIVED')).toBe('ARCHIVED');
    expect(raw.getItem('ARCHIVED').known).toBe(false);
    expect(raw.getItem('ARCHIVED').label).toBe('ARCHIVED (unknown)');
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(raw.getText(circular)).toBe('');
    expect(() => raw.getText(Symbol('x'))).not.toThrow();
    expect(
      createEnumColumn({ options, unknownValue: 'blank' }).getText('Z'),
    ).toBe('');
    expect(
      createEnumColumn({
        options,
        unknownValue: (v) => `? ${String(v)}`,
      }).getText('Z'),
    ).toBe('? Z');
    const bad = createEnumColumn({
      options,
      unknownValue: () => {
        throw new Error('x');
      },
    });
    expect(bad.getText('Z')).toBe('Z');
  });

  it('treats null, undefined and empty string as empty, not unknown', () => {
    const c = createEnumColumn({ options });
    expect(c.getItem(null).empty).toBe(true);
    expect(c.getText('')).toBe('');
  });

  it('supports multi-value arrays', () => {
    const c = createEnumColumn({ options });
    expect(c.getText(['TODO', 'DONE', null])).toBe('To do, Done');
    expect(c.getItems(['TODO', 'X'])).toHaveLength(2);
  });

  it('sorts by option order with unknown values last in both directions', () => {
    const c = createEnumColumn({ options, sortByOptionOrder: true });
    const rows = ['DONE', 'ARCHIVED', 'TODO', 'IN_PROG', null];
    expect(c.sort(rows, (r) => r)).toEqual([
      'TODO',
      'IN_PROG',
      'DONE',
      'ARCHIVED',
      null,
    ]);
    expect(c.sort(rows, (r) => r, 'desc')).toEqual([
      'DONE',
      'IN_PROG',
      'TODO',
      'ARCHIVED',
      null,
    ]);
    expect(c.getSortKey('IN_PROG')).toBe(1);
  });

  it('sorts alphabetically by label otherwise', () => {
    const c = createEnumColumn({ options });
    expect(c.sort(['TODO', 'DONE', 'IN_PROG'], (r) => r)).toEqual([
      'DONE',
      'IN_PROG',
      'TODO',
    ]);
    c.setSortByOptionOrder(true);
    expect(c.sort(['DONE', 'TODO'], (r) => r)).toEqual(['TODO', 'DONE']);
  });

  it('applies runtime option updates', () => {
    const c = createEnumColumn({ options });
    c.setOptions([{ value: 'TODO', label: 'Pending' }]);
    expect(c.getText('TODO')).toBe('Pending');
    expect(c.getItem('DONE').known).toBe(false);
  });

  it('meets WCAG AA contrast for every built-in token', () => {
    for (const token of Object.values(enumColorTokens))
      expect(contrastRatio(token.bg, token.fg)).toBeGreaterThanOrEqual(4.5);
  });

  it('renders text, badge and dot with the label always present', () => {
    const c = createEnumColumn({ options, enumDisplay: 'text' });
    const el = document.createElement('td');
    c.renderCell(el, 'TODO');
    expect(el.textContent).toBe('To do');
    c.setDisplay('badge');
    c.renderCell(el, 'IN_PROG');
    expect(el.querySelector('.war-enum-badge')?.textContent).toContain(
      'In progress',
    );
    expect(el.querySelector('[aria-hidden="true"]')?.textContent).toBe('◑');
    c.setDisplay('dot');
    c.renderCell(el, 'DONE');
    expect(el.querySelector('.war-enum-dot')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(el.textContent).toBe('Done');
    c.renderCell(el, 'NOPE');
    expect(el.querySelector('[data-unknown="true"]')).not.toBeNull();
    expect(el.textContent).toBe('NOPE (unknown)');
  });

  it('writes markup-like codes as literal text', () => {
    const c = createEnumColumn({ options, enumDisplay: 'badge' });
    const el = document.createElement('td');
    c.renderCell(el, '<img src=x onerror=alert(1)>');
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toBe('<img src=x onerror=alert(1)>');
  });
});
