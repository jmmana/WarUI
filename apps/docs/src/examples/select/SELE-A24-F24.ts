import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F24',
  'Server-Provided Filter Values and Counts',
  'Values and counts come from the server instead of the rows.',
  {
    attributes: [['label', 'Server-Provided Filter Values and Counts']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      const server = [
        { value: 'es', label: 'Spain (120)' },
        { value: 'pe', label: 'Peru (45)' },
        { value: 'mx', label: 'Mexico (300)' },
      ];
      element.options = server;
      void (element.updateComplete as Promise<unknown>)
        .then(() => {
          element.show();
          return element.updateComplete as Promise<unknown>;
        })
        .then(() => {
          const labels = [
            ...(element.renderRoot as ParentNode).querySelectorAll(
              '[role="option"]',
            ),
          ].map((o) => o.textContent.trim());
          check(
            target,
            'server labels with counts are listed',
            labels.length === 3 && labels[0]?.includes('(120)') === true,
            labels.join(' | '),
          );
        });
    },
  },
);
