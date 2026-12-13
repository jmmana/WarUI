import { syncAccordionWithRoute } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F15',
  title: 'Router integration: query params',
  expected:
    'Toggling sections updates ?open=... through the router adapter without remounting. Back and forward restore earlier sections. Other query params are preserved when enabled; invalid values fall back to the default.',
  controls: [
    choice('mode', 'navigateMode', 'push', ['push', 'replace']),
    check('preserve', 'preserveOtherParams', true),
  ],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () =>
    ['General', 'Security', 'Billing']
      .map(
        (n) =>
          `<war-accordion-item value="${n}" header="${n}"><p slot="panel">${n} settings</p></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    const stack = ['?tab=1'];
    let at = 0;
    const listeners = new Set<() => void>();
    const router = {
      getSearch: () => stack[at]!,
      navigate: (next: string, mode: 'push' | 'replace') => {
        if (mode === 'push') stack.splice(++at, stack.length, next);
        else stack[at] = next;
        log(
          `router.${mode}(${JSON.stringify(next)}) stack=${JSON.stringify(stack)}`,
        );
      },
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
    syncAccordionWithRoute(accordion, router, {
      navigateMode: values.mode === 'replace' ? 'replace' : 'push',
      preserveOtherParams: Boolean(values.preserve),
      defaultValue: ['General'],
    });
    const go = (delta: number) => {
      at = Math.max(0, Math.min(stack.length - 1, at + delta));
      listeners.forEach((listener) => listener());
      log(`at ${stack[at]}`);
    };
    button('Back', () => go(-1));
    button('Forward', () => go(1));
  },
});
