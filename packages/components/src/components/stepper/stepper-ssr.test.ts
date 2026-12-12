// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './war-stepper.js';
import { renderToString, shadowMarkup } from '../../test-support/ssr-test.js';

it('STEP-A06-F21 STEP-A13-F19 renders DSD in Node without browser globals or template loaders', async () => {
  expect(typeof window).toBe('undefined');
  expect(typeof document).toBe('undefined');
  const markup = await renderToString({ tag: 'war-stepper', properties: {
    steps: [{ id: 'cart', label: 'Cart', content: 'Cart content', render: () => { throw new Error('Inactive loader must not run'); } }, { id: 'pay', label: 'Pay', content: 'Payment content' }],
    initialIndex: 1, idPrefix: 'checkout', lazy: true, transition: 'slide',
  } });
  const shadow = shadowMarkup(markup);
  expect(markup).toContain('shadowroot="open"');
  expect(shadow).toContain('Payment content');
  expect(shadow).not.toContain('Cart content');
  expect(shadow).toContain('checkout-panel-pay');
  expect(shadow).toContain('aria-controls="checkout-panel-pay"');
  expect(shadow).toContain('aria-current="step"');
  expect(shadow).toContain('data-transition="none"');
  expect(shadow).toMatch(/data-panel="cart"[^>]*hidden/);
});
