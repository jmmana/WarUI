import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  field,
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

describe('A04 features', () => {
  it('INPL-A04-F01 Built-in rules', async () => {
    const s = await make({ required: true, pattern: '[a-z]+', minLength: 2 });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '');
    const empty = await s.save();
    const first = s.currentErrors[0];
    await typeInto(s, 'A1');
    const bad = await s.save();
    const second = s.currentErrors.join(' ');
    await typeInto(s, 'ab');
    await s.save();
    expect(empty).toBe(false);
    expect(first).toBe('This field is required');
    expect(bad).toBe(false);
    expect(second).toContain('wrong format');
    expect(s.value).toBe('ab');
  });

  it('INPL-A04-F02 Custom synchronous validators', async () => {
    const s = await make({
      validators: [
        (value: unknown) =>
          typeof value === 'string' && value.includes('@')
            ? null
            : 'Needs an @',
      ],
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'abc');
    const bad = await s.save();
    const message = s.currentErrors[0];
    await typeInto(s, 'a@b');
    await s.save();
    expect(bad).toBe(false);
    expect(message).toBe('Needs an @');
    expect(s.value).toBe('a@b');
  });

  it('INPL-A04-F03 Asynchronous validators', async () => {
    const s = await make({
      asyncValidator: (value: unknown) =>
        Promise.resolve(value === 'taken' ? 'Already taken' : null),
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'taken');
    const bad = await s.save();
    const message = s.currentErrors[0];
    await typeInto(s, 'free');
    await s.save();
    expect(bad).toBe(false);
    expect(message).toBe('Already taken');
    expect(s.value).toBe('free');
  });

  it('INPL-A04-F04 Validation timing', async () => {
    const s = await make({ validateOn: 'input', required: true });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '');
    expect(s.currentErrors).toHaveLength(1);
    expect(s.editing).toBe(true);
  });

  it('INPL-A04-F05 Error message display', async () => {
    const s = await make({
      required: true,
      messages: { required: 'Please fill this in' },
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '');
    await s.save();
    await settle(s);
    expect(shadowText(s)).toContain('Please fill this in');
    expect(
      s.shadowRoot?.querySelector('[part=error]')?.getAttribute('role'),
    ).toBe('alert');
  });

  it('INPL-A04-F06 Preventing invalid commits', async () => {
    const s = await make({ required: true, blockInvalid: true });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '');
    const kept = await s.save();
    const stillEditing = s.editing;
    s.blockInvalid = false;
    const forced = await s.save();
    expect(kept).toBe(false);
    expect(stillEditing).toBe(true);
    expect(forced).toBe(true);
    expect(s.value).toBe('');
  });

  it('INPL-A04-F07 Server-side error mapping', async () => {
    const s = await make({
      saveHandler: () =>
        Promise.reject(Object.assign(new Error('dup'), { code: 'E_DUP' })),
      mapError: (error: unknown) =>
        (error as { code?: string }).code === 'E_DUP'
          ? 'Name already used'
          : 'Failed',
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await s.save();
    expect(s.errorMessage).toBe('Name already used');
    expect(s.value).toBe('Ada Lovelace');
  });

  it('INPL-A04-F08 Input filtering and masking', async () => {
    const s = await make({
      mask: '(###) ###-####',
      unmaskValue: true,
      allowedChars: '0-9 ()-',
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, '55a51234567');
    const shown = field(s).value;
    await s.save();
    expect(shown).toBe('(555) 123-4567');
    expect(s.value).toBe('5551234567');
  });

  it('INPL-A04-F09 Warnings and soft rules', async () => {
    const s = await make({
      warningRules: [
        (value: unknown) =>
          typeof value === 'string' && value.length > 8 ? 'Quite long' : null,
      ],
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'a very long name');
    s.validate();
    const warned = s.currentWarnings;
    const ok = await s.save();
    expect(warned).toEqual(['Quite long']);
    expect(ok).toBe(true);
    expect(s.value).toBe('a very long name');
  });

  it('INPL-A04-F10 Cross-field validation', async () => {
    const s = await make({
      relatedTo: () => 'abc',
      validators: [
        (value: unknown, context: { values?: Record<string, unknown> }) =>
          value === context.values?.related ? null : 'Must match',
      ],
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'x');
    const bad = await s.save();
    const message = s.currentErrors[0];
    await typeInto(s, 'abc');
    const ok = await s.save();
    expect(bad).toBe(false);
    expect(message).toBe('Must match');
    expect(ok).toBe(true);
  });

  it('INPL-A04-F11 Character and word counters', async () => {
    const s = await make({ counter: true, maxLength: 10, countBy: 'chars' });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'hello');
    expect(shadowText(s)).toContain('5 of 10');
  });

  it('INPL-A04-F12 Error recovery and reset', async () => {
    const s = await make({});
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'draft');
    s.reset();
    await s.updateComplete;
    const back = s.currentDraft;
    await typeInto(s, 'Grace');
    s.saveHandler = () => Promise.reject(new Error('down'));
    await s.save();
    const failed = s.errorMessage;
    s.saveHandler = () => Promise.resolve('Grace');
    s.retry();
    await settle(s);
    expect(back).toBe('Ada Lovelace');
    expect(failed).toBe('down');
    expect(s.value).toBe('Grace');
  });
});
