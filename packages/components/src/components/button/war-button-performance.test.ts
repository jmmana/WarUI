import { afterEach, expect, test, vi } from 'vitest';
import { WarButton } from './war-button.js';
import {
  warButtonApplyProps,
  warButtonPropsEqual,
  warButtonStableCallback,
} from './button-performance.js';
import { warButtonLite } from './button-lite.js';

afterEach(() => document.body.replaceChildren());

test('BUTT-A11-F07 stable callbacks use the latest closure with constant identity', () => {
  const stable = warButtonStableCallback((value: number) => value + 1);
  const identity = stable.callback;
  stable.update((value) => value + 9);
  expect(identity(2)).toBe(11);
  expect(identity).toBe(stable.callback);
  expect(
    warButtonPropsEqual({ handler: identity }, { handler: stable.callback }),
  ).toBe(true);
  expect(warButtonPropsEqual({ value: undefined }, { other: undefined })).toBe(
    false,
  );
});

test('BUTT-A11-F07 stable props cause no renders and debugging can force a render', async () => {
  const button = new WarButton();
  document.body.append(button);
  await button.updateComplete;
  const render = vi.spyOn(button, 'render');
  expect(warButtonApplyProps(button, { disabled: false })).toBe(0);
  await button.updateComplete;
  expect(render).not.toHaveBeenCalled();
  warButtonApplyProps(button, { disabled: false }, false);
  await button.updateComplete;
  expect(render).toHaveBeenCalledTimes(1);
});

test('BUTT-A11-F09 lite is one native element with submit and disabled semantics', () => {
  const onClick = vi.fn();
  const button = warButtonLite(document, {
    label: 'Save',
    disabled: true,
    keepFocusable: true,
    onClick,
  });
  document.body.append(button);
  expect(button.localName).toBe('button');
  expect(button.querySelectorAll('*')).toHaveLength(0);
  expect(button.type).toBe('button');
  expect(button.disabled).toBe(false);
  button.click();
  expect(onClick).not.toHaveBeenCalled();
  button.removeAttribute('aria-disabled');
  button.click();
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(
    warButtonLite(document, {
      label: 'Submit',
      type: 'submit',
      name: 'action',
      value: 'save',
    }).type,
  ).toBe('submit');
});
