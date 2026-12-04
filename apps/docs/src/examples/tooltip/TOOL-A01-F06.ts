import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F06',
    title: 'Dismiss on Escape, scroll or activation',
    description:
      'Choose which interactions dismiss a tooltip while keeping focus in place.',
    expectedBehavior:
      'Tab to the button and press Escape. Reopen it and scroll the container or activate the trigger to try the optional dismissals.',
    controls: [
      check('scroll', 'Dismiss on scroll', true),
      check('activation', 'Dismiss on activation', true),
    ],
    render(target, { scroll, activation }) {
      const { doc, stage, button, tip } = demo(target);
      const scroller = doc.createElement('div');
      scroller.style.cssText =
        'height:6rem; overflow:auto; flex:1; border:1px solid currentColor; padding:1rem';
      const spacer = doc.createElement('div');
      spacer.style.minHeight = '8rem';
      stage.append(scroller);
      const trigger = button('Filter results');
      tip(
        trigger,
        {
          content: 'Filter by name and status',
          trigger: 'focus',
          dismissOn: [
            'escape',
            scroll ? 'scroll' : '',
            activation ? 'activation' : '',
          ].join(' '),
        },
        scroller,
      );
      scroller.append(spacer);
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Filter results</button>', [
      ['trigger', 'focus'],
      ['dismiss-on', 'escape scroll activation'],
      ['content', 'Filter by name and status'],
    ]),
);
