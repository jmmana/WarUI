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
    featureId: 'BUTT-A01-F03',
    title: 'Outlined variant',
    description:
      'Transparent rest background with a 1px intent-colored border and identical outer box dimensions to solid.',
    expectedBehavior:
      'The border and label follow the selected intent over light, gray, or patterned surfaces without layout shift.',
    controls: [
      choice('intent', 'Intent', 'primary', intents),
      choice('surface', 'Surface', 'white', ['white', 'gray', 'image']),
      check('disabled', 'Disabled', false),
    ],
    render(target, { intent, surface, disabled }) {
      const doc = target.ownerDocument;
      const stage = doc.createElement('div');
      stage.style.padding = 'var(--war-space-md)';
      stage.style.borderRadius = 'var(--war-radius-md)';
      stage.style.background =
        surface === 'gray'
          ? 'var(--war-color-neutral-container)'
          : surface === 'image'
            ? 'repeating-linear-gradient(45deg, var(--war-color-surface), var(--war-color-surface) 8px, var(--war-color-neutral-container) 8px, var(--war-color-neutral-container) 16px)'
            : 'var(--war-color-surface)';
      const btn = button(doc, 'Cancel', [
        ['variant', 'outlined'],
        ['intent', String(intent)],
      ]);
      if (disabled) btn.setAttribute('disabled', '');
      stage.append(btn);
      target.append(stage);
    },
  },
  (frame) =>
    buttonSource(frame, 'Cancel', [
      ['variant', 'outlined'],
      ['intent', 'primary'],
    ]),
);
