import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import { field, settle, typeInto } from './in-place-editor-testkit.js';

async function make(props: Record<string, unknown>): Promise<WarInPlaceEditor> {
  const s = document.createElement('war-in-place-editor');
  s.label = 'Name';
  s.value = 'Ada Lovelace';
  Object.assign(s, props);
  document.body.append(s);
  await s.updateComplete;
  return s;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A05 features', () => {
  it('INPL-A05-F01 Compound editor with several fields', async () => {
    const s = await make({
      type: 'compound',
      value: { first: 'Ada', last: 'Lovelace' },
      fields: [
        { name: 'first', label: 'First' },
        { name: 'last', label: 'Last' },
      ],
      combine: (values: Record<string, unknown>) =>
        [values.first, values.last].join(' '),
    });
    s.startEdit();
    await s.updateComplete;
    const inputs = s.shadowRoot?.querySelectorAll(
      'input.field',
    ) as NodeListOf<HTMLInputElement>;
    const second = inputs[1] as HTMLInputElement;
    second.value = 'Byron';
    second.dispatchEvent(new Event('input', { bubbles: true }));
    await settle(s);
    await s.save();
    expect(inputs).toHaveLength(2);
    expect(s.value).toEqual({ first: 'Ada', last: 'Byron' });
    expect(s.displayValue).toBe('Ada Byron');
  });

  it('INPL-A05-F02 Address and structured text', async () => {
    const s = await make({
      type: 'address',
      value: '',
      debounce: 5,
      loadOptions: (query: string) =>
        Promise.resolve(
          ['1 Main St, Springfield', '1 Main Ave', '9 Elm St'].filter(
            (address) => address.startsWith(query),
          ),
        ),
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '1 Main');
    await new Promise((done) => setTimeout(done, 30));
    await s.updateComplete;
    const found = s.lookupResults;
    await typeInto(s, '1 Main St, Springfield');
    await s.save();
    expect(found).toHaveLength(2);
    expect(s.value).toBe('1 Main St, Springfield');
  });

  it('INPL-A05-F03 Links and URLs', async () => {
    const s = await make({ type: 'url', normalizeUrl: true, value: '' });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'javascript:boom()');
    const bad = await s.save();
    await typeInto(s, 'example.com/a');
    await s.save();
    await settle(s);
    expect(bad).toBe(false);
    expect(s.value).toBe('https://example.com/a');
    expect(s.shadowRoot?.querySelector('a')?.getAttribute('href')).toBe(
      'https://example.com/a',
    );
  });

  it('INPL-A05-F04 Email and phone', async () => {
    const s = await make({ type: 'email', value: '' });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'nope');
    const bad = await s.save();
    const message = s.currentErrors[0];
    await typeInto(s, 'ada@example.com');
    await s.save();
    expect(bad).toBe(false);
    expect(message).toContain('valid email');
    expect(s.value).toBe('ada@example.com');
  });

  it('INPL-A05-F05 Secret and masked values', async () => {
    const s = await make({ type: 'secret', value: 'hunter2', reveal: true });
    const hidden = s.displayValue;
    s.setRevealed(true);
    const shown = s.displayValue;
    expect(hidden).toBe('•'.repeat(7));
    expect(shown).toBe('hunter2');
  });

  it('INPL-A05-F06 Value with unit', async () => {
    const s = await make({
      type: 'number',
      value: 5,
      units: ['kilometer', 'meter'],
      unit: 'kilometer',
      unitFactors: { kilometer: 1000, meter: 1 },
    });
    const metres = await s.convertTo('meter');
    s.startEdit();
    await s.updateComplete;
    expect(metres).toBe(5000);
    expect(s.shadowRoot?.querySelector('select.field')).toBeTruthy();
  });

  it('INPL-A05-F07 Key-value and object editing', async () => {
    const s = await make({ type: 'keyvalue', value: { a: '1' } });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'a=1\nb=2');
    await s.save();
    expect(s.value).toEqual({ a: '1', b: '2' });
    expect(s.displayValue).toBe('a: 1; b: 2');
  });

  it('INPL-A05-F08 List of values', async () => {
    const s = await make({ type: 'list', value: ['x'], maxItems: 2 });
    s.startEdit();
    await s.updateComplete;
    s.addTag('y');
    const over = s.addTag('z');
    s.removeTag(0);
    await s.save();
    expect(over).toBe(false);
    expect(s.value).toEqual(['y']);
  });

  it('INPL-A05-F09 Mentions and references', async () => {
    const s = await make({
      mentions: ['ada', 'grace', 'alan'],
      triggerChars: ['@'],
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'hi @g');
    const grace = s.mentionSuggestions();
    await typeInto(s, 'hi @a');
    const a = s.mentionSuggestions();
    expect(grace).toEqual(['grace']);
    expect(a).toEqual(['ada', 'alan']);
  });

  it('INPL-A05-F10 Duration and time values', async () => {
    const s = await make({ type: 'duration', value: 5400 });
    const shown = s.displayValue;
    s.startEdit();
    await s.updateComplete;
    const draft = field(s).value;
    await typeInto(s, 'abc');
    const bad = await s.save();
    await typeInto(s, '2h');
    await s.save();
    expect(shown).toBe('1h 30m');
    expect(draft).toBe('1h 30m');
    expect(bad).toBe(false);
    expect(s.value).toBe(7200);
  });

  it('INPL-A05-F11 Geographic and map points', async () => {
    const s = await make({ type: 'location', value: { lat: 4.5, lng: -74 } });
    s.startEdit();
    await s.updateComplete;
    const draft = field(s).value;
    await typeInto(s, '91, 0');
    const bad = await s.save();
    await typeInto(s, '40.4, -3.7');
    await s.save();
    expect(draft).toBe('4.5, -74');
    expect(bad).toBe(false);
    expect(s.value).toEqual({ lat: 40.4, lng: -3.7 });
  });

  it('INPL-A05-F12 Inline editing with live preview', async () => {
    const s = await make({
      preview: true,
      previewTemplate: (draft: unknown) =>
        typeof draft === 'string' ? draft.toUpperCase() : '',
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'grace');
    expect(
      s.shadowRoot?.querySelector('[part=preview]')?.textContent?.trim(),
    ).toBe('GRACE');
  });
});
