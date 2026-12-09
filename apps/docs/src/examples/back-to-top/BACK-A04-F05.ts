import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F05',
    title: 'Disabled and loading',
    description: 'Communicate unavailable and busy states.',
    expectedBehavior: 'Switch between enabled, disabled and loading states.',
    controls: [
      choice('state', 'State', 'enabled', ['enabled', 'disabled', 'loading']),
    ],
    render(target, { state }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ...(state === 'enabled' ? [] : [[state, 'true'] as const]),
      ]);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['loading', 'true']]),
);
