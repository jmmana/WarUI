import { describe, expect, it, vi } from 'vitest';
import type { Example } from '../../../lib/examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../GRID-A{03,09,10,11,19}-F*.ts',
);

// happy-dom has no `new Option(text, value)` constructor.
vi.stubGlobal('Option', function option(text: string, value: string) {
  const element = document.createElement('option');
  element.textContent = text;
  element.value = value;
  return element;
});

describe('sorting, filtering, selection and paging examples', () => {
  it.each(Object.entries(modules))(
    '%s mounts a real grid and survives its buttons',
    async (_path, load) => {
      const { default: example } = await load();
      const target = document.createElement('div');
      document.body.append(target);
      const values = Object.fromEntries(
        (example.controls ?? []).map((c) => [c.name, c.default]),
      );
      await example.render(target, values);
      const grid = target.querySelector('[role="grid"], [role="treegrid"]');
      expect(grid).not.toBeNull();
      for (const button of target.querySelectorAll<HTMLButtonElement>(
        '.wgd-toolbar button, button',
      ))
        button.click();
      target.remove();
    },
    20000,
  );
});
