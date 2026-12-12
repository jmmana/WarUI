import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  field,
  press,
  settle,
  shadowText,
  typeInto,
} from './in-place-editor-testkit.js';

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

describe('A02 features', () => {
  it('INPL-A02-F01 Single-line text', async () => {
    const s = await make({ type: 'text', maxLength: 5, trim: true });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '  ab  ');
    await s.save();
    expect(s.value).toBe('ab');
  });

  it('INPL-A02-F02 Multi-line text', async () => {
    const s = await make({
      type: 'textarea',
      rows: 2,
      autosize: true,
      value: 'a',
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'a\nb\nc\nd');
    await press(s, 'Enter');
    const open = s.editing;
    await press(s, 'Enter', { ctrlKey: true });
    expect(open).toBe(true);
    expect(s.editing).toBe(false);
    expect(s.value).toBe('a\nb\nc\nd');
  });

  it('INPL-A02-F03 Number and currency', async () => {
    const s = await make({
      type: 'number',
      value: 1234.5,
      min: 0,
      max: 5000,
      currency: 'USD',
      locale: 'en',
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '-5');
    const first = await s.save();
    const errors = s.currentErrors.length;
    await typeInto(s, '42');
    await s.save();
    await settle(s);
    expect(first).toBe(false);
    expect(errors).toBe(1);
    expect(s.value).toBe(42);
    expect(shadowText(s)).toContain('$42.00');
  });

  it('INPL-A02-F04 Date, time and range', async () => {
    const s = await make({ type: 'date', value: '2026-12-12' });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '2027-01-15');
    await s.save();
    await settle(s);
    expect(s.value).toBe('2027-01-15');
    expect(shadowText(s)).toContain('2027');
  });

  it('INPL-A02-F05 Select and multi-select', async () => {
    const s = await make({
      type: 'select',
      value: 'a',
      options: [
        { value: 'a', label: 'Alpha' },
        { value: 'b', label: 'Beta' },
      ],
    });
    s.startEdit();
    await s.updateComplete;
    const choice = field(s) as unknown as HTMLSelectElement;
    choice.value = 'b';
    choice.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(s);
    await s.save();
    await settle(s);
    const single = shadowText(s);
    s.multiple = true;
    s.value = ['a', 'b'];
    await s.updateComplete;
    expect(single).toContain('Beta');
    expect(s.displayValue).toBe('Alpha, Beta');
  });

  it('INPL-A02-F06 Checkbox, switch and rating', async () => {
    const s = await make({ type: 'rating', value: 2 });
    s.startEdit();
    await s.updateComplete;
    (s.shadowRoot?.querySelectorAll('[role=radio]')[3] as HTMLElement).click();
    await settle(s);
    await s.save();
    expect(s.value).toBe(4);
    expect(s.displayValue).toBe('★★★★☆');
  });

  it('INPL-A02-F07 Rich text and markdown', async () => {
    const s = await make({ type: 'richtext', value: '<b>Hi</b>' });
    s.startEdit();
    await s.updateComplete;
    s.setDraft(
      '<b>Hi</b><script>boom()</script><img src="x" onerror="boom()">',
    );
    await s.save();
    expect(String(s.value)).toContain('<b>Hi</b>');
    expect(String(s.value)).not.toContain('<script');
    expect(String(s.value)).not.toContain('onerror');
  });

  it('INPL-A02-F08 Tags and token input', async () => {
    const s = await make({ type: 'tags', value: ['a'], maxTags: 3 });
    s.startEdit();
    await s.updateComplete;
    s.addTag('b');
    const duplicate = s.addTag('b');
    s.addTag('c');
    const over = s.addTag('d');
    await s.save();
    expect(duplicate).toBe(false);
    expect(over).toBe(false);
    expect(s.value).toEqual(['a', 'b', 'c']);
  });

  it('INPL-A02-F09 Autocomplete and remote lookup', async () => {
    const s = await make({
      type: 'autocomplete',
      value: '',
      debounce: 5,
      loadOptions: (query: string) =>
        Promise.resolve(
          ['apple', 'apricot', 'banana'].filter((name) =>
            name.startsWith(query),
          ),
        ),
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'ap');
    await new Promise((done) => setTimeout(done, 30));
    await s.updateComplete;
    expect(s.lookupResults).toEqual(['apple', 'apricot']);
  });

  it('INPL-A02-F10 Colour, file and image editors', async () => {
    const s = await make({
      type: 'color',
      value: `#${(0x112233).toString(16)}`,
    });
    s.startEdit();
    await s.updateComplete;
    const next = `#${(0x445566).toString(16)}`;
    await typeInto(s, next);
    await s.save();
    expect(s.value).toBe(`#${(0x445566).toString(16)}`);
  });

  it('INPL-A02-F11 Custom editor component', async () => {
    const s = await make({ type: 'custom' });
    const input = document.createElement('input');
    input.slot = 'editor';
    s.append(input);
    s.startEdit();
    await s.updateComplete;
    s.setDraft('from slot');
    await s.save();
    expect(s.value).toBe('from slot');
    expect(input.slot).toBe('editor');
  });

  it('INPL-A02-F12 Value formatting and parsing', async () => {
    const s = await make({
      value: 1999,
      formatValue: (value: unknown) => `${Number(value) / 100} USD`,
      parseValue: (text: string) => Math.round(parseFloat(text) * 100),
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '25.5');
    await s.save();
    expect(s.value).toBe(2550);
    expect(s.displayValue).toBe('25.5 USD');
  });
});
