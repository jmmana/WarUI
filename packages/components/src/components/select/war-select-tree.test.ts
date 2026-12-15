import { afterEach, describe, expect, it } from 'vitest';
import './war-select.js';
import type { WarSelect } from './war-select.js';

const options = [
  {
    value: 'fruit',
    label: 'Fruit',
    children: [
      { value: 'apple', label: 'Apple' },
      { value: 'kiwi', label: 'Kiwi' },
    ],
  },
  { value: 'far', label: 'Far', hasChildren: true },
];

async function make(props: Record<string, unknown> = {}): Promise<WarSelect> {
  const el = document.createElement('war-select') as WarSelect;
  Object.assign(el, { options, tree: true, searchable: true, ...props });
  document.body.append(el);
  el.show();
  await el.updateComplete;
  return el;
}
const labels = async (el: WarSelect) => {
  await el.updateComplete;
  return [...el.shadowRoot!.querySelectorAll('[part=option]')].map(
    (o) => /Apple|Kiwi|Fruit|Far|Deep/.exec(o.textContent ?? '')?.[0],
  );
};

describe('war-select tree', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('expands, reveals and searches with ancestors', async () => {
    const el = await make();
    expect(await labels(el)).toEqual(['Fruit', 'Far']);
    el.toggleNode('fruit');
    expect(await labels(el)).toEqual(['Fruit', 'Apple', 'Kiwi', 'Far']);
    await el.collapseAll();
    el.search('kiw');
    expect(await labels(el)).toEqual(['Fruit', 'Kiwi']);
  });

  it('cascades and reports a strategy', async () => {
    const el = await make({ multiple: true, cascade: true });
    el.shadowRoot!.querySelector<HTMLElement>('[part=option]')!.click();
    await el.updateComplete;
    expect(el.value).toEqual(['fruit', 'apple', 'kiwi']);
    expect(await el.getTreeValue('leaf')).toEqual(['apple', 'kiwi']);
    expect(await el.getTreeValue('parent')).toEqual(['fruit']);
  });

  it('loads children once opened', async () => {
    const el = await make({
      childLoader: () => Promise.resolve([{ value: 'd', label: 'Deep' }]),
    });
    el.toggleNode('far');
    await new Promise((r) => setTimeout(r));
    expect(await labels(el)).toEqual(['Fruit', 'Far', 'Deep']);
  });
});
