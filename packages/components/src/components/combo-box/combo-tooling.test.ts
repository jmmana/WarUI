import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { WarComboBoxHarness } from './combo-harness.js';
import {
  WarComboBoxPage,
  domDriver,
  pageObjectCode,
  selectorsManifest,
} from './combo-page-object.js';
import { ComboRecorder } from './combo-recorder.js';
import { auditCombo } from './combo-audit.js';

afterEach(() => document.body.replaceChildren());

async function make(setup: (b: WarComboBox) => void = () => undefined) {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Lisbon', 'Oslo', 'Lima'];
  box.label = 'City';
  box.testId = 'city';
  setup(box);
  document.body.append(box);
  await box.updateComplete;
  return box;
}

it('COMB-A14-F08 the page object drives the combo box with either selector strategy', async () => {
  for (const strategy of ['test-id', 'role'] as const) {
    const box = await make((b) => (b.multiple = true));
    const page = new WarComboBoxPage(domDriver(box), 'city', strategy);
    await page.selectByLabel('Oslo');
    await box.updateComplete;
    expect(await page.getSelectedLabels()).toEqual(['Oslo']);
    expect(page.selectors.input).toBe(
      strategy === 'role' ? '[role=combobox]' : '[data-testid="city-input"]',
    );
    box.remove();
  }
  expect(selectorsManifest('x', 'test-id').option).toBe(
    '[data-testid="x-option"]',
  );
  for (const runner of ['playwright', 'cypress', 'webdriverio'] as const)
    expect(pageObjectCode(runner, 'city', 'role')).toContain('role=option');
});

it('COMB-A14-F21 the recorder turns interactions into harness and page-object tests', async () => {
  const box = await make();
  const recorder = new ComboRecorder(box);
  recorder.start();
  const h = WarComboBoxHarness.find(box);
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = 'os';
  input.dispatchEvent(
    new InputEvent('input', { bubbles: true, composed: true }),
  );
  await box.updateComplete;
  box.shadowRoot!.querySelector<HTMLElement>('[role=option]')!.click();
  await box.updateComplete;
  recorder.stop();
  expect(recorder.steps).toEqual([
    { kind: 'type', text: 'os' },
    { kind: 'select', label: 'Oslo' },
  ]);
  expect(h.getSelectedLabels()).toEqual(['Oslo']);
  const unit = recorder.generate('harness', 'final');
  expect(unit).toContain('await combo.selectByLabel("Oslo");');
  expect(unit).toContain(
    'expect(combo.getSelectedLabels()).toEqual(["Oslo"]);',
  );
  expect(recorder.generate('page-object', 'each')).toContain(
    'await combo.getSelectedLabels()',
  );
  recorder.move(1, 0);
  expect(recorder.steps[0]!.kind).toBe('select');
  recorder.remove(0);
  expect(recorder.steps).toHaveLength(1);
});

it('COMB-A14-F11 the audit passes a labelled combo box and reports each broken rule', async () => {
  const box = await make();
  expect(auditCombo(box)).toEqual([]);
  box.show();
  await box.updateComplete;
  expect(auditCombo(box)).toEqual([]);
  const input = box.shadowRoot!.querySelector('input')!;
  input.removeAttribute('aria-label');
  box.shadowRoot!.querySelector('label')?.remove();
  expect(auditCombo(box).map((v) => v.rule)).toContain('aria-input-field-name');
  input.setAttribute('aria-controls', 'missing');
  expect(auditCombo(box).some((v) => v.rule === 'aria-valid-attr-value')).toBe(
    true,
  );
});

it('COMB-A14-F13 every adapter passes every shared scenario', async () => {
  const { runConformance } = await import('./combo-conformance.js');
  const results = await runConformance(document.body);
  const failed = results.filter((r) => !r.pass);
  expect(failed.map((f) => `${f.adapter}/${f.scenario}: ${f.error}`)).toEqual(
    [],
  );
  expect(results.length).toBeGreaterThanOrEqual(24);
});
