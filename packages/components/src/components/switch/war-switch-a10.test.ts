import { afterEach, expect, test } from 'vitest';
import {
  registerWarSwitch,
  renderStaticWarSwitch,
  warSwitchTestUtils,
} from './switch-integration.js';
import { WarSwitch } from './war-switch.js';

afterEach(() => document.body.replaceChildren());

test('adapters convert both ways and test utils drive the element', async () => {
  const el = document.body.appendChild(new WarSwitch());
  el.adapter = 'yesno';
  await warSwitchTestUtils.setData(el, 'yes');
  expect(el.checked).toBe(true);
  await warSwitchTestUtils.interact(el, 'click');
  expect(el.toData()).toBe('no');
  el.customAdapter = {
    toModel: (data) => data === 'A',
    fromModel: (checked) => (checked ? 'A' : 'B'),
  };
  el.fromData('A');
  expect(el.toData()).toBe('A');
});

test('static markup escapes text and upgrades the native fallback', async () => {
  const markup = renderStaticWarSwitch({
    label: '<b>',
    name: 'n',
    checked: true,
  });
  expect(markup).toContain('&lt;b&gt;');
  document.body.innerHTML = markup;
  const el = document.querySelector('war-switch') as WarSwitch;
  await el.updateComplete;
  expect(el.checked).toBe(true);
  expect(el.querySelector('input')).toBeNull();
});

test('registerWarSwitch adds an independent prefixed copy once', async () => {
  const tag = registerWarSwitch({ prefix: 'acme' });
  expect(tag).toBe('acme-switch');
  expect(registerWarSwitch({ prefix: 'acme' })).toBe(tag);
  const el = document.body.appendChild(
    document.createElement(tag),
  ) as WarSwitch;
  await el.updateComplete;
  expect(el).toBeInstanceOf(WarSwitch);
});
