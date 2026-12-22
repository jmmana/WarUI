import { afterEach, describe, expect, it } from 'vitest';
import './full.js';

afterEach(() => document.body.replaceChildren());

describe('virtual scroller grid cell entry', () => {
  it('keeps focus in the widget when Enter comes before the move has focused its cell', async () => {
    const list = document.createElement('war-virtual-scroller');
    const button = document.createElement('button');
    Object.assign(list, {
      layout: 'grid',
      itemCount: 5,
      columnCount: 3,
      height: 200,
      width: 300,
      focusModel: 'roving',
      renderCell: (r: number, c: number) =>
        r === 0 && c === 1 ? button : `${r},${c}`,
    });
    document.body.appendChild(list);
    await list.updateComplete;
    const viewport = list.shadowRoot!.querySelector('.viewport')!;
    for (const key of ['ArrowRight', 'Enter'])
      viewport.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
    await new Promise((done) => setTimeout(done, 100));
    expect(list.shadowRoot!.activeElement).toBe(button);
  });
});
