import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F13',
  'Async Options in the Cell Editor',
  'Options load when the editor opens, with an in-cell loading state.',
  {
    attributes: [['label', 'Async Options in the Cell Editor']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      element.options = [];
      element.loader = () =>
        new Promise((resolve) =>
          setTimeout(() => resolve(['Alpha', 'Beta']), 150),
        );
      element.show();
      void new Promise((resolve) => setTimeout(resolve, 40))
        .then(() => {
          const busy =
            (element.renderRoot as ParentNode)
              .querySelector('[part~="trigger"]')
              ?.getAttribute('aria-busy') === 'true';
          check(target, 'shows a loading state while loading', busy);
          return new Promise((resolve) => setTimeout(resolve, 400));
        })
        .then(() => {
          const rendered = element.renderRoot as ParentNode;
          const count = rendered.querySelectorAll('[role="option"]').length;
          check(
            target,
            'options render after the load',
            count === 2,
            `${count} options`,
          );
        });
    },
  },
);
