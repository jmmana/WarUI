// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarRadioGroup } from './war-radio-group.js';

// happy-dom has no ElementInternals.
HTMLElement.prototype.attachInternals = () =>
  ({
    setFormValue() {},
    setValidity() {},
  }) as unknown as ElementInternals;

const options = [
  { value: 'a', label: 'Alpha', description: 'First' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Gamma' },
];

async function mount(props: Partial<WarRadioGroup> = {}, markup = '') {
  const element = document.createElement('war-radio-group') as WarRadioGroup;
  element.innerHTML = markup;
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const root = (element: WarRadioGroup) => element.shadowRoot as ShadowRoot;
const inputs = (element: WarRadioGroup) => [
  ...root(element).querySelectorAll('input'),
];
const key = (target: Element, name: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    }),
  );
const styles = () =>
  (WarRadioGroup.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');

afterEach(() => document.body.replaceChildren());

test('RADI-A01-F01 reads options from markup and data', async () => {
  const markup = await mount(
    {},
    '<option value="x">Ex</option><option value="y">Why</option>',
  );
  expect(inputs(markup).map((input) => input.value)).toEqual(['x', 'y']);
  markup.options = options;
  await markup.updateComplete;
  expect(inputs(markup)).toHaveLength(3);
});

test('RADI-A01-F02 reflects the value as the checked radio', async () => {
  const element = await mount({ options, value: 'c' });
  expect(inputs(element).map((input) => input.checked)).toEqual([
    false,
    false,
    true,
  ]);
});

test('RADI-A01-F03 links labels and descriptions', async () => {
  const element = await mount({ options });
  const input = inputs(element)[0] as HTMLInputElement;
  const text = (attribute: string) =>
    root(element).getElementById(input.getAttribute(attribute) as string)
      ?.textContent;
  expect(text('aria-labelledby')).toBe('Alpha');
  expect(text('aria-describedby')?.trim()).toBe('First');
});

test('RADI-A01-F04 blocks disabled options', async () => {
  const element = await mount({ options });
  inputs(element)[1]?.click();
  expect(inputs(element)[1]?.disabled).toBe(true);
  expect(element.value).toBe('');
});

test('RADI-A02-F01 selects by clicking the input or its label', async () => {
  const element = await mount({ options });
  const change = vi.fn();
  element.addEventListener('war-change', change);
  root(element).querySelectorAll('label')[2]?.click();
  expect(element.value).toBe('c');
  inputs(element)[0]?.click();
  expect(element.value).toBe('a');
  expect(change).toHaveBeenCalledTimes(2);
});

test('RADI-A02-F02 moves with arrows, skipping disabled and wrapping', async () => {
  const element = await mount({ options, value: 'a' });
  key(inputs(element)[0] as Element, 'ArrowDown');
  expect(element.value).toBe('c');
  key(inputs(element)[2] as Element, 'ArrowRight');
  expect(element.value).toBe('a');
});

test('RADI-A02-F08 leaves the value to the owner in controlled mode', async () => {
  const element = await mount({ options, value: 'a', controlled: true });
  const change = vi.fn();
  element.addEventListener('war-change', change);
  inputs(element)[2]?.click();
  await element.updateComplete;
  expect(element.value).toBe('a');
  expect(inputs(element)[0]?.checked).toBe(true);
  expect(change.mock.calls[0]?.[0]).toMatchObject({
    detail: { value: 'c', previousValue: 'a' },
  });
});

test('RADI-A03-F01 lays out vertically or horizontally', async () => {
  const element = await mount({ options, orientation: 'horizontal' });
  expect(element.getAttribute('orientation')).toBe('horizontal');
  expect(styles()).toContain(":host([orientation='horizontal']) .options");
});

test('RADI-A03-F04 renders a segmented control', async () => {
  const element = await mount({ options, variant: 'segmented', value: 'a' });
  expect(element.getAttribute('variant')).toBe('segmented');
  expect(root(element).querySelector('label[data-checked]')).not.toBeNull();
});

test('RADI-A03-F12 shows the group legend and hint', async () => {
  const element = await mount({ options, label: 'Plan', hint: 'Pick one' });
  const group = root(element).querySelector('[role="radiogroup"]');
  expect(group?.getAttribute('aria-describedby')).toBe('hint');
  expect(root(element).getElementById('hint')?.textContent).toBe('Pick one');
});

test('RADI-A07-F01 exposes the radiogroup role and name', async () => {
  const element = await mount({ options, label: 'Plan' });
  const group = root(element).querySelector('[role="radiogroup"]');
  const id = group?.getAttribute('aria-labelledby') as string;
  expect(root(element).getElementById(id)?.textContent?.trim()).toBe('Plan');
});

test('RADI-A07-F02 keeps one tab stop and supports Home and End', async () => {
  const element = await mount({ options });
  expect(inputs(element).map((input) => input.tabIndex)).toEqual([0, -1, -1]);
  key(inputs(element)[0] as Element, 'End');
  expect(element.value).toBe('c');
  key(inputs(element)[2] as Element, 'Home');
  expect(element.value).toBe('a');
});

test('RADI-A08-F02 paints only with theme tokens', () => {
  expect(styles()).toContain('var(--war-color-primary)');
  expect(styles()).toContain('var(--war-color-surface)');
});

test('shows the message of a form instead of its own, then its own again', async () => {
  const element = document.body.appendChild(new WarRadioGroup());
  element.required = true;
  element.invalid = true;
  const messages = () =>
    [...element.shadowRoot!.querySelectorAll('[part="error"] div')].map((node) => node.textContent);
  await element.updateComplete;
  const own = messages();
  element.setFormError('From the form');
  await element.updateComplete;
  expect(messages()).toEqual(['From the form']);
  element.setFormError('');
  await element.updateComplete;
  expect(messages()).toEqual(own);
  element.remove();
});
