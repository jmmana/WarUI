import { afterEach, expect, test, vi } from 'vitest';
import './war-select.js';
import type { WarSelect } from './war-select.js';

// The request code is held back until the test releases it.
const gate = vi.hoisted(() => {
  let release = () => {};
  const wait = new Promise<void>((done) => (release = done));
  return { wait, release: () => release() };
});
vi.mock('./features/loader.js', async (original) => {
  await gate.wait;
  return {
    ...(await original<object>()),
    styles: undefined,
    createController: undefined,
  };
});

afterEach(() => document.body.replaceChildren());

const tick = () => new Promise((done) => setTimeout(done, 20));

function add() {
  const loader = vi.fn<(query: string) => Promise<readonly unknown[]>>(() =>
    Promise.resolve(['Alpha']),
  );
  const el = document.createElement('war-select') as WarSelect;
  el.loader = loader;
  document.body.append(el);
  return { el, loader };
}

test('requests made before their code arrives send only the newest, and none after removal', async () => {
  const stays = add();
  const leaves = add();
  await tick();
  stays.el.show();
  stays.el.search('al');
  leaves.el.show();
  await tick();
  expect(stays.el.shadowRoot!.textContent).toContain('Loading');
  expect(stays.loader).not.toHaveBeenCalled();
  leaves.el.remove();
  gate.release();
  await vi.waitFor(() => expect(stays.loader).toHaveBeenCalled());
  await tick();
  expect(stays.loader.mock.calls.map(([query]) => query)).toEqual(['al']);
  expect(stays.el.shadowRoot!.textContent).toContain('Alpha');
  expect(leaves.loader).not.toHaveBeenCalled();
});
