// The calendar is in the first load: nothing to wait for before it is drawn.
import { afterEach, describe, expect, it } from 'vitest';
import { renderToString } from '../../test-support/ssr-test.js';
import { WarMonthYearPicker } from './war-month-year-picker.js';

const grid = (el: WarMonthYearPicker) =>
  el.shadowRoot!.querySelector('.myp-popup .myp-grid');

function create(mode: string): WarMonthYearPicker {
  const el = new WarMonthYearPicker();
  el.setAttribute('selection-mode', mode);
  el.value = '2024-05';
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('first draw of the calendar', () => {
  // `range` and `multiple` still wait for their own lazy features.
  it('draws an inline picker in its first update', async () => {
    const el = create('single');
    el.inline = true;
    document.body.append(el);
    // One turn: a download could not have finished.
    await Promise.resolve();
    expect(grid(el)).not.toBeNull();
  });

  it('draws a picker created already open in its first update', async () => {
    const el = create('single');
    el.open = true;
    document.body.append(el);
    await Promise.resolve();
    expect(grid(el)).not.toBeNull();
  });

  it('paints the calendar on the server with the normal entry', async () => {
    const markup = await renderToString({
      tag: 'war-month-year-picker',
      attributes: { inline: true },
      properties: { value: '2024-05' },
    });
    expect(markup).toContain('myp-grid');
  });
});
