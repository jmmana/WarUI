import { expect, it } from 'vitest';
import { createFormAdapter, createMemoryForm } from './form-adapter.js';

const rules = {
  email: (v: unknown) => (String(v).includes('@') ? null : 'Enter an email'),
};
it('takes messages and dirty state from the library, including async validators', async () => {
  const form = createMemoryForm(
    { email: 'a@b.c' },
    { email: (v) => Promise.resolve(rules.email(v)) },
  );
  const adapter = createFormAdapter(form);
  expect(adapter.isDirty(['email'])).toBe(false);
  expect(await adapter.editor('email').set('nope')).toBe('Enter an email');
  expect(adapter.isDirty(['email'])).toBe(true);
  adapter.reset();
  expect(adapter.editor('email').value).toBe('a@b.c');
  expect(adapter.isDirty(['email'])).toBe(false);
});
it('submits through the library flow', async () => {
  const sent: unknown[] = [];
  const adapter = createFormAdapter(
    createMemoryForm({ email: 'x' }, rules),
    (v) => sent.push(v),
  );
  expect((await adapter.submit()).valid).toBe(false);
  await adapter.editor('email').set('a@b.c');
  expect((await adapter.submit()).valid).toBe(true);
  expect(sent).toEqual([{ email: 'a@b.c' }]);
});
