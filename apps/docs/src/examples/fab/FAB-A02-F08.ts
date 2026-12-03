import { dialSource, fabExample, mountDial } from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F08',
    title: 'Action tooltips and badges',
    description:
      'Actions take a tooltip and a badge (dot or count, 99+ above 99). The badge is decorative; badgeLabel is read as the description.',
    expectedBehavior:
      'The Mail action shows the count; hovering or focusing an action shows its tooltip.',
    controls: [
      {
        name: 'count',
        label: 'Mail badge',
        type: 'number',
        default: 5,
        min: 0,
        max: 200,
      },
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [['open', true]];
      mountDial(target, attributes, [
        {
          id: 'mail',
          label: 'Mail',
          icon: '✉',
          badge: Number(values.count),
          badgeLabel: 'unread messages',
          tooltip: 'Open your inbox',
        },
        {
          id: 'chat',
          label: 'Chat',
          icon: '☺',
          badge: 'dot',
          tooltip: 'Start a conversation',
        },
        { id: 'call', label: 'Call', icon: '☎' },
      ]);
    },
  },
  (frame) =>
    dialSource(
      frame,
      [['open', true]],
      [
        {
          id: 'mail',
          label: 'Mail',
          icon: '✉',
          badge: 5,
          badgeLabel: 'unread messages',
          tooltip: 'Open your inbox',
        },
      ],
    ),
);
