/** What the tests of the edge cases of #416 share. */
import { vi } from 'vitest';
import type { WarForm } from '../war-form.js';
import { createMounted } from '../war-form-test-kit.js';

export const MARKUP = `<form id="page">
  <label>Name <input name="name" value="Ana" /></label>
  <button type="submit">Send</button></form>`;
export const create = (props: object, markup = MARKUP) =>
  createMounted({ afterSuccess: 'keep', ...props } as Partial<WarForm>, markup);
export const wait = (ms = 30) => new Promise((done) => setTimeout(done, ms));
export const get = <T extends HTMLElement = HTMLInputElement>(
  selector: string,
) => document.querySelector<T>(selector)!;
export const click = () => get<HTMLButtonElement>('button').click();

/** A handler that ends when the test says. */
export function createSends() {
  const ends: { done: (result?: unknown) => void; fail: () => void }[] = [];
  const onSubmit = vi.fn(
    () =>
      new Promise<unknown>((done, reject) =>
        ends.push({ done, fail: () => reject(new Error('no')) }),
      ),
  );
  return { ends, onSubmit };
}
