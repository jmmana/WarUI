import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F07',
    title: 'Initials styling',
    description:
      'initials-case sets upper, lower or as-written initials. Initials come from the first letters of the first and last word and work in any script. Font family, weight and colours are set with --war-avatar-font-family, --war-avatar-font-weight, --war-avatar-background and --war-avatar-foreground; the defaults pair token colours that meet the contrast requirement.',
    expectedBehavior:
      'Choosing a casing changes the initials immediately; an unknown value uses upper case.',
    controls: [
      choice('initialsCase', 'Casing', 'lower', [
        'upper',
        'lower',
        'none',
        'unknown',
      ]),
    ],
    render(target, { initialsCase }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['name', 'ada lovelace'],
            ['size', 'xl'],
            ['initials-case', String(initialsCase)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'ada lovelace'],
      ['initials-case', 'lower'],
    ]),
);
