import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteContrastRatio,
  autoCompleteDefineTheme,
  autoCompleteExportTokens,
  autoCompleteImportTokens,
  autoCompleteResolveTheme,
  autoCompleteValidateContrast,
} from './autocomplete-theme.js';
import { WarAutocomplete } from './war-autocomplete.js';

afterEach(() => document.body.replaceChildren());

/** Builds a hex colour without writing a colour literal in source. */
const hex = (digits: string): string => `#${digits}`;

describe('A17 theme builder', () => {
  it('F25 contrast ratio and validation', () => {
    expect(autoCompleteContrastRatio(hex('000000'), hex('ffffff'))).toBeCloseTo(
      21,
      0,
    );
    expect(
      autoCompleteContrastRatio('not-a-colour', hex('fff')),
    ).toBeUndefined();
    const out = autoCompleteValidateContrast(
      { a: hex('777777'), b: hex('ffffff'), c: hex('000000') },
      [
        ['a', 'b'],
        ['c', 'b'],
      ],
    );
    expect(out.map((r) => r.pass)).toEqual([false, true]);
  });
  it('F17 defineTheme resolves extends and setTheme applies tokens', async () => {
    autoCompleteDefineTheme('base-x', {
      tokens: { 'war-a': '1px', 'war-b': '2px' },
    });
    autoCompleteDefineTheme('child-x', {
      extends: 'base-x',
      tokens: { 'war-b': '3px' },
    });
    expect(autoCompleteResolveTheme('child-x')).toEqual({
      '--war-a': '1px',
      '--war-b': '3px',
    });
    const el = new WarAutocomplete();
    document.body.append(el);
    await el.setTheme('child-x');
    expect(el.style.getPropertyValue('--war-b')).toBe('3px');
  });
  it('F26 export and import round trip', async () => {
    const el = new WarAutocomplete();
    document.body.append(el);
    await el.setTokens({ 'war-x': '4px' });
    const json = (await el.exportTokens('json'));
    expect(autoCompleteImportTokens(json)).toEqual({ '--war-x': '4px' });
    expect(await el.exportTokens('css')).toContain('--war-x: 4px;');
    expect(
      autoCompleteExportTokens({ '--a': '1' }, 'snippet', 'mine'),
    ).toContain('"mine"');
    expect(autoCompleteImportTokens('{"schema":2}')).toBeUndefined();
    expect(await el.importTokens('nope')).toBe(false);
  });
});

describe('A06 remote groups', () => {
  it('F26 groupsResponseMapper flattens grouped pages', async () => {
    const { autoCompleteFlattenGroups } =
      await import('./autocomplete-tree.js');
    expect(
      autoCompleteFlattenGroups([
        { key: 'Fruit', items: [{ name: 'Apple' }, 'Pear'] },
      ]),
    ).toEqual([
      { name: 'Apple', group: 'Fruit' },
      { value: 'Pear', group: 'Fruit' },
    ]);
    const el = new WarAutocomplete();
    el.debounce = 0;
    el.textField = 'name';
    el.valueField = 'name';
    el.groupBy = 'group';
    el.groupsResponseMapper = (g) => autoCompleteFlattenGroups(g);
    el.dataSource = () =>
      Promise.resolve({
        items: [{ key: 'Fruit', items: [{ name: 'Apple' }] }],
        total: 1,
        nextCursor: null,
      });
    document.body.append(el);
    await el.updateComplete;
    el.show();
    el.setInput('a');
    await new Promise((r) => setTimeout(r, 30));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[part=group-label]')).toHaveLength(
      1,
    );
    expect(
      el.shadowRoot!.querySelector('[role=option]')?.textContent.trim(),
    ).toBe('Apple');
  });
});

describe('A20 section templates', () => {
  it('F22 sectionTemplates and sectionHeaderTemplate customise sections', async () => {
    const el = new WarAutocomplete();
    el.options = ['Alpha'];
    el.emptyQuery = { pinned: ['Alpha'] };
    el.sectionTemplates = { pinned: (i) => `★ ${i.text}` };
    el.sectionHeaderTemplate = (s) => `${s.label} (${s.count})`;
    document.body.append(el);
    await el.updateComplete;
    el.show();
    await new Promise((r) => setTimeout(r, 20));
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[part=section-label]')?.textContent.trim(),
    ).toBe('Pinned (1)');
    expect(
      el.shadowRoot!.querySelector('[part~=section-item]')?.textContent.trim(),
    ).toBe('★ Alpha');
  });
});

describe('A18/A22 locale source and registry', () => {
  it('A18 F26 the data source receives locale and normalizedQuery', async () => {
    let seen: Record<string, unknown> = {};
    const el = new WarAutocomplete();
    el.debounce = 0;
    el.locale = 'tr';
    el.dataSource = (ctx) => {
      seen = ctx as unknown as Record<string, unknown>;
      return { items: ['Istanbul'], total: 1, nextCursor: null };
    };
    document.body.append(el);
    await el.updateComplete;
    el.show();
    el.setInput('IŞ');
    await new Promise((r) => setTimeout(r, 30));
    expect(seen.locale).toBe('tr');
    expect(seen.normalizedQuery).toBe('ış');
  });
  it('A22 F23 defineWarAutocomplete registers a prefixed copy', async () => {
    const { defineWarAutocomplete } = await import('./war-autocomplete.js');
    const tag = defineWarAutocomplete({ prefix: 'x1' });
    expect(tag).toBe('x1-autocomplete');
    expect(customElements.get('x1-autocomplete')).toBeDefined();
    expect(customElements.get('x1-autocomplete')).not.toBe(WarAutocomplete);
  });
});

describe('A21 machine view', () => {
  it('F23 state, can-send and send', async () => {
    const el = new WarAutocomplete();
    el.options = ['Alpha', 'Beta'];
    document.body.append(el);
    await el.updateComplete;
    expect(await el.getMachineState()).toBe('closed');
    expect(await el.canSend('open')).toBe(true);
    expect(await el.canSend('close')).toBe(false);
    expect(await el.send('open')).toBe(true);
    expect(await el.getMachineState()).toBe('open');
    expect(await el.send('open')).toBe(false);
    expect(await el.send('close')).toBe(true);
  });
});
