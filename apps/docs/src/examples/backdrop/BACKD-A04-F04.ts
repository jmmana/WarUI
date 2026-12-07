import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F04',
    title: 'Use with tours and highlights',
    description:
      'tour is an array of { target, title, text }; every step spotlights one element and the card offers Back, Next and Done.',
    expectedBehavior: 'Next moves the highlight to the next element.',
    controls: [check('open', 'Start tour', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ...(v.open ? ([['open', true]] as const) : []),
      ]);
      demo.stage.querySelector('p')?.setAttribute('id', 'tour-a');
      demo.button.id = 'tour-b';
      demo.backdrop.tour = [
        {
          target: '#tour-a',
          title: 'Welcome',
          text: 'This is the intro text.',
        },
        { target: '#tour-b', title: 'Controls', text: 'Use this button.' },
      ];
    },
  },
  (frame) => backdropSource(frame, '', [['open', true]]),
);
