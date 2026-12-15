import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

const flush = async (el: WarAutocomplete) => {
  for (let i = 0; i < 6; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
};
async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = ['Apple', 'Banana', 'Cherry'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  await flush(el);
  el.show();
  await flush(el);
  return el;
}
const rows = (el: WarAutocomplete, section: string) =>
  [...el.shadowRoot!.querySelectorAll(`[data-section=${section}]`)].map((r) =>
    r.textContent.replace('×', '').trim(),
  );
afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A20 recent and empty-query sections', () => {
  it('F01/F04 records picks, newest first, capped by maxItems', async () => {
    const el = await create((e) => {
      e.recentSearches = { maxItems: 2 };
    });
    el.recordRecent('Apple');
    el.recordRecent('Banana');
    el.recordRecent('Cherry');
    el.recordRecent('Banana');
    await flush(el);
    expect(await el.getRecent()).toEqual(['Banana', 'Cherry']);
    expect(rows(el, 'recent')).toEqual(['Banana', 'Cherry']);
  });
  it('F05/F06 removes one recent and clears all', async () => {
    const el = await create((e) => {
      e.recentSearches = {};
    });
    el.recordRecent('Apple');
    el.recordRecent('Banana');
    await flush(el);
    el.shadowRoot!.querySelector<HTMLElement>('[part=recent-remove]')!.click();
    await flush(el);
    expect(await el.getRecent()).toEqual(['Apple']);
    el.shadowRoot!.querySelector<HTMLElement>('[part=history-clear]')!.click();
    await flush(el);
    expect(await el.getRecent()).toEqual([]);
  });
  it('F02 persists only when storage is given', async () => {
    const el = await create((e) => {
      e.recentSearches = { namespace: 'ac-test', storage: localStorage };
    });
    el.recordRecent('Apple');
    expect(Object.keys(localStorage).some((k) => k.includes('ac-test'))).toBe(
      true,
    );
  });
  it('F07/F08/F09 pinned and popular sections in a chosen order', async () => {
    const el = await create((e) => {
      e.emptyQuery = {
        pinned: ['Home'],
        popular: () => ['Hot'],
        order: ['popular', 'pinned'],
      };
    });
    const labels = [
      ...el.shadowRoot!.querySelectorAll('[part=section-label]'),
    ].map((l) => l.textContent.trim());
    expect(labels).toEqual(['Popular', 'Pinned']);
  });
  it('F15 sensitive values are not recorded and private mode records nothing', async () => {
    const el = await create((e) => {
      e.recentSearches = { isSensitive: (t) => t.includes('@') };
    });
    el.recordRecent('a@b.c');
    el.recordRecent('ok');
    expect(await el.getRecent()).toEqual(['ok']);
    const priv = await create((e) => {
      e.recentSearches = { private: true };
    });
    priv.recordRecent('x');
    expect(await priv.getRecent()).toEqual([]);
  });
  it('F17 provider contexts follow suggestionContext', async () => {
    const el = await create((e) => {
      e.suggestionContext = 'people';
      e.suggestionProviders = [
        {
          id: 'p',
          label: 'People',
          contexts: ['people'],
          items: () => [{ text: 'Ann', section: 'p' }],
        },
        {
          id: 'f',
          label: 'Files',
          contexts: ['files'],
          items: () => [{ text: 'a.txt', section: 'f' }],
        },
      ];
    });
    expect(rows(el, 'p')).toEqual(['Ann']);
    expect(rows(el, 'f')).toEqual([]);
  });
  it('picking a recent fills the field', async () => {
    const el = await create((e) => {
      e.recentSearches = {};
    });
    el.recordRecent('Cherry');
    await flush(el);
    el.shadowRoot!.querySelector<HTMLElement>('[data-section=recent]')!.click();
    expect(el.selectedValue).toBe('Cherry');
  });
});
