import { describe, expect, it } from 'vitest';
import {
  applyHeaderLabelling,
  hasSlotContent,
  headerLabelledBy,
  headerMaxHeight,
  paletteRegionOrder,
} from './palette-header.js';

const text = (value: string) => ({ nodeType: 3, textContent: value });
const element = () => ({ nodeType: 1, textContent: '' });
const comment = () => ({ nodeType: 8, textContent: 'note' });

describe('hasSlotContent', () => {
  it('treats an empty slot as absent', () => {
    expect(hasSlotContent([])).toBe(false);
  });

  it('treats whitespace-only and comment nodes as absent', () => {
    expect(hasSlotContent([text('  \n\t'), comment()])).toBe(false);
  });

  it('detects text and elements', () => {
    expect(hasSlotContent([text('Projects')])).toBe(true);
    expect(hasSlotContent([text(' '), element()])).toBe(true);
  });
});

describe('headerMaxHeight', () => {
  it('allows 40% of maxHeight', () => {
    expect(headerMaxHeight(500)).toBe(200);
  });

  it('rejects invalid heights', () => {
    expect(() => headerMaxHeight(0)).toThrow(RangeError);
    expect(() => headerMaxHeight(Number.NaN)).toThrow(RangeError);
  });
});

describe('header labelling', () => {
  it('resolves to the title ID when labelledByHeader is true', () => {
    expect(
      headerLabelledBy({
        labelledByHeader: true,
        hasHeader: true,
        titleId: 'title',
      }),
    ).toBe('title');
  });

  it('does not label without a header, title or the option', () => {
    expect(
      headerLabelledBy({ labelledByHeader: false, hasHeader: true, titleId: 't' }),
    ).toBeUndefined();
    expect(
      headerLabelledBy({ labelledByHeader: true, hasHeader: false, titleId: 't' }),
    ).toBeUndefined();
    expect(
      headerLabelledBy({ labelledByHeader: true, hasHeader: true }),
    ).toBeUndefined();
  });

  it('rejects IDs containing whitespace', () => {
    expect(() =>
      headerLabelledBy({
        labelledByHeader: true,
        hasHeader: true,
        titleId: 'a b',
      }),
    ).toThrow(TypeError);
  });

  it('sets and removes aria-labelledby', () => {
    const attributes = new Map<string, string>();
    const dialog = {
      setAttribute: (name: string, value: string) => attributes.set(name, value),
      removeAttribute: (name: string) => attributes.delete(name),
    };
    applyHeaderLabelling(dialog, {
      labelledByHeader: true,
      hasHeader: true,
      titleId: 'title',
    });
    expect(attributes.get('aria-labelledby')).toBe('title');
    applyHeaderLabelling(dialog, {
      labelledByHeader: true,
      hasHeader: false,
      titleId: 'title',
    });
    expect(attributes.has('aria-labelledby')).toBe(false);
  });
});

describe('paletteRegionOrder', () => {
  it('omits the header when absent', () => {
    expect(paletteRegionOrder({})).toEqual(['input', 'list']);
  });

  it('places the header before the input so its controls come first in tab order', () => {
    const order = paletteRegionOrder({ header: true, footer: true });
    expect(order.indexOf('header')).toBeLessThan(order.indexOf('input'));
    expect(order.at(-1)).toBe('footer');
  });

  it('keeps the preview after the list', () => {
    expect(paletteRegionOrder({ preview: true })).toEqual([
      'input',
      'list',
      'preview',
    ]);
  });
});