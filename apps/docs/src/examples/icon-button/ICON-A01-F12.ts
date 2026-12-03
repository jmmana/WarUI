import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F12',
    title: 'Icon animations',
    description:
      'animation plays a preset (spin, bounce, pulse, shake) once when the icon or active changes, or on play(). Reduced-motion users get no animation; rapid changes restart it.',
    expectedBehavior:
      'Each click replays the preset; with prefers-reduced-motion the icon changes instantly.',
    controls: [
      choice('animation', 'Preset', 'spin', [
        'none',
        'spin',
        'bounce',
        'pulse',
        'shake',
      ]),
    ],
    render(target, { animation }) {
      const doc = target.ownerDocument;
      const button = iconButton(doc, 'Replay', [
        ['icon', 'star'],
        ['animation', String(animation)],
        ['toggle', true],
      ]);
      target.append(row(doc, button));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Replay'],
      ['icon', 'star'],
      ['animation', 'spin'],
      ['toggle', true],
    ]),
);
