import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  panel,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A05-F10',
    title: 'Reduced motion',
    description:
      'The online status pulses gently (opacity only, nothing flashes). motion="auto" follows prefers-reduced-motion, "reduce" always stills it and "full" always keeps it. The status glyph and text stay either way.',
    expectedBehavior:
      'Choosing "reduce" stops the pulse; the status is still shown.',
    controls: [
      choice('motion', 'Preference', 'auto', ['auto', 'reduce', 'full']),
    ],
    render(target, { motion }) {
      const doc = target.ownerDocument;
      target.append(
        panel(
          doc,
          avatar(doc, '', [
            ['name', 'Ana Lopez'],
            ['status', 'online'],
            ['size', 'xl'],
            ['motion', String(motion)],
            ['text-alternative', 'visible'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['status', 'online'],
      ['motion', 'auto'],
    ]),
);
