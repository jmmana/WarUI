import { afterEach, expect, test } from 'vitest';
import type { CSSResult } from 'lit';
import { WarButton } from './war-button.js';

afterEach(() => document.body.replaceChildren());

test('BUTT-A10-F18 all button defaults are in an ordered cascade layer', async () => {
  const text = (WarButton.styles as unknown as CSSResult).cssText;
  expect(text.trim()).toMatch(/^@layer war.base, war.components;/u);
  expect(text).toContain('@layer war.components {');
  const button = new WarButton();
  button.classes = {
    root: 'Button_cta_a8f Button_composed_b2',
    label: 'Button_label_c1',
  };
  document.body.append(button);
  await button.updateComplete;
  expect(
    button.shadowRoot
      ?.querySelector('[part="base"]')
      ?.classList.contains('Button_cta_a8f'),
  ).toBe(true);
  expect(
    button.shadowRoot
      ?.querySelector('[part="base"]')
      ?.classList.contains('Button_composed_b2'),
  ).toBe(true);
  expect(
    button.shadowRoot
      ?.querySelector('[part="label"]')
      ?.classList.contains('Button_label_c1'),
  ).toBe(true);
});
