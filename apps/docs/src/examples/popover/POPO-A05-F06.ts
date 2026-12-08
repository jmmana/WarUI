import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F06',
  'Guided tour steps',
  'Next and Back move the popover between the targets.',
  {
    attributes: [
      ['close-on-outside', 'false'],
      ['closable', true],
    ],
    setup: ({ pop, anchor, button }) => {
      const targets = ['Search', 'Filter', 'Export'].map((name) =>
        button(name, () => {}),
      );
      pop.steps = targets.map((target) => ({
        anchor: target,
        heading: target.textContent,
        content: `This is ${target.textContent}.`,
      }));
      pop.trigger = 'manual';
      anchor.textContent = 'Start tour';
      anchor.addEventListener('click', () => {
        pop.goTo(0);
        void pop.show();
      });
    },
    code: "const targets = ['Search', 'Filter', 'Export'].map((name) => button(name, () => {}));\npop.steps = targets.map((target) => ({ anchor: target, heading: target.textContent, content: `This is ${target.textContent}.` }));\npop.trigger = 'manual';\nanchor.textContent = 'Start tour';\nanchor.addEventListener('click', () => { pop.goTo(0); void pop.show(); });",
  },
);
