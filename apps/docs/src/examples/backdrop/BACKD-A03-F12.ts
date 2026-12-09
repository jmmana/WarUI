import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F12',
    title: 'Busy semantics',
    description:
      'While shown, the covered region gets aria-busy and a polite live region announces the start and the finish once, without repeats.',
    expectedBehavior:
      'The region is busy while loading; the status line announces start and end.',
    controls: [
      {
        name: 'message',
        label: 'Message',
        type: 'text',
        default: 'Saving changes',
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', String(v.message)],
        ['done-text', 'Changes saved'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving changes'],
      ['done-text', 'Changes saved'],
    ]),
);
