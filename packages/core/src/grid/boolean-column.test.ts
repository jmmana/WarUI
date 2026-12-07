import { describe, expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createBooleanColumn } from './boolean-column.js';

class Fake {
  attrs: Record<string, string> = {};
  children: Fake[] = [];
  style: Record<string, string> = {};
  textContent = '';
  ownerDocument: { createElement: () => Fake };
  constructor(doc?: { createElement: () => Fake }) {
    this.ownerDocument = doc ?? {
      createElement: () => new Fake(this.ownerDocument),
    };
  }
  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
  }
  removeAttribute(k: string) {
    delete this.attrs[k];
  }
  replaceChildren() {
    this.children = [];
  }
  append(...c: Fake[]) {
    this.children.push(...c);
  }
}
const el = () => new Fake() as unknown as HTMLElement & Fake;

describe('boolean column', () => {
  it('renders null as a distinct state', () => {
    const c = createBooleanColumn({ booleanDisplay: 'checkbox' });
    expect(c.getDisplay(null).state).toBe('null');
    expect(c.getDisplay(null).checked).toBe('mixed');
    const e = el();
    c.renderCell(e, undefined, { name: 'Verified' });
    expect(e.attrs['aria-checked']).toBe('mixed');
    expect(e.attrs['aria-label']).toBe('Verified: Unknown');
    expect(e.attrs.role).toBe('checkbox');
  });

  it('uses custom labels', () => {
    const c = createBooleanColumn({
      booleanDisplay: 'text',
      trueLabel: 'On',
      falseLabel: 'Off',
      nullLabel: 'Unverified',
    });
    expect(c.getDisplay(true).text).toBe('On');
    expect(c.getDisplay(false).text).toBe('Off');
    expect(c.getDisplay(null).text).toBe('Unverified');
    const e = el();
    c.renderCell(e, null);
    expect(e.textContent).toBe('Unverified');
  });

  it('icon mode gives a text alternative', () => {
    const c = createBooleanColumn({ booleanDisplay: 'icon' });
    const e = el();
    c.renderCell(e, true);
    expect(e.children[0]?.attrs['aria-hidden']).toBe('true');
    expect(e.children[1]?.textContent).toBe('Yes');
    expect(e.attrs.role).toBeUndefined();
  });

  it('does not coerce without coerce: true', () => {
    const c = createBooleanColumn();
    for (const v of ['false', 'true', 0, 1, 'yes'])
      expect(c.classify(v)).toBe('invalid');
    const e = el();
    c.renderCell(e, 'false');
    expect(e.attrs['aria-invalid']).toBe('true');
  });

  it('coerces strings and integer flags with coerce: true', () => {
    const c = createBooleanColumn({ coerce: true });
    expect(c.classify('false')).toBe('false');
    expect(c.classify(' TRUE ')).toBe('true');
    expect(c.classify(1)).toBe('true');
    expect(c.classify(0)).toBe('false');
    expect(c.classify('0')).toBe('false');
    expect(c.classify(2)).toBe('invalid');
    expect(c.classify('')).toBe('invalid');
    expect(c.classify({})).toBe('invalid');
  });

  it('fires exactly one event per activation and cycles', () => {
    const fn = vi.fn();
    const c = createBooleanColumn({ editable: true, onCellValueChange: fn });
    expect(c.toggle('1', true)).toEqual({
      changed: true,
      oldValue: true,
      newValue: false,
    });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith({
      rowId: '1',
      columnId: 'boolean',
      oldValue: true,
      newValue: false,
    });
    expect(c.toggle('1', false).newValue).toBe(true);
    expect(c.toggle('1', null).newValue).toBe(true);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('cycles true, false, null with allowNull', () => {
    const c = createBooleanColumn({ editable: true, allowNull: true });
    let v: unknown = true;
    const seen: unknown[] = [];
    for (let i = 0; i < 4; i++) {
      v = c.toggle('1', v).newValue;
      seen.push(v);
    }
    expect(seen).toEqual([false, null, true, false]);
  });

  it('Space toggles and ignores other keys', () => {
    const c = createBooleanColumn({ editable: true });
    const preventDefault = vi.fn();
    expect(
      c.handleKey({ key: ' ', preventDefault }, '1', false)?.newValue,
    ).toBe(true);
    expect(preventDefault).toHaveBeenCalled();
    expect(c.handleKey({ key: 'Enter' }, '1', false)).toBeUndefined();
  });

  it('keeps read-only rows and non-editable columns unchanged', () => {
    const fn = vi.fn();
    const c = createBooleanColumn({
      editable: true,
      isRowEditable: (id) => id !== '3',
      onCellValueChange: fn,
    });
    expect(c.toggle('3', true).changed).toBe(false);
    expect(c.handleKey({ key: ' ' }, '3', true)).toBeUndefined();
    expect(fn).not.toHaveBeenCalled();
    const ro = createBooleanColumn({ booleanDisplay: 'checkbox' });
    expect(ro.toggle('1', true).changed).toBe(false);
    const e = el();
    ro.renderCell(e, true, { rowId: '1' });
    expect(e.attrs['aria-readonly']).toBe('true');
  });

  it('validates options', () => {
    expect(() => createBooleanColumn({ booleanDisplay: 'x' as never })).toThrow(
      GridConfigError,
    );
    expect(() => createBooleanColumn({ trueLabel: 1 as never })).toThrow(
      GridConfigError,
    );
    expect(() => createBooleanColumn({ type: 'number' as never })).toThrow(
      GridConfigError,
    );
  });
});
