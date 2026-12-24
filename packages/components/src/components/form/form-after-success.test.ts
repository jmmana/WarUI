/** What the values become after a successful send. */
import { afterEach, describe, expect, it } from 'vitest';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  emitSubmit,
  getField,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Id <input name="id" value="7" /></label>
  <label>Name <input name="name" value="Ana" /></label>
  <label>City <input name="address.city" value="Lima" /></label>
  <button type="submit">Send</button></form>`;

const create = (props: Partial<WarForm>) => createMounted(props, MARKUP);
const type = (name: string, value: string) =>
  setTyped(`[name="${name}"]`, value);

function createDeferred() {
  let resolve!: (value?: unknown) => void;
  const promise = new Promise((done) => (resolve = done));
  return { promise, resolve };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('after a success', () => {
  const send = async (props: Partial<WarForm>) => {
    const element = await create({
      onSubmit: () => ({ name: 'BO', id: '8' }),
      ...props,
    });
    await type('name', 'Bo');
    await emitSubmit();
    await updateSettled();
    return element;
  };

  it.each([
    [undefined, 'Bo', true],
    ['keep', 'Bo', false],
    ['reset', 'Ana', false],
    ['clear', '', false],
    ['reinitialize', 'BO', false],
  ] as const)(
    '%s leaves the name "%s"',
    async (afterSuccess, name, isDirty) => {
      const element = await send({ afterSuccess });
      expect(getField('[name="name"]').value).toBe(name);
      expect(element.getValue('address.city')).toBe(
        afterSuccess === 'clear' ? '' : 'Lima',
      );
      expect(element.isDirty).toBe(isDirty);
      expect(element.formState.submitStatus).toBe('success');
    },
  );

  it('reinitializes from what reinitializeFrom picks', async () => {
    const element = await send({
      afterSuccess: 'reinitialize',
      reinitializeFrom: (_result, sent) => ({
        name: `${String(sent['name'])}!`,
      }),
    });
    expect(element.getValue('name')).toBe('Bo!');
    expect(element.getValue('id')).toBe('7');
  });

  it('keeps with `keep` what was typed while sending', async () => {
    const answer = createDeferred();
    const element = await create({
      onSubmit: () => answer.promise,
      afterSuccess: 'keep',
    });
    await type('name', 'Bo');
    await emitSubmit();
    await type('address.city', 'Cali');
    answer.resolve();
    await updateSettled();
    expect(element.getValue('address.city')).toBe('Cali');
    expect(element.formState.dirtyFields).toEqual({ address: { city: true } });
  });
});
