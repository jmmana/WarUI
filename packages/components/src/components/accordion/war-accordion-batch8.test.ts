import { afterEach, expect, it } from 'vitest';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';

async function mount(extra: Partial<WarAccordion> = {}): Promise<WarAccordion> {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.items = ['intro', 'billing', 'review'].map((value) => ({
    value,
    header: value,
    content: value,
  }));
  Object.assign(el, { testIds: 'always' }, extra);
  document.body.append(el);
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  return el;
}
afterEach(() => {
  document.body.replaceChildren();
});

it('ACCO-A12-F05 inspector lists parts per format, copies selectors and leaves no trace when disabled', async () => {
  const d = await import('./accordion-devtools.js');
  const el = await mount();
  const tid = d.inspectAccordion(el, 'testid');
  expect(tid.filter((e) => e.part === 'trigger')).toHaveLength(3);
  expect(tid.find((e) => e.part === 'trigger')!.selector).toMatch(
    /^\[data-testid=".*trigger.*"\]$/,
  );
  expect(
    d.inspectAccordion(el, 'role').find((e) => e.part === 'trigger')!.selector,
  ).toBe("getByRole('button', { name: 'intro', expanded: false })");
  expect(
    d.inspectAccordion(el, 'css').find((e) => e.part === 'panel')!.selector,
  ).toContain('::part(panel)');
  const copies: string[] = [];
  const inspector = d.createWarTestInspector(el, {
    onSelectorCopy: (c) => copies.push(`${c.part}:${c.selector}`),
  });
  inspector.enable();
  const overlay = document.querySelector('[data-war-inspector]')!;
  expect(overlay.getAttribute('aria-hidden')).toBe('true');
  expect(overlay.hasAttribute('inert')).toBe(true);
  const trigger = tid.find((e) => e.part === 'trigger')!;
  expect(inspector.copy('trigger', trigger.element)).toBeTruthy();
  expect(copies).toHaveLength(1);
  inspector.disable();
  expect(document.querySelector('[data-war-inspector]')).toBeNull();
});
