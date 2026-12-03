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
    featureId: 'DIVI-A05-F10',
    title: 'Reduced motion',
    description:
      'motion="auto" follows the system preference; reduce and full override it. Draw-in, the chevron turn and the loading pulse stop under reduce, and nothing flashes.',
    expectedBehavior:
      'With reduce the line appears at once and states stay clear.',
    api: [
      {
        kind: 'attribute',
        name: 'motion',
        type: 'auto | reduce | full',
        description: 'Motion preference. Defaults to auto.',
      },
      {
        kind: 'property',
        name: 'resolvedMotion',
        type: "'reduce' | 'full'",
        description: 'The preference after resolving auto.',
      },
    ],
    controls: [
      choice('preference', 'Preference', 'auto', ['auto', 'reduce', 'full']),
    ],
    render(target, { preference }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Section'],
        ['collapsible', true],
        ['draw-in', true],
        ['motion', String(preference)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['draw-in', true],
      ['motion', 'auto'],
    ]),
);
