import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F14',
  title: 'URL hash deep linking',
  expected:
    'Opening an item updates the hash. Loading with a matching hash opens that item and scrolls it into view with the configured offset. In push mode the browser Back button collapses the item again.',
  controls: [
    check('hash', 'hashSync', true),
    choice('history', 'historyMode', 'replace', ['replace', 'push']),
    choice('format', 'hashFormat', 'list', ['list', 'first']),
    check('scroll', 'scrollOnHashOpen', true),
  ],
  attributes: (values) => [
    ['expand-mode', 'multiple'],
    ...(values.hash ? ([['hash-sync', true]] as const) : []),
  ],
  markup: () =>
    Array.from(
      { length: 6 },
      (_, i) =>
        `<war-accordion-item value="faq-${i + 1}" header="Question ${i + 1}"><p slot="panel">Answer ${i + 1}</p></war-accordion-item>`,
    ).join(''),
  setup(accordion, values, log, button) {
    accordion.historyMode = values.history === 'push' ? 'push' : 'replace';
    accordion.hashFormat = values.format === 'first' ? 'first' : 'list';
    accordion.scrollOnHashOpen = Boolean(values.scroll);
    accordion.scrollMarginTop = 64;
    const show = () => log(`Address: ${location.pathname}${location.hash}`);
    accordion.addEventListener('war-expanded-change', show);
    window.addEventListener('hashchange', show);
    button('Simulate shared link (#faq-4)', () => {
      history.replaceState(null, '', '#faq-4');
      window.dispatchEvent(new Event('hashchange'));
    });
    button('Back', () => history.back());
    show();
  },
});
