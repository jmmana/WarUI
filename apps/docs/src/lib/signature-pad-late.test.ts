// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const open = async (id: string) => {
  const { default: example } = (await import(
    `../examples/signature-pad/SIGN-${id}.ts`
  )) as { default: Example };
  const target = document.body.appendChild(document.createElement('div'));
  await example.render(target, { theme: 'auto' });
  const log = () => target.querySelector('[data-log]')!.textContent!;
  const press = (label: string) =>
    [...target.querySelectorAll('button')]
      .find((b) => b.textContent!.startsWith(label))!
      .click();
  const wait = (ms = 20) => new Promise((done) => setTimeout(done, ms));
  return { target, log, press, wait };
};
afterEach(() => document.body.replaceChildren());

it('A05-F09 hydrates the server picture into the live ink', async () => {
  const { press, log } = await open('A05-F09');
  press('Hydrate');
  await vi.waitFor(
    () =>
      expect(log()).toContain('static removed: true, strokes restored: 1'),
    5000,
  );
});
it('A10-F07 gives the same label on the server and the client in every locale', async () => {
  const { press, log, wait } = await open('A10-F07');
  for (const locale of ['en', 'es', 'de']) {
    press(`Locale ${locale}`);
    await wait();
  }
  expect(log().match(/match true/g)).toHaveLength(3);
});
it('A06-F12 waits, then receives the signature from the other device', async () => {
  const { target, log, wait } = await open('A06-F12');
  const pad = target.querySelector('war-signature-pad')!;
  const done = pad.startHandoff();
  await pad.updateComplete;
  expect(pad.handoffState).toBe('waiting');
  await expect(done).resolves.toBe(true);
  await wait();
  expect(log()).toContain('hand-off: done');
});
it('A06-F07 maps the side button to undo', async () => {
  const { target, press, log } = await open('A06-F07');
  press('Sign');
  press('Press the side button');
  const pad = target.querySelector('war-signature-pad')!;
  expect(pad.isEmpty()).toBe(true);
  expect(log()).toContain('stylus action: undo');
});
it('A10-F12 draws through each framework handle', async () => {
  const { press, log, wait } = await open('A10-F12');
  press('react: draw');
  await wait();
  expect(log()).toContain('react: interact(draw) -> strokes 1');
  press('vue: draw');
  await wait();
  expect(log()).toContain('react: interact(draw) -> strokes 1');
  expect(log()).toContain('vue: interact(draw) -> strokes 2');
});
it('A10-F06 resets with the form', async () => {
  const { target, press, log } = await open('A10-F06');
  press('Sign');
  press('Reset form');
  expect(log()).toContain('reset: value length 0');
  expect(target.querySelector('form')).not.toBeNull();
});
