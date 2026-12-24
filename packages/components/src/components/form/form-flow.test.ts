import { afterEach, describe, expect, it } from 'vitest';
import { createMounted, getField } from './war-form-test-kit.js';

const sleep = (time: number) => new Promise((done) => setTimeout(done, time));

const NAMES = [
  'invalid',
  'submit',
  'server-errors-applied',
  'error',
  'errors-change',
  'success',
];

const watch = async (props: object) => {
  const form = await createMounted(
    {
      fields: { name: { rules: { required: true } } },
      liveAnnouncements: { debounceMs: 0 },
      ...props,
    },
    `<label>Name <input name="name"></label><button type="submit">Send</button>`,
  );
  const seen: string[] = [];
  for (const name of NAMES)
    form.addEventListener(`war-form-${name}`, () => seen.push(name));
  getField('input').addEventListener('focus', () => seen.push('focus'));
  const submit = async () => {
    seen.length = 0;
    getField('input').blur();
    await form.submit();
    await sleep(100);
    return [...seen];
  };
  return { form, submit, seen };
};

afterEach(() => document.body.replaceChildren());

describe('the order of an error flow (FORM-A05-F26)', () => {
  it('is the same every time for a refused, then a sent form', async () => {
    let answer: object | undefined = { errors: { name: 'Taken' } };
    const { form, submit } = await watch({
      submitHandler: () => Promise.resolve(answer),
    });
    const client = await submit();
    await form.setValue('name', 'Ana');
    await sleep(50);
    const server = await submit();
    answer = undefined;
    await form.setValue('name', 'Eva');
    await sleep(50);
    const sent = await submit();
    expect({ client, server, sent }).toMatchInlineSnapshot(`
      {
        "client": [
          "invalid",
          "errors-change",
          "focus",
        ],
        "sent": [
          "success",
        ],
        "server": [
          "errors-change",
          "server-errors-applied",
          "error",
          "focus",
        ],
      }
    `);
  });
  it('sends once for a double submit', async () => {
    let calls = 0;
    const { form } = await watch({
      submitHandler: async () => {
        calls++;
        await sleep(30);
      },
    });
    await form.setValue('name', 'Ana');
    await Promise.all([form.submit(), form.submit()]);
    expect(calls).toBe(1);
  });
});
