import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F21',
  title: 'Interactive WCAG 2.2 AA conformance checklist with local audit',
  description:
    'A local audit of common WCAG 2.2 AA checks. It does not replace manual testing.',
  expected: 'Run it to see pass or fail per criterion.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, log, button }) {
    button('Run audit', () => {
      const root = element.shadowRoot!;
      const controls = [...root.querySelectorAll('button')];
      const checks: [string, boolean][] = [
        ['1.3.1 navigation landmark', !!root.querySelector('nav[aria-label]')],
        [
          '4.1.2 every control has a name',
          controls.every((node) => node.getAttribute('aria-label')),
        ],
        [
          '4.1.2 one current page',
          root.querySelectorAll('[aria-current]').length === 1,
        ],
        [
          '2.5.8 targets at least 24px',
          controls.every((node) => node.getBoundingClientRect().height >= 24),
        ],
        ['4.1.3 status region', !!root.querySelector('[role=status]')],
      ];
      for (const [name, ok] of checks) log(`${ok ? 'pass' : 'FAIL'} ${name}`);
    });
  },
});
