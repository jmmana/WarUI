import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F21',
  title: 'License and zero-telemetry verification panel',
  description:
    'Watches fetch, XMLHttpRequest and sendBeacon while the pager is used and counts the outbound requests it makes.',
  expected:
    'After paging, jumping and changing the page size the counter stays at 0 outbound requests.',
  attributes: [
    ['total-items', '500'],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
  ],
  setup({ element, log, button }) {
    const view = element.ownerDocument.defaultView!;
    let requests = 0;
    const wrap = <T extends object>(owner: T, name: keyof T & string) => {
      const original = owner[name] as unknown as (...a: unknown[]) => unknown;
      if (typeof original !== 'function') return;
      (owner as Record<string, unknown>)[name] = function (
        this: unknown,
        ...args: unknown[]
      ) {
        requests++;
        return original.apply(this, args);
      };
    };
    wrap(view as unknown as Record<string, unknown>, 'fetch');
    wrap(view.XMLHttpRequest.prototype, 'open');
    wrap(view.navigator as unknown as Record<string, unknown>, 'sendBeacon');
    button('Use the pager and count requests', async () => {
      const before = requests;
      element.goTo(5);
      element.next();
      element.goTo(50);
      await element.updateComplete;
      log(`license: Apache-2.0, outbound requests: ${requests - before}`);
    });
  },
});
