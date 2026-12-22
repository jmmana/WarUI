import { describe, expect, it } from 'vitest';
import example from '../examples/icon/GLYPH-A01-F01.js';

describe('icon set example', () => {
  it('draws every listed glyph and mirrors the list on request', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    await example.render(target, { size: 'md', rtl: true });
    const icons = [...target.querySelectorAll('war-icon')];
    expect(icons).toHaveLength(39);
    const empty = icons.filter(
      (icon) => !icon.shadowRoot!.querySelector('path'),
    );
    expect(empty).toEqual([]);
    expect(target.querySelector('ul')!.dir).toBe('rtl');
    target.remove();
  });
});
