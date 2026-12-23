import { expect, test } from 'vitest';
import { motionCss } from './motion-css.js';

test('motion utilities use the tokens and stop under reduced motion', () => {
  const reduced = motionCss.slice(motionCss.indexOf('prefers-reduced-motion'));
  expect(motionCss).toContain('var(--war-duration-normal');
  expect(motionCss).toContain('var(--war-easing-enter');
  for (const name of [
    'page-enter',
    'emphasis-enter',
    'shimmer',
    'skeleton',
    'pulse',
  ])
    expect(reduced).toContain(`.war-${name}`);
  expect(reduced).toContain('animation: none');
});
