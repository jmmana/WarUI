import { afterEach, expect, it } from 'vitest';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';

afterEach(() => document.body.replaceChildren());

/** An accordion connected with nothing loaded ahead of it. */
const create = (): WarAccordion => {
  const element = document.createElement(
    'war-accordion-list',
  ) as WarAccordion;
  element.items = [{ value: 'a', header: 'Alpha', content: 'x' }];
  document.body.append(element);
  return element;
};

it('applies a theme set right after creation', async () => {
  const element = create();
  element.theme = 'dark';
  await element.updateComplete;
  expect(element.resolvedTheme).toBe('dark');
  expect(element.shadowRoot!.querySelector('style')!.textContent).toContain(
    '--war-color-surface',
  );
});
