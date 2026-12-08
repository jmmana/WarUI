// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from '../../../lib/examples.js';

vi.stubGlobal('Option', function option(text: string, value: string) {
  const element = document.createElement('option');
  element.textContent = text;
  element.value = value;
  return element;
});

/** Mounts every column and editing example and presses each of its buttons. */
const modules = import.meta.glob<{ default: Example }>(
  '../GRID-A{08,14}-F*.ts',
  { eager: true },
);

const raw = import.meta.glob<string>('../GRID-A{08,14}-F*.ts', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const own = /_demo\/(column|edit)-demo/;

afterEach(() => document.body.replaceChildren());

describe('column and editing examples', () => {
  for (const [path, module] of Object.entries(modules).filter(([p]) =>
    own.test(raw[p] ?? ''),
  )) {
    it(`${module.default.featureId} renders a grid and its controls work`, () => {
      const target = document.createElement('div');
      document.body.append(target);
      const errors: unknown[] = [];
      const listen = (event: ErrorEvent) => errors.push(event.error);
      window.addEventListener('error', listen);
      module.default.render(target);
      expect(target.querySelector('[role="grid"]'), path).not.toBeNull();
      for (const button of target.querySelectorAll<HTMLButtonElement>(
        '.wgd-toolbar button, .wgd-panel button',
      ))
        button.click();
      window.removeEventListener('error', listen);
      expect(errors).toEqual([]);
    });
  }
});
