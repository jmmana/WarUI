import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteEntryKey,
  autoCompleteNormalizeEntry,
  autoCompleteTokenize,
} from './autocomplete-entry.js';
import { WarAutocomplete } from './war-autocomplete.js';

async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = ['Apple', 'Banana'];
  el.multiple = true;
  el.freeSolo = true;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const input = (el: WarAutocomplete) =>
  el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
async function type(el: WarAutocomplete, text: string) {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}
afterEach(() => document.body.replaceChildren());

describe('entry helpers', () => {
  it('normalises, keys and tokenises with quotes and full-width commas', () => {
    expect(
      autoCompleteNormalizeEntry('  A   B ', {
        collapseWhitespace: true,
        entryCase: 'lower',
      }),
    ).toBe('a b');
    expect(autoCompleteEntryKey('Árbol', 'accent-insensitive')).toBe('arbol');
    expect(autoCompleteTokenize('a, "b,c"，d')).toEqual(['a', 'b,c', 'd']);
    expect(autoCompleteTokenize('a b;c', /[ ;]/)).toEqual(['a', 'b', 'c']);
  });
});

describe('A08 free-solo entries', () => {
  it('F10/F11 comma and custom separators tokenise while typing', async () => {
    const el = await create((e) => {
      e.tokenSeparators = [',', ';'];
    });
    await type(el, 'x,y;z');
    expect(el.selection).toEqual(['x', 'y']);
    await type(el, 'w，');
    expect(el.selection).toContain('w');
  });
  it('F09/F15/F16 normalises and rejects duplicates by comparison rule', async () => {
    const el = await create((e) => {
      e.entryCase = 'lower';
    });
    expect(el.createItem('  Kiwi ')).toBe(true);
    expect(el.createItem('KIWI')).toBe(false);
    expect(el.selection).toEqual(['kiwi']);
  });
  it('F17 text equal to an option selects that option', async () => {
    const el = await create();
    el.createItem('apple');
    expect(el.selection).toEqual(['Apple']);
    expect(el.isCreated('Apple')).toBe(false);
  });
  it('F18 limits', async () => {
    const el = await create((e) => {
      e.maxCreated = 1;
      e.maxEntryLength = 4;
    });
    expect(el.createItem('toolong')).toBe(false);
    expect(el.createItem('ok')).toBe(true);
    expect(el.createItem('two')).toBe(false);
  });
  it('F07 sync validation rejects with an event', async () => {
    const msgs: unknown[] = [];
    const el = await create((e) => {
      e.validateEntry = (t) => (t.includes('@') ? true : 'not an email');
    });
    el.addEventListener('war-entry-rejected', (e) =>
      msgs.push((e as CustomEvent<{ message: string }>).detail.message),
    );
    expect(el.createItem('a')).toBe(false);
    expect(el.createItem('a@b.c')).toBe(true);
    expect(msgs).toEqual(['not an email']);
  });
  it('F08 async validation accepts later', async () => {
    const el = await create((e) => {
      e.validateEntry = () => Promise.resolve(true);
    });
    el.createItem('later');
    await Promise.resolve();
    await Promise.resolve();
    expect(el.selection).toEqual(['later']);
  });
  it('F20 keeps invalid entries as flagged tokens and clears them', async () => {
    const el = await create((e) => {
      e.invalidBehavior = 'keep';
      e.validateEntry = () => false;
    });
    el.createItem('bad');
    expect(el.getTokens()[0]?.invalid).toBe(true);
    el.clearInvalid();
    expect(el.selection).toEqual([]);
  });
  it('F06 async create is pending then final, and rolls back on failure', async () => {
    const ok = await create((e) => {
      e.onCreate = () => Promise.resolve();
    });
    ok.createItem('n1');
    expect(ok.getTokens()[0]?.pending).toBe(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(ok.getTokens()[0]?.pending).toBe(false);
    const bad = await create((e) => {
      e.onCreate = () => Promise.reject(new Error('x'));
    });
    bad.createItem('n2');
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(bad.selection).toEqual([]);
  });
  it('F04/F05 creatable row creates the typed text', async () => {
    const el = await create((e) => {
      e.multiple = false;
      e.creatable = true;
      e.createOptionLabel = (t) => `Add ${t}`;
    });
    await type(el, 'zzz');
    el.show();
    await el.updateComplete;
    const row = el.shadowRoot!.querySelector<HTMLElement>('[part=create-row]')!;
    expect(row.textContent.trim()).toBe('Add zzz');
    row.click();
    expect(el.selectedValue).toBe('zzz');
  });
  it('F12/F13 tokenize() handles CSV with quotes; F25 API', async () => {
    const el = await create();
    expect(el.tokenize('a,"b,c"\nd')).toBe(3);
    expect(el.getTokens().map((t) => t.label)).toEqual(['a', 'b,c', 'd']);
    expect(el.getTokens().every((t) => t.created)).toBe(true);
  });
});
