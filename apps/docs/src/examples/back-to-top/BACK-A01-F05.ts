import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F05',
    title: 'Custom scroll container',
    description:
      'Track a scroll container such as a panel instead of the window.',
    expectedBehavior:
      'The button follows the panel scroll, not the page; several instances can coexist.',
    controls: [
      {
        name: 'second',
        label: 'Second panel',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, { second }) {
      for (let i = 0; i < (second === true ? 2 : 1); i++) {
        const { root } = backToTopDemo(target.ownerDocument, [
          ['threshold', '40'],
        ]);
        target.append(root);
      }
    },
  },
  (frame) => backToTopSource(frame, '', [['container', '#panel']]),
);
