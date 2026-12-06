import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const intents = [
  'primary',
  'secondary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F13',
    title: 'Dashed add-action style',
    description:
      'Dashed border and muted label for empty-slot and add-item actions on outlined or ghost variants.',
    expectedBehavior:
      'The border renders dashed, adopts the intent color on hover, and fills container width when block is enabled.',
    controls: [
      check('dashed', 'Dashed', true),
      choice('intent', 'Intent', 'primary', intents),
      check('block', 'Block (full width)', true),
    ],
    render(target, { dashed, intent, block }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['variant', 'outlined'],
        ['intent', String(intent)],
        ['aria-label', 'Add card'],
      ];
      if (dashed) attrs.push(['dashed', true]);
      if (block) attrs.push(['block', true]);
      target.append(button(doc, '+ Add card', attrs));
    },
  },
  (frame) =>
    buttonSource(frame, '+ Add card', [
      ['variant', 'outlined'],
      ['dashed', true],
      ['block', true],
    ]),
);
