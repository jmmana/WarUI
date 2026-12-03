import {
  check,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F09',
    title: 'Disabled and hidden actions',
    description:
      'disabled keeps an action in place, focusable and announced as unavailable, with reason as its description. hidden removes it with no gap.',
    expectedBehavior:
      'Turning on disabled greys out Chat and explains why; turning on hidden removes Call.',
    controls: [
      check('disabled', 'Disable Chat', true),
      check('hidden', 'Hide Call'),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [['open', true]];
      mountDial(target, attributes, [
        { id: 'mail', label: 'Mail', icon: '✉' },
        {
          id: 'chat',
          label: 'Chat',
          icon: '☺',
          disabled: Boolean(values.disabled),
          reason: 'Sign in to chat',
        },
        {
          id: 'call',
          label: 'Call',
          icon: '☎',
          hidden: Boolean(values.hidden),
        },
      ]);
    },
  },
  (frame) =>
    dialSource(
      frame,
      [['open', true]],
      [
        {
          id: 'chat',
          label: 'Chat',
          disabled: true,
          reason: 'Sign in to chat',
        },
        { id: 'call', label: 'Call', hidden: true },
      ],
    ),
);
