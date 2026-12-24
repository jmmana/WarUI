import { afterEach, expect, test, vi } from 'vitest';
import { WarCopyButton } from './war-copy-button.js';

// Each feature's code is held back until the test releases it.
const gate = vi.hoisted(() => {
  const make = () => {
    let release = () => {};
    const wait = new Promise<void>((done) => (release = done));
    return { wait, release: () => release() };
  };
  return { confirm: make(), hook: make(), clear: make() };
});
// The members the feature runtime looks for, absent from these modules.
const plain = vi.hoisted(() => ({ styles: undefined, createController: undefined }));
vi.mock('./features/confirm.js', async (original) => {
  await gate.confirm.wait;
  return { ...(await original<object>()), ...plain };
});
vi.mock('./features/before-copy.js', async (original) => {
  await gate.hook.wait;
  return { ...(await original<object>()), ...plain };
});
vi.mock('./features/clear.js', async (original) => {
  await gate.clear.wait;
  return { ...(await original<object>()), ...plain };
});

afterEach(() => document.body.replaceChildren());

const tick = () => new Promise((done) => setTimeout(done, 20));

async function add(setup: (el: WarCopyButton) => void) {
  const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
  const el = new WarCopyButton();
  el.clipboard = { writeText, readText: () => Promise.resolve('token') };
  el.value = 'token';
  setup(el);
  document.body.append(el);
  await tick();
  return { el, writeText };
}

test('a copy asked for before the confirmation code arrives waits for it', async () => {
  const stays = await add((el) => (el.confirm = () => true));
  const leaves = await add((el) => (el.confirm = () => true));
  const copied = stays.el.copy();
  const dropped = leaves.el.copy();
  leaves.el.remove();
  await tick();
  expect(stays.writeText).not.toHaveBeenCalled();
  gate.confirm.release();
  expect(await copied).toMatchObject({ ok: true, text: 'token' });
  expect(await dropped).toMatchObject({ ok: false, reason: 'canceled' });
  expect(leaves.writeText).not.toHaveBeenCalled();
});

test('a copy never skips a beforeCopy hook whose code is still loading', async () => {
  const stays = await add((el) => (el.beforeCopy = ({ value }) => `${value}-signed`));
  const leaves = await add((el) => (el.beforeCopy = ({ value }) => value));
  const copied = stays.el.copy();
  const dropped = leaves.el.copy();
  leaves.el.remove();
  await tick();
  expect(stays.writeText).not.toHaveBeenCalled();
  gate.hook.release();
  expect(await copied).toMatchObject({ ok: true, text: 'token-signed' });
  expect(await dropped).toMatchObject({ ok: false, reason: 'canceled' });
  expect(leaves.writeText).not.toHaveBeenCalled();
});

test('the clipboard is still cleared when its code arrives after the copy', async () => {
  const stays = await add((el) => (el.clearAfter = 30));
  const leaves = await add((el) => (el.clearAfter = 30));
  await stays.el.copy();
  await leaves.el.copy();
  leaves.el.remove();
  gate.clear.release();
  await vi.waitFor(() => expect(stays.writeText).toHaveBeenLastCalledWith(''));
  expect(leaves.writeText).not.toHaveBeenCalledWith('');
});
