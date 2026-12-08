/* eslint-disable @typescript-eslint/require-await -- stub loaders */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nestAnchorHeadings, renderWarAnchorSsr } from './anchor-model.js';
import { warAnchorDriver, type WarAnchor } from './war-anchor.js';

const items = [
  { id: 'one', label: 'One' },
  { id: 'two', label: 'Two', children: [{ id: 'three', label: 'Three' }] },
  { id: 'gone', label: 'Gone', hidden: true },
];
const wait = () => new Promise((done) => setTimeout(done, 20));

async function create(props: Partial<WarAnchor> = {}) {
  for (const id of ['one', 'two', 'three']) {
    const heading = document.createElement('h2');
    heading.id = id;
    heading.textContent = id;
    document.body.append(heading);
  }
  const el = document.createElement('war-anchor') as WarAnchor;
  Object.assign(el, { items, behavior: 'instant', ...props });
  document.body.append(el);
  await el.updateComplete;
  await wait();
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('WarAnchor', () => {
  it('lists visible links as a navigation landmark', async () => {
    const el = await create();
    expect(warAnchorDriver(el).labels()).toEqual(['One', 'Two', 'Three']);
    expect(
      el.shadowRoot!.querySelector('nav')!.getAttribute('aria-label'),
    ).toBeTruthy();
  });

  it('goes to a section and marks it current', async () => {
    const el = await create();
    const changes = vi.fn();
    el.addEventListener('war-change', changes);
    await warAnchorDriver(el).choose('two');
    expect(el.value).toBe('two');
    expect(changes).toHaveBeenCalled();
    expect(
      el
        .shadowRoot!.querySelector('[data-id="two"]')!
        .getAttribute('aria-current'),
    ).toBe('location');
  });

  it('reports a missing target instead of failing', async () => {
    const el = await create();
    const errors = vi.fn();
    el.addEventListener('war-error', errors);
    expect(await el.goTo('nope')).toBe(false);
    expect(errors).toHaveBeenCalledOnce();
  });

  it('leaves a cancelled navigation to the application', async () => {
    const el = await create();
    el.addEventListener('war-navigate', (event) => event.preventDefault());
    const go = vi.spyOn(el, 'goTo');
    await warAnchorDriver(el).choose('two');
    expect(go).not.toHaveBeenCalled();
  });

  it('discovers headings and reads war-anchor-link children', async () => {
    const found = await create({ items: undefined, autoDiscover: true });
    expect(warAnchorDriver(found).labels()).toEqual(['one', 'two', 'three']);
    const markup = document.createElement('war-anchor') as WarAnchor;
    markup.innerHTML = '<war-anchor-link href="#one">First</war-anchor-link>';
    document.body.append(markup);
    await markup.updateComplete;
    await wait();
    expect(warAnchorDriver(markup).labels()).toEqual(['First']);
  });

  it('loads, fails and retries', async () => {
    let calls = 0;
    const el = await create({
      loadItems: async () => {
        if (!calls++) throw new Error('offline');
        return items;
      },
    });
    expect(el.error).toBeTruthy();
    await el.retry();
    expect(el.error).toBe('');
    expect(el.getState().count).toBe(3);
  });

  it('nests headings by level and neutralises script links', () => {
    const tree = nestAnchorHeadings([
      { id: 'a', label: 'A', level: 2 },
      { id: 'b', label: 'B', level: 3 },
      { id: 'c', label: 'C', level: 2 },
    ]);
    expect(tree.map((item) => item.id)).toEqual(['a', 'c']);
    expect(tree[0]!.children![0]!.id).toBe('b');
    expect(
      renderWarAnchorSsr('x', [
        { id: 'a', label: 'A', href: 'javascript:alert(1)' },
      ]),
    ).not.toContain('javascript:');
  });
});
