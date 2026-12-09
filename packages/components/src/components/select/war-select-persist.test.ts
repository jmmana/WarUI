import { afterEach, describe, expect, it } from 'vitest';
import './war-select.js';
import type { WarSelect } from './war-select.js';

const options = ['a', 'b', 'c'];
async function make(props: Record<string, unknown>): Promise<WarSelect> {
  const el = document.createElement('war-select') as WarSelect;
  Object.assign(el, { options, ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('war-select persistence', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('writes and restores the value', async () => {
    const el = await make({ persistKey: 'k' });
    el.setValue('b');
    await el.updateComplete;
    expect(localStorage.getItem('k')).toContain('"value":"b"');
    el.remove();
    expect((await make({ persistKey: 'k' })).value).toBe('b');
  });

  it('reports corrupt and incompatible entries', async () => {
    const reasons: string[] = [];
    document.body.addEventListener('war-persist-error', (e) =>
      reasons.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    localStorage.setItem('k', '{');
    await make({ persistKey: 'k' });
    localStorage.setItem('j', '{"version":9,"state":{"value":"c"}}');
    await make({ persistKey: 'j' });
    expect(reasons).toEqual(['corrupt', 'incompatible']);
  });

  it('takes a typed value from the URL', async () => {
    history.replaceState(null, '', '?n=2');
    const el = await make({
      options: [1, 2],
      persistKey: 'n',
      persistAdapter: 'url',
    });
    expect(el.value).toBe(2);
    el.setValue(1);
    await el.updateComplete;
    expect(location.search).toBe('?n=1');
    history.replaceState(null, '', location.pathname);
  });

  it('undoes and redoes removals', async () => {
    const el = await make({ multiple: true, value: ['a', 'b'], undoDepth: 3 });
    el.setValue(['a']);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=undo]')).toBeTruthy();
    el.undo();
    expect(el.value).toEqual(['a', 'b']);
    el.redo();
    expect(el.value).toEqual(['a']);
  });

  it('offers recent searches again', async () => {
    const el = await make({ searchable: true, recentSearchesMax: 2 });
    el.addRecentSearch('zz');
    el.show();
    await el.updateComplete;
    const first = el.shadowRoot!.querySelector('[part=option]')!;
    expect(first.textContent).toContain('zz');
  });
});
