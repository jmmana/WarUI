import { describe, expect, it } from 'vitest';
import {
  GridSelectionControl,
  gridUseCvaAsEditor,
} from './angular-cva-bindings.js';

describe('angular CVA', () => {
  it('writeValue does not emit', () => {
    const c = new GridSelectionControl();
    c.writeValue(['a']);
    expect(c.emitted).toEqual([]);
    expect(c.selection).toEqual(['a']);
  });
  it('disabled blocks selection', () => {
    const c = new GridSelectionControl();
    c.setDisabledState(true);
    expect(c.select('x', 'pointer')).toBe(false);
    expect(c.select('x', 'keyboard')).toBe(false);
    c.setDisabledState(false);
    expect(c.select('x', 'pointer')).toBe(true);
  });
  it('touched on blur', () => {
    const c = new GridSelectionControl();
    c.blur();
    expect(c.touched).toBe(true);
  });
  it('plain CVA as editor', () => {
    let cb: (v: string) => void = () => undefined;
    const out: string[] = [];
    gridUseCvaAsEditor(
      {
        writeValue: () => undefined,
        registerOnChange: (f) => {
          cb = f;
        },
      },
      'a',
      (v) => out.push(v),
    );
    cb('b');
    expect(out).toEqual(['b']);
  });
});
