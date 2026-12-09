import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F03',
    title: 'High-contrast theme',
    description:
      'Dedicated high-contrast theme with enhanced 7:1 contrast ratios, doubled border and focus-ring widths, and diagonal pattern cues on error/warning states, independent of system mode.',
    expectedBehavior:
      'Select high-contrast and tab to the button: borders and focus ring double in thickness and warning/danger tones show a pattern cue.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', [
        'high-contrast',
        'light',
        'dark',
      ]),
      choice('tone', 'Tone', 'primary', ['primary', 'warning', 'danger']),
    ],
    api: [
      {
        kind: 'attribute',
        name: 'theme="high-contrast"',
        type: 'high-contrast',
        description:
          'Activates the 7:1 palette, doubled borders/focus rings and pattern cues.',
      },
    ],
    render(target, state) {
      const box = target.ownerDocument.createElement('div');
      box.style.padding = '1rem';
      box.style.borderRadius = '0.5rem';
      if (state.theme === 'high-contrast') {
        box.style.background = '#000000';
        box.style.color = '#ffffff';
      } else if (state.theme === 'dark') {
        box.style.background = '#111827';
        box.style.color = '#f8fafc';
      }
      target.append(box);
      copyButton(box, 'Copy secret', [
        ['value', 'sk_live_example_1234'],
        ['theme', String(state.theme)],
        ['tone', String(state.tone)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy secret', [
      ['value', 'sk_live_example_1234'],
      ['theme', 'high-contrast'],
    ]),
);
