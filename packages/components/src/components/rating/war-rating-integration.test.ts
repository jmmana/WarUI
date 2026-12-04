import { afterEach, expect, it, vi } from 'vitest';
import source from './war-rating.ts?raw';
import {
  registerWarRating,
  WarRating,
  type RatingIconPreset,
  type WarRatingChangeDetail,
  type WarRatingElement,
} from './war-rating.js';

afterEach(() => document.body.replaceChildren());

async function mountWithInternals(attrs: Record<string, string> = {}) {
  const setFormValue = vi.fn<(value: string | null) => void>();
  // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below.
  const original = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue, setValidity: vi.fn() }) as unknown as ElementInternals;
  const el = new WarRating();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  HTMLElement.prototype.attachInternals = original;
  return { el, setFormValue };
}

// F01
it('RATI-A08-F01: registers idempotently without throwing on duplicate calls', () => {
  expect(customElements.get('war-rating')).toBe(WarRating);
  expect(() => registerWarRating()).not.toThrow();
  expect(() => registerWarRating('war-rating')).not.toThrow();
  expect(customElements.get('war-rating')).toBe(WarRating);
});

it('RATI-A08-F01: registers a custom tag such as acme-rating', async () => {
  expect(registerWarRating('acme-rating')).toBe('acme-rating');
  expect(() => registerWarRating('acme-rating')).not.toThrow();
  const el = document.createElement('acme-rating') as WarRating;
  el.value = 4;
  document.body.append(el);
  await el.updateComplete;
  expect(el).toBeInstanceOf(WarRating);
  expect(el.getValue()).toBe(4);
  expect(
    el.shadowRoot!.querySelector('.base')!.getAttribute('aria-valuenow'),
  ).toBe('4');
});

it('RATI-A08-F01: preserves properties set before the element upgrade', async () => {
  const el = document.createElement('acme-late') as WarRating;
  Object.assign(el, {
    value: 3.5,
    max: 7,
    allowHalf: true,
    allowClear: false,
    readonly: true,
    disabled: true,
  });
  document.body.append(el);
  registerWarRating('acme-late');
  expect(el).toBeInstanceOf(WarRating);
  await el.updateComplete;
  expect(el.value).toBe(3.5);
  expect(el.max).toBe(7);
  expect(el.allowHalf).toBe(true);
  expect(el.allowClear).toBe(false);
  expect(el.readonly).toBe(true);
  expect(el.disabled).toBe(true);
});

it('RATI-A08-F01: keeps state and keyboard behaviour when moved with appendChild', async () => {
  const a = document.createElement('div');
  const b = document.createElement('div');
  document.body.append(a, b);
  const el = new WarRating();
  el.value = 2;
  a.append(el);
  await el.updateComplete;
  b.appendChild(el);
  await el.updateComplete;
  const base = el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  expect(el.getValue()).toBe(2);
  expect(base.getAttribute('role')).toBe('slider');
  expect(base.tabIndex).toBe(0);
  base.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  );
  expect(el.getValue()).toBe(3);
});

it('RATI-A08-F01: emits war-change when the value is set imperatively', () => {
  const el = new WarRating();
  document.body.append(el);
  const details: WarRatingChangeDetail[] = [];
  el.addEventListener('war-change', (e) =>
    details.push((e as CustomEvent<WarRatingChangeDetail>).detail),
  );
  el.setValue(4);
  expect(details).toEqual([{ value: 4, previousValue: 0 }]);
});

// F06
it('RATI-A08-F06: has no top-level window or document access at import time', () => {
  const lines = source.split('\n').filter((line) => /^\S/.test(line));
  expect(lines.filter((line) => /\b(window|document)\b/.test(line))).toEqual(
    [],
  );
});

it('RATI-A08-F06: hydrates SSR attributes value="3.5" and allow-half without duplicating nodes', async () => {
  const el = document.createElement('war-rating');
  el.setAttribute('value', '3.5');
  el.setAttribute('max', '5');
  el.setAttribute('allow-half', 'true');
  document.body.append(el);
  await (el as WarRating).updateComplete;
  const root = el.shadowRoot!;
  expect(root.querySelectorAll('.base')).toHaveLength(1);
  expect(root.querySelectorAll('.item')).toHaveLength(5);
  const base = root.querySelector('.base')!;
  expect(base.getAttribute('aria-valuenow')).toBe('3.5');
  expect(base.getAttribute('role')).toBe('slider');
  expect(root.querySelectorAll('.item')[3]!.getAttribute('data-fill')).toBe(
    'half',
  );
});

// F07
it('RATI-A08-F07: submits the selected value as the form value', async () => {
  const { el, setFormValue } = await mountWithInternals({ name: 'rating' });
  expect(el.name).toBe('rating');
  el.setValue(4);
  await el.updateComplete;
  expect(setFormValue).toHaveBeenLastCalledWith('4');
});

it('RATI-A08-F07: resets to 0 and to a non-zero default such as 4.5', async () => {
  const zero = await mountWithInternals({});
  zero.el.setValue(4);
  zero.el.formResetCallback();
  await zero.el.updateComplete;
  expect(zero.el.getValue()).toBe(0);
  expect(zero.setFormValue).toHaveBeenLastCalledWith('0');

  const half = await mountWithInternals({
    'default-value': '4.5',
    'allow-half': 'true',
  });
  half.el.setValue(1);
  half.el.formResetCallback();
  await half.el.updateComplete;
  expect(half.el.getValue()).toBe(4.5);
  expect(half.setFormValue).toHaveBeenLastCalledWith('4.5');
});

it('RATI-A08-F07: drops the form value while disabled by a fieldset and restores it', async () => {
  const { el, setFormValue } = await mountWithInternals({});
  el.setValue(3);
  await el.updateComplete;
  el.formDisabledCallback(true);
  expect(setFormValue).toHaveBeenLastCalledWith(null);
  el.formDisabledCallback(false);
  expect(setFormValue).toHaveBeenLastCalledWith('3');
});

it('RATI-A08-F07: keeps the slider labelled and keyboard operable in a form', async () => {
  const form = document.createElement('form');
  const el = new WarRating();
  el.label = 'Review';
  form.append(el);
  document.body.append(form);
  await el.updateComplete;
  const base = el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  expect(base.getAttribute('aria-label')).toBe('Review');
  base.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
  );
  expect(el.getValue()).toBe(5);
});

// F08
it('RATI-A08-F08: uses no eval, new Function, inline handlers or innerHTML in source', () => {
  expect(source).not.toMatch(/\beval\s*\(/);
  expect(source).not.toMatch(/new\s+Function\s*\(/);
  expect(source).not.toMatch(/innerHTML|insertAdjacentHTML|document\.write/);
  expect(source).not.toMatch(/\bon(click|keydown|pointermove)\s*=\s*["']/);
});

it('RATI-A08-F08: renders with listeners attached in JS and no inline style or handler attributes', async () => {
  const el = new WarRating();
  document.body.append(el);
  await el.updateComplete;
  const root = el.shadowRoot!;
  expect(root.querySelectorAll('[style]')).toHaveLength(0);
  for (const node of root.querySelectorAll('*'))
    for (const attr of node.getAttributeNames())
      expect(attr.startsWith('on')).toBe(false);
  const violations: Event[] = [];
  document.addEventListener('securitypolicyviolation', (e) =>
    violations.push(e),
  );
  root
    .querySelectorAll<HTMLElement>('.item')[2]!
    .dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(el.getValue()).toBe(3);
  expect(violations).toHaveLength(0);
});

it('RATI-A08-F08: styles come from Lit adoptedStyleSheets or a fallback style element', async () => {
  const el = new WarRating();
  document.body.append(el);
  await el.updateComplete;
  const root = el.shadowRoot!;
  expect(
    root.adoptedStyleSheets.length > 0 || root.querySelector('style') !== null,
  ).toBe(true);
});

// F09
it('RATI-A08-F09: exports strict public types', () => {
  const icon: RatingIconPreset = 'heart';
  const detail: WarRatingChangeDetail = { value: 1, previousValue: 0 };
  const el: WarRatingElement = new WarRating();
  el.icon = icon;
  expect(el.icon).toBe('heart');
  expect(detail.value).toBe(1);
  expect(Object.keys(WarRating.properties)).toEqual(
    expect.arrayContaining(['value', 'max', 'allowHalf', 'readonly', 'size']),
  );
});

it('RATI-A08-F09: documents the ARIA role and keyboard map in JSDoc', () => {
  expect(source).toContain('role="slider"');
  expect(source).toContain('@fires war-change');
  expect(source).toContain('@csspart base');
});
