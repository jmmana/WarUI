import { afterEach, describe, expect, it } from 'vitest';
import { createMounted } from './war-form-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('a File written to a text input', () => {
  it('stays in the values until something is typed', async () => {
    const seen: unknown[] = [];
    const form = await createMounted(
      {
        validators: {
          doc: (value: unknown) => {
            seen.push(value);
            return undefined;
          },
        },
      },
      '<input name="doc">',
    );
    const file = new File(['x'], 'a.txt');
    await form.setValue('doc', file);
    await form.validate();
    expect(seen.at(-1)).toBe(file);
    expect((await form.getState()).values['doc']).toBe(file);
    const input = form.querySelector('input')!;
    input.value = 'typed';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect((await form.getState()).values['doc']).toBe('typed');
  });
});
