import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F10',
    title: 'Appear on keyboard end key',
    description: 'Show the button when the reader jumps with End or Page Down.',
    expectedBehavior:
      'Focus the panel and press End or Page Down: the button shows even below the threshold.',
    controls: [
      { name: 'jump', label: 'Show on jump', type: 'checkbox', default: true },
    ],
    render(target, { jump }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '100000'],
        ['show-on-jump', jump === true],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['show-on-jump', true],
    ]),
);
