import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
];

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
    featureId: 'BUTT-A01-F15',
    title: 'Consistent interaction state mapping',
    description:
      'Shared state-layer rules for rest, hover, active, focus-visible, disabled, focusableWhenDisabled, and loading.',
    expectedBehavior:
      'Each forced state applies a consistent visual delta across variants, and loading preserves button width with aria-busy.',
    controls: [
      choice('variant', 'Variant', 'solid', variants),
      choice('intent', 'Intent', 'primary', intents),
      choice('state', 'State', 'rest', [
        'rest',
        'hover',
        'active',
        'focus',
        'disabled',
      ]),
      check('loading', 'Loading', false),
    ],
    render(target, { variant, intent, state, loading }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['variant', String(variant)],
        ['intent', String(intent)],
        ['forced-state', String(state)],
      ];
      if (loading) attrs.push(['loading', true]);
      target.append(button(doc, 'Save changes', attrs));
    },
  },
  (frame) =>
    buttonSource(frame, 'Save changes', [
      ['variant', 'solid'],
      ['focusable-when-disabled', true],
    ]),
);
