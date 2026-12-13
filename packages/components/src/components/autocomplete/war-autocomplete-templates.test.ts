import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteAvatarSlot,
  autoCompleteFindRanges,
  autoCompleteInitials,
} from './autocomplete-templates.js';
import { WarAutocomplete } from './war-autocomplete.js';

async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  return el;
}
const rows = (el: WarAutocomplete) => [
  ...el.shadowRoot!.querySelectorAll('[role=option]'),
];
afterEach(() => document.body.replaceChildren());

type P = { name: string; kind: string; img?: string; team?: string };
const people: P[] = [
  { name: 'Ada Lovelace', kind: 'person', img: '', team: 'A' },
  { name: 'build.sh', kind: 'file', team: 'B' },
];

describe('A05 templates', () => {
  it('F02/F17 optionTemplate receives state and keeps the row ARIA', async () => {
    const el = await create((e) => {
      e.options = people;
      e.textField = 'name';
      e.valueField = 'name';
      e.value = 'Ada Lovelace';
      e.optionTemplate = (c) => `${c.index}:${c.label}:${String(c.selected)}`;
    });
    expect(rows(el)[0]?.textContent.trim()).toBe('0:Ada Lovelace:true');
    expect(rows(el)[0]?.getAttribute('role')).toBe('option');
  });
  it('F21 picks a template per type', async () => {
    const el = await create((e) => {
      e.options = people;
      e.textField = 'name';
      e.templateKeyField = 'kind';
      e.optionTemplates = {
        person: (c) => `P ${c.label}`,
        file: (c) => `F ${c.label}`,
      };
    });
    expect(rows(el).map((r) => r.textContent.trim())).toEqual([
      'P Ada Lovelace',
      'F build.sh',
    ]);
  });
  it('F15 group header template and sticky flag', async () => {
    const el = await create((e) => {
      e.options = people;
      e.textField = 'name';
      e.groupBy = 'team';
      e.stickyGroupHeaders = true;
      e.groupHeaderTemplate = (g) => `${g.label} (${g.count})`;
    });
    expect(
      el.shadowRoot!.querySelector('[part=group-label]')?.textContent.trim(),
    ).toBe('A (1)');
    expect(el.hasAttribute('sticky-group-headers')).toBe(true);
  });
  it('F05 avatar falls back to initials', async () => {
    const el = await create((e) => {
      e.options = people;
      e.textField = 'name';
      e.avatarField = 'img';
    });
    expect(
      el.shadowRoot!.querySelector('[part~=avatar]')?.textContent.trim(),
    ).toBe('AL');
  });
  it('F11 noResultsTemplate gets the query', async () => {
    const el = await create((e) => {
      e.options = ['a'];
      e.noResultsTemplate = (q) => `Create "${q}"`;
    });
    const f = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    f.value = 'zz';
    f.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=empty]')?.textContent).toContain(
      'Create "zz"',
    );
  });
  it('F24 labels with markup stay text', async () => {
    const el = await create((e) => {
      e.options = ['<img src=x onerror=alert(1)>'];
    });
    expect(el.shadowRoot!.querySelector('[role=option] img')).toBeNull();
  });
  it('F19 helpers', () => {
    expect(autoCompleteFindRanges('banana', 'an')).toEqual([
      [1, 3],
      [3, 5],
    ]);
    expect(autoCompleteInitials('ada king lovelace')).toBe('AL');
    expect(autoCompleteAvatarSlot('x')).toBe(autoCompleteAvatarSlot('x'));
  });
});

describe('A05 highlighter and bidi', () => {
  it('F08 highlighter supplies the ranges', async () => {
    const el = await create((e) => {
      e.options = ['New York City'];
      e.highlight = true;
      e.highlighter = () => [
        [0, 1],
        [4, 5],
      ];
    });
    expect(
      [...el.shadowRoot!.querySelectorAll('mark')].map((m) => m.textContent),
    ).toEqual(['N', 'Y']);
  });
  it('F25 isolateBidi wraps the label in bdi', async () => {
    const el = await create((e) => {
      e.options = ['كتاب X-1'];
      e.isolateBidi = true;
    });
    expect(rows(el)[0]?.querySelector('bdi')?.textContent).toBe('كتاب X-1');
  });
});
