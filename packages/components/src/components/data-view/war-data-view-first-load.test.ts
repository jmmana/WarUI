// What a plain list leaves out of its first load still works with only the component entry imported.
import { afterEach, describe, expect, it } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

afterEach(() => document.body.replaceChildren());

const rows = () => Array.from({ length: 4 }, (_, id) => ({ id, name: `Row ${id}`, team: id % 2 ? 'b' : 'a' }));

const settle = async (el: WarDataView) => {
  for (let i = 0; i < 4; i++) {
    await el.updateComplete;
    await new Promise((done) => setTimeout(done, 30));
  }
};

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-data-view') as WarDataView;
  Object.assign(el, { keyField: 'id', data: rows() }, props);
  document.body.append(el);
  await settle(el);
  return el;
}

const find = (el: WarDataView, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector);
const keys = (el: WarDataView) => el.getGroups().map((group) => group.key);

describe('parts loaded on demand with the component entry', () => {
  it('groups are listed and collapse', async () => {
    const el = await mount({ groupBy: 'team' });
    expect(keys(el)).toHaveLength(2);
    expect(el.localGroups).toHaveLength(2);
    el.collapseGroup(['a']);
    await settle(el);
    expect(el.localGroups[0]!.collapsed).toBe(true);
  });
  it('a preset is applied as soon as it is asked for', async () => {
    const el = await mount();
    el.presets = [{ id: 'p', name: 'Twos', v: 1, state: { search: '2' } }];
    expect(el.applyPreset('p')).toBe(true);
    expect(el.applyPreset('missing')).toBe(false);
    await settle(el);
    expect(el.resultCount).toBe(1);
    expect(el.presetModified).toBe(false);
  });
  it('a preset is saved, renamed and deleted without any preset shown', async () => {
    const el = await mount();
    const saved = await el.savePreset('Mine');
    expect(saved!.name).toBe('Mine');
    expect(await el.renamePreset(saved!.id, 'Other')).toBe(true);
    await el.loadPresets();
    expect(el.getPresets()[0]!.name).toBe('Other');
    expect(await el.deletePreset(saved!.id)).toBe(true);
    expect(el.getPresets()).toHaveLength(0);
  });
  it('a provider loads pages and writes are reported', async () => {
    const seen: string[] = [];
    const el = await mount({
      data: undefined,
      dataProvider: {
        load: () => Promise.resolve({ items: rows() }),
        insert: (items: unknown[]) => Promise.resolve(items),
      },
    });
    el.addEventListener('war-mutation-pending', () => seen.push('pending'));
    el.addEventListener('war-mutation-commit', () => seen.push('commit'));
    // The provider code and its first page arrive on their own time.
    for (let i = 0; i < 20 && el.resultCount < 4; i++) await settle(el);
    expect(el.resultCount).toBe(4);
    await el.addItems({ id: 9, name: 'Nine', team: 'a' });
    await settle(el);
    expect(seen).toEqual(['pending', 'commit']);
    expect(el.resultCount).toBe(5);
  });
  it('filter chips and Clear all', async () => {
    const el = await mount({ showFilterChips: true, showClearAll: true });
    el.setSearch('2');
    await settle(el);
    expect(find(el, '[part="chip"]')!.textContent).toContain('2');
    find(el, '[part="clear-all"]')!.click();
    await settle(el);
    expect(find(el, '[part="chip"]')).toBeNull();
  });
  it('the toolbar slot, given at first or later', async () => {
    const first = await mount({ slots: { toolbar: () => 'tools' as never } });
    expect(find(first, '[role="toolbar"]')!.textContent).toContain('tools');
    const later = await mount();
    later.slots = { toolbar: () => 'later' as never };
    await settle(later);
    expect(find(later, '[role="toolbar"]')!.textContent).toContain('later');
  });
});
