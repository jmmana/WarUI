import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F02',
    title: 'Message and subtitle',
    description:
      'message and detail show live text such as Saving with a subtitle; the live region announces changes politely.',
    expectedBehavior: 'Edit the message and the layer text follows.',
    controls: [
      { name: 'message', label: 'Message', type: 'text', default: 'Saving' },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', String(v.message)],
        ['detail', 'Please keep this tab open'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['detail', 'Please keep this tab open'],
    ]),
);
