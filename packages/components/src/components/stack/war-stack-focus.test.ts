import { expect, test } from 'vitest';
import './war-stack.js';

test('STAC-A05-F02: focusFirst and focusLast move focus in DOM order', async () => {
  const stack = document.createElement('war-stack');
  for (const label of ['a', 'b', 'c']) {
    const b = document.createElement('button');
    b.textContent = label;
    stack.append(b);
  }
  document.body.append(stack);
  await stack.updateComplete;
  expect(stack.focusLast()).toBe(true);
  expect(document.activeElement?.textContent).toBe('c');
  expect(stack.focusFirst()).toBe(true);
  expect(document.activeElement?.textContent).toBe('a');
  expect(document.createElement('war-stack').focusFirst()).toBe(false);
});
