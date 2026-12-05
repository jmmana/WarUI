import { describe, expect, it, vi } from 'vitest';
import { enhanceTable } from './enhance-table.js';

const setup = (html: string) => {
  document.body.innerHTML = `<p id="before"></p>${html}<p id="after"></p>`;
  return document.querySelector('table')!;
};

describe('enhanceTable', () => {
  it('imports headers and body text in table order', () => {
    const t = setup(
      `<table><caption>Prices</caption><thead><tr><th>Item</th><th>Price</th></tr></thead>
       <tbody><tr id="a" data-sku="x1" data-evil="y"><td>Pen</td><td>2</td></tr>
       <tr><td>Ink</td><td>9</td></tr></tbody></table>`,
    );
    const onEnhanced = vi.fn();
    const e = enhanceTable(t, {
      attributeMap: { 'data-sku': 'sku' },
      onEnhanced,
    });
    expect(e.data.headers).toEqual(['Item', 'Price']);
    expect(e.data.rows.map((r) => r.cells)).toEqual([
      ['Pen', '2'],
      ['Ink', '9'],
    ]);
    expect(e.data.rows[0]?.attributes).toEqual({ sku: 'x1' });
    expect(e.data.caption).toBe('Prices');
    expect(onEnhanced).toHaveBeenCalledOnce();
    expect(document.querySelector('table')).toBeNull();
  });

  it('imports untrusted inline markup as text', () => {
    const t = setup(
      `<table><tbody><tr><td><img src="x" onerror="window.__x=1"><b>Hi</b></td></tr></tbody></table>`,
    );
    const e = enhanceTable(t);
    expect(e.data.rows[0]?.cells[0]).toBe('Hi');
    expect(e.host.querySelector('img')).toBeNull();
  });

  it('restores the original table at the same position', () => {
    const t = setup(`<table><tbody><tr><td>1</td></tr></tbody></table>`);
    const e = enhanceTable(t);
    expect(e.enhanced).toBe(true);
    e.restore();
    e.restore();
    expect(e.enhanced).toBe(false);
    expect(document.body.children[1]).toBe(t);
    expect(document.body.children[0]?.id).toBe('before');
    expect(document.body.children[2]?.id).toBe('after');
    expect(document.body.children).toHaveLength(3);
  });

  it('handles multiple tbody, spans and duplicate ids', () => {
    const t = setup(
      `<table><tr><th>A</th></tr><tbody><tr id="d"><td colspan="2">1</td></tr></tbody>
       <tbody><tr id="d"><td>2</td></tr></tbody></table>`,
    );
    const e = enhanceTable(t);
    expect(e.data.rows).toHaveLength(2);
    expect(new Set(e.data.rows.map((r) => r.id)).size).toBe(2);
    expect(e.data.warnings.length).toBe(2);
  });

  it('rejects detached tables', () => {
    expect(() => enhanceTable(document.createElement('table'))).toThrow();
  });
});
