import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A05-F05',
    title: 'Data as text alternative',
    description:
      'The line, label and spacing are available as a sentence that always matches the visual state. It can be shown, hidden, or exposed only to assistive technology; it is also set as the description.',
    expectedBehavior:
      'The text form appears below the divider and matches what is drawn.',
    api: [
      {
        kind: 'attribute',
        name: 'text-alternative',
        type: 'none | visible | sr-only',
        description: 'Renders the description as text. Defaults to none.',
      },
      {
        kind: 'method',
        name: 'describe()',
        type: 'string',
        description: 'The same sentence, for custom help text.',
      },
    ],
    controls: [
      choice('visibility', 'Visibility', 'visible', [
        'none',
        'visible',
        'sr-only',
      ]),
    ],
    render(target, { visibility }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Chapter two'],
        ['spacing', 'md'],
        ['line-style', 'dashed'],
        ['text-alternative', String(visibility)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Chapter two'],
      ['spacing', 'md'],
      ['line-style', 'dashed'],
      ['text-alternative', 'visible'],
    ]),
);
