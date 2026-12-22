/** Copy and paste that arrive before the interaction code. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-spreadsheet.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

async function mount() {
  document.body.innerHTML =
    '<war-spreadsheet hide-toolbar hide-formula-bar hide-tabs></war-spreadsheet>';
  const element = document.body.querySelector('war-spreadsheet')!;
  element.value = { sheets: [{ name: 'S', cells: { A1: 7 } }] };
  await element.updateComplete;
  return {
    element,
    grid: element.shadowRoot!.querySelector('[role=grid]')!,
  };
}

const clipboardEvent = (type: string, data: Record<string, string>) => {
  let live = true;
  const event = new Event(type, { cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      setData: () => undefined,
      // As in browsers, the data is gone once the dispatch has ended.
      getData: (kind: string) => (live ? (data[kind] ?? '') : ''),
    },
  });
  return { event, end: () => (live = false) };
};

describe('war-spreadsheet clipboard before its interaction code arrives', () => {
  it('keeps both', async () => {
    let written: Record<string, Promise<Blob>> = {};
    vi.stubGlobal(
      'ClipboardItem',
      class {
        constructor(items: Record<string, Promise<Blob>>) {
          written = items;
        }
      },
    );
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { write: () => Promise.resolve() },
    });
    // The copy goes first: nothing has been loaded in this file yet.
    const { element, grid } = await mount();
    const copy = clipboardEvent('copy', {});
    grid.dispatchEvent(copy.event);
    expect(copy.event.defaultPrevented).toBe(true);
    const paste = clipboardEvent('paste', { 'text/plain': '1\t2' });
    grid.dispatchEvent(paste.event);
    paste.end();
    expect(await (await written['text/plain']!).text()).toBe('7');
    await vi.waitFor(() => expect(element.getCell('B1')?.value).toBe(2));
  });
});
