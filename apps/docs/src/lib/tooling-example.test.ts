import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>([
  '../examples/tabs/TABS-A10-F11.ts',
  '../examples/sidebar/SIDE-A10-F1{1,2}.ts',
  '../examples/sidebar/SIDE-A08-F12.ts',
  '../examples/file-uploader/FILEU-A10-F12.ts',
  '../examples/text-box/TEXT-A13-F20.ts',
  '../examples/text-box/TEXT-A10-F17.ts',
  '../examples/button/BUTT-A13-F07.ts',
  '../examples/button/BUTT-A14-F20.ts',
  '../examples/button/BUTT-A12-F18.ts',
]);

afterEach(() => document.body.replaceChildren());

it('runs every action of the tooling examples', async () => {
  const loads = Object.values(modules);
  expect(loads).toHaveLength(10);
  for (const load of loads) {
    const { default: example } = await load();
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, {});
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      '[data-tooling]',
    )) {
      const log = target.querySelector('output')!;
      log.textContent = '';
      button.click();
      await vi.waitFor(() => expect(log.textContent).not.toBe(''), 5000);
      expect(log.textContent, example.featureId).not.toContain('Failed');
      if (example.featureId === 'BUTT-A13-F07')
        expect(log.textContent).toContain('"passes":true');
      if (example.featureId === 'BUTT-A14-F20')
        expect(log.textContent).toContain('observed: 0');
    }
    target.remove();
  }
});
