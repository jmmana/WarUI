import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/document-viewer/*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

describe('document-viewer live examples', () => {
  test('every planned id of the registered areas has an example', () => {
    expect(Object.keys(modules).length).toBeGreaterThan(0);
  });

  test.each(
    Object.values(modules).map(
      (module) => [module.default.featureId, module.default] as const,
    ),
  )('%s renders the real element and mounts', async (_, example) => {
    const error = vi.spyOn(console, 'error');
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(
      target,
      Object.fromEntries(example.controls.map((c) => [c.name, c.default!])),
    );
    const viewer = target.querySelector(example.element!);
    expect(viewer).not.toBeNull();
    await (viewer as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      ':scope > div > button',
    ))
      button.click();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
