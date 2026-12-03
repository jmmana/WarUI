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
    featureId: 'DIVI-A04-F08',
    title: 'Theming per section',
    description: 'Apply a tone to one section.',
    expectedBehavior: 'Only this divider changes colour.',
    controls: [
      choice('tone', 'Tone', 'success', [
        'neutral',
        'primary',
        'success',
        'warning',
        'danger',
        'info',
      ]),
    ],
    render(target, { tone }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Section'],
        ['tone', String(tone)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['tone', 'success'],
    ]),
);
