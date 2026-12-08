import { expect, test } from 'vitest';
import { registerTooltipAs, warTestUtils } from './tooltip-registry.js';

test('TOOL-A10-F10: registerTooltipAs defines a second tag once', () => {
  const a = registerTooltipAs('war-tooltip-v2');
  expect(registerTooltipAs('war-tooltip-v2')).toBe(a);
  expect(document.createElement('war-tooltip-v2')).toBeInstanceOf(a);
});
test('TOOL-A10-F12: warTestUtils.interact focuses a target', () => {
  const button = document.createElement('button');
  document.body.append(button);
  warTestUtils.interact(button, 'focus');
  expect(document.activeElement).toBe(button);
});
