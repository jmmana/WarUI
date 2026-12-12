import '@warlockcode/warui';
import { expect, it } from 'vitest';
import type { WarComboBox } from '@warlockcode/warui';
import {
  FEATURES,
  SR_MATRIX,
  apiPanel,
  benchmarkPanel,
  budgetPanel,
  changelogPanel,
  codemodPanel,
  galleryPanel,
  importSnippet,
  migrationPanel,
  playgroundPanel,
  srMatrixPanel,
} from './combo-pages.js';

const make = () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  document.body.append(box);
  return box;
};
const click = (root: HTMLElement, label: string) =>
  [...root.querySelectorAll('button')]
    .find((b) => b.textContent === label)
    ?.click();

it('the SR matrix never claims verification and runs an interaction', async () => {
  expect(SR_MATRIX.every((r) => r.status === 'pending')).toBe(true);
  const box = make();
  const p = srMatrixPanel(document, box);
  expect(p.textContent).toContain('pending');
  click(p, 'Run interaction');
  await box.updateComplete;
  await new Promise((r) => setTimeout(r, 20));
  expect(p.querySelector('output')?.textContent).toContain('aria-expanded');
});

it('the API panel lists rows and applies Try it', () => {
  const box = make();
  const p = apiPanel(document, box, true);
  expect(p.querySelectorAll('tr').length).toBeGreaterThan(10);
  click(p, 'Try it');
  expect(p.querySelector('output')?.textContent).toBeTruthy();
});

it('the playground reflects controls into source and share URL', () => {
  const box = make();
  const p = playgroundPanel(document, box);
  const ph = p.querySelector<HTMLInputElement>('[aria-label=placeholder]')!;
  ph.value = 'Pick';
  ph.dispatchEvent(new Event('input'));
  expect(box.placeholder).toBe('Pick');
  expect(p.querySelector('[data-source]')?.textContent).toContain('Pick');
  click(p, 'Reset to defaults');
  expect(box.placeholder).toBe('');
});

it('gallery, migration, codemod, changelog and benchmark render', () => {
  expect(
    galleryPanel(document).querySelectorAll('[data-state]').length,
  ).toBeGreaterThanOrEqual(10);
  expect(migrationPanel(document, make()).querySelector('pre')).toBeTruthy();
  expect(codemodPanel(document).querySelector('pre')?.textContent).toBeTruthy();
  expect(changelogPanel(document).textContent).toContain('Required bump');
  const b = benchmarkPanel(document);
  click(b, 'Run');
  expect(b.querySelector('[data-bench]')?.textContent).toBeTruthy();
});

it('the bundle panel builds an import snippet and degrades without sizes', () => {
  expect(importSnippet(['core', 'fuzzy'])).toContain('import');
  expect(Object.keys(FEATURES)).toContain('worker-filter');
  expect(
    budgetPanel(document, undefined).querySelector('[data-bundle-report]')
      ?.textContent,
  ).toContain('generated');
});
