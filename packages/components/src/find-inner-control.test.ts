import { expect, test } from 'vitest';
import { findInnerControl } from './find-inner-control.js';

test('finds a control nested in two shadow roots', () => {
  const outer = document.createElement('div');
  const inner = document.createElement('div');
  outer.attachShadow({ mode: 'open' }).append(inner);
  const button = document.createElement('button');
  inner.attachShadow({ mode: 'open' }).append(button);
  expect(findInnerControl(outer)).toBe(button);
  expect(findInnerControl(document.createElement('div'))).toBeNull();
});
