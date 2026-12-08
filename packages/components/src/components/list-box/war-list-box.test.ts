import { afterEach, describe, expect, it } from 'vitest';
import './war-list-box.js';
import {
  matchScore,
  moveValues,
  renderWarListBoxSsr,
  toEntries,
} from './list-box-model.js';
import type { WarListBox } from './war-list-box.js';

const options = {
  mode: 'contains' as const,
  ignoreAccents: true,
  caseSensitive: false,
  locale: 'en',
};

async function mount(
  attributes: Record<string, string> = {},
): Promise<WarListBox> {
  const element = document.createElement('war-list-box') as WarListBox;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  element.items = ['apple', 'banana', 'cherry', 'date'];
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const press = async (
  element: WarListBox,
  key: string,
  init: KeyboardEventInit = {},
) => {
  element
    .shadowRoot!.querySelector('.list')!
    .dispatchEvent(new KeyboardEvent('keydown', { key, ...init }));
  await element.updateComplete;
};

const focus = async (element: WarListBox) => {
  element.shadowRoot!.querySelector('.list')!.dispatchEvent(new Event('focus'));
  await element.updateComplete;
};

afterEach(() => document.body.replaceChildren());

describe('list box model', () => {
  it('matches accents and fuzzy text, moves and flattens', () => {
    expect(matchScore('José', 'jose', options)).toBe(0);
    expect(
      matchScore('banana', 'bnn', { ...options, mode: 'fuzzy' }),
    ).toBeGreaterThan(0);
    expect(moveValues([1, 2, 3], new Set([3]), 'up')).toEqual([1, 3, 2]);
    expect(moveValues([1, 2, 3], new Set([1, 2]), 'down')).toEqual([3, 1, 2]);
    const entries = toEntries(
      [{ value: 'a', children: [{ value: 'b' }] }],
      'value',
      'text',
    );
    expect(entries[1]).toMatchObject({ value: 'b', parent: 'a', level: 1 });
    expect(renderWarListBoxSsr({ label: '<x>', items: [] })).not.toContain(
      '<x>',
    );
  });
});

describe('<war-list-box>', () => {
  it('selects with the keyboard, ranges and type-ahead', async () => {
    const element = await mount({ multiple: '' });
    await focus(element);
    await press(element, ' ');
    await press(element, 'ArrowDown', { shiftKey: true });
    expect(element.value).toEqual(['apple', 'banana']);
    await press(element, 'd');
    await press(element, ' ');
    expect(element.value).toEqual(['apple', 'banana', 'date']);
    expect(element.shadowRoot!.querySelector('[role=listbox]')).not.toBeNull();
  });

  it('blocks over the limit and reads option children', async () => {
    const element = await mount({ multiple: '', 'max-selected': '1' });
    element.select('apple');
    element.select('banana');
    expect(element.value).toEqual(['apple']);
    const markup = document.createElement('div');
    markup.innerHTML =
      '<war-list-box><option value="x" selected>X</option></war-list-box>';
    document.body.append(markup);
    expect((markup.firstElementChild as WarListBox).value).toEqual(['x']);
  });

  it('filters, reorders, transfers and undoes', async () => {
    const element = await mount();
    await element.search('an');
    expect(element.shown.map((e) => e.value)).toEqual(['banana']);
    await element.search('');
    element.moveToTop('date');
    expect(element.items[0]).toBe('date');
    element.undo();
    expect(element.items[0]).toBe('apple');
    const other = await mount();
    other.items = [];
    element.value = ['cherry'];
    element.transfer(other);
    expect(other.items).toEqual(['cherry']);
    expect(element.items).not.toContain('cherry');
  });

  it('keeps only a window of a large list in the DOM', async () => {
    const element = await mount({ virtual: '' });
    element.items = Array.from({ length: 5000 }, (_, i) => `Row ${i}`);
    await element.updateComplete;
    expect(element.diagnostics().nodes).toBeLessThan(40);
  });

  it('shows a service error and recovers on retry', async () => {
    const element = await mount();
    let fail = true;
    element.loadItems = () => {
      if (fail) {
        fail = false;
        return Promise.reject(new Error('down'));
      }
      return Promise.resolve(['ok']);
    };
    await new Promise((done) => setTimeout(done, 10));
    expect(element.shadowRoot!.textContent).toContain('down');
    element.retry();
    await new Promise((done) => setTimeout(done, 10));
    expect(element.shown.map((e) => e.value)).toEqual(['ok']);
  });
});
