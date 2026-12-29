import { afterEach, expect, test } from 'vitest';
// Loaded while the file is collected, not inside the first test's time limit.
import '@warlockcode/warui';
import type { Example } from './examples.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const modules = import.meta.glob<{ default: Example }>('../examples/date-time-picker/DATE-A15-*.ts');

test.each(Object.keys(modules))('%s mounts a right-to-left picker', async (path) => {
  const mod = await modules[path]!();
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  expect(target.querySelector('war-date-time-picker')?.shadowRoot, path).toBeTruthy();
});
