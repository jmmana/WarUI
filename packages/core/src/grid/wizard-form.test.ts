import { expect, it } from 'vitest';
import { createWizard } from './wizard-form.js';

const steps = [
  { title: 'Who', fields: ['name'] },
  {
    title: 'Company',
    fields: ['company'],
    when: (v: Readonly<Record<string, unknown>>) => v['type'] === 'b2b',
  },
  { title: 'Plan', fields: ['plan'] },
];
const validate = (
  s: { fields: readonly string[] },
  v: Readonly<Record<string, unknown>>,
) =>
  Object.fromEntries(s.fields.filter((f) => !v[f]).map((f) => [f, 'Required']));
it('blocks Next while the step has errors and keeps earlier values on Back', () => {
  const w = createWizard({ steps, stepValidate: validate });
  expect(w.next().ok).toBe(false);
  w.set('name', 'Ada');
  expect(w.next().ok).toBe(true);
  expect(w.index()).toBe(2);
  expect(w.previous()).toBe(true);
  expect(w.values()['name']).toBe('Ada');
});
it('skips conditional steps and saves all steps as one change', () => {
  const saved: unknown[] = [];
  const w = createWizard({
    steps,
    stepValidate: validate,
    onSave: (v) => saved.push(v),
  });
  w.set('name', 'Ada');
  w.set('type', 'b2b');
  w.next();
  expect(w.index()).toBe(1);
  w.set('company', 'Acme');
  w.next();
  w.set('plan', 'pro');
  expect(w.save().ok).toBe(true);
  expect(saved).toEqual([
    { name: 'Ada', type: 'b2b', company: 'Acme', plan: 'pro' },
  ]);
});
it('returns to an earlier failing step at save and cancel discards edits', () => {
  const w = createWizard({ steps, stepValidate: validate });
  w.set('plan', 'pro');
  expect(w.save()).toMatchObject({ ok: false, step: 0 });
  w.cancel();
  expect(w.values()).toEqual({});
});
