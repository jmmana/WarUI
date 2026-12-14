import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteParseScope,
  autoCompleteScopeCounts,
} from './autocomplete-scope.js';
import { WarAutocomplete } from './war-autocomplete.js';

const items = [
  { name: 'Ada', scope: 'people' },
  { name: 'Adapter', scope: 'docs' },
  { name: 'Grace', scope: 'people' },
];
async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = items;
  el.textField = 'name';
  el.valueField = 'name';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  return el;
}
const rows = (el: WarAutocomplete) =>
  [...el.shadowRoot!.querySelectorAll('[role=option]')].map((r) =>
    r.textContent.trim(),
  );
afterEach(() => document.body.replaceChildren());

describe('A06 scopes', () => {
  it('F16 chips narrow the list and fire scope-change', async () => {
    const el = await create((e) => {
      e.scopes = [
        { id: 'people', label: 'People' },
        { id: 'docs', label: 'Docs' },
      ];
    });
    expect(rows(el)).toHaveLength(3);
    let got = '';
    el.addEventListener('war-scope-change', (e) => {
      got = (e as CustomEvent<{ scope: string }>).detail.scope;
    });
    el.shadowRoot!.querySelectorAll<HTMLElement>('[part~=scope]')[2]!.click();
    await el.updateComplete;
    expect(got).toBe('docs');
    expect(rows(el)).toEqual(['Adapter']);
  });
  it('F17 counts follow the query', async () => {
    const el = await create((e) => {
      e.scopes = [
        { id: 'people', label: 'People' },
        { id: 'docs', label: 'Docs' },
      ];
      e.showScopeCounts = true;
    });
    const counts = [...el.shadowRoot!.querySelectorAll('[part=scope-count]')];
    expect(counts.map((c) => c.textContent)).toEqual(['2', '1']);
    expect(
      autoCompleteScopeCounts(items, [{ id: 'docs', label: 'D' }], 'scope'),
    ).toEqual({ docs: 1 });
  });
  it('F18 prefix picks the scope and is stripped', () => {
    expect(autoCompleteParseScope('@ada', { '@': 'people' })).toEqual({
      scope: 'people',
      query: 'ada',
    });
    expect(
      autoCompleteParseScope('x', { '@': 'people' }).scope,
    ).toBeUndefined();
  });
});
