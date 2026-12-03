import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F12',
    title: 'Animated and drawing lines',
    description:
      'The line draws in when it enters the viewport; reduced motion shows it at once.',
    expectedBehavior:
      'Scrolling the line into view draws it from the start; with reduced motion it appears instantly.',
    controls: [check('drawIn', 'Draw in', true)],
    render(target, { drawIn }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', []);
      el.toggleAttribute('draw-in', drawIn === true);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['draw-in', true]]),
);
