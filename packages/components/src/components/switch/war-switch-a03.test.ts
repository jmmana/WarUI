import { afterEach, expect, test } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarSwitch> = {}): Promise<WarSwitch> {
  const el = new WarSwitch();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarSwitch, name: string) => el.shadowRoot!.querySelector(`[part="${name}"]`);

test('labels, icons and template render in the track and thumb', async () => {
  const el = await make({ onLabel: 'ON', offLabel: 'OFF', offIcon: 'x', onIcon: 'v' });
  expect(el.shadowRoot!.querySelectorAll('[part="track-label"]')).toHaveLength(2);
  expect(part(el, 'thumb')?.textContent).toContain('x');
  el.checked = true;
  el.thumbTemplate = (s) => `[${s}]`;
  await el.updateComplete;
  expect(part(el, 'thumb')?.textContent).toContain('[on]');
});

test('description, help text and tooltip are wired to the button', async () => {
  const el = await make({ description: 'Desc', helpText: 'Help', tooltip: 'Tip' });
  const button = part(el, 'base')!;
  expect(button.getAttribute('aria-describedby')).toContain('description');
  expect(button.getAttribute('aria-describedby')).toContain('help');
  expect(button.getAttribute('title')).toBe('Tip');
});

test('loading blocks toggling and shows a spinner', async () => {
  const el = await make({ loading: true });
  expect(part(el, 'spinner')).not.toBeNull();
  (part(el, 'base') as HTMLButtonElement).click();
  await new Promise((r) => setTimeout(r));
  expect(el.checked).toBe(false);
});

test('segmented variant renders two options and color sets the token', async () => {
  const el = await make({ variant: 'segmented', options: 'Monthly,Yearly', color: 'var(--war-color-primary)' });
  const segs = el.shadowRoot!.querySelectorAll('[part="segment"]');
  expect(segs).toHaveLength(2);
  expect(segs[0]?.hasAttribute('data-active')).toBe(true);
  expect(el.style.getPropertyValue('--war-switch-track-on')).toBe('var(--war-color-primary)');
});
