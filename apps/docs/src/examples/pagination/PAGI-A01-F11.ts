import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F11',
  title: 'Imperative navigation API',
  description:
    'first(), previous(), next(), last() and goTo() drive the pager.',
  expected:
    'External buttons move the pager and log whether navigation occurred.',
  attributes: [['total-items', '60']],
  events: ['war-page-change'],
  setup({ doc, element, log, button }) {
    const run = (name: string, call: () => boolean) =>
      button(name, () => log(`${name} -> ${call()}`));
    run('First', () => element.first());
    run('Prev', () => element.previous());
    run('Next', () => element.next());
    run('Last', () => element.last());
    const input = doc.createElement('input');
    input.type = 'number';
    input.value = '4';
    input.setAttribute('aria-label', 'Page');
    element.parentElement?.prepend(input);
    button('Go to', () =>
      log(`goTo(${input.value}) -> ${element.goTo(Number(input.value))}`),
    );
  },
});
