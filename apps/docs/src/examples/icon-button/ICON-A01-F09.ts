import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F09',
    title: 'Direction-aware icons',
    description:
      'mirror="auto" flips names listed in WAR_MIRRORED_ICONS (arrows, chevrons) in right-to-left layouts and leaves symbols such as check alone; always and never override it. The list is plain data.',
    expectedBehavior:
      'In the RTL box the arrow points the other way; check never flips unless mirror is always.',
    controls: [
      check('rtl', 'Right-to-left', true),
      choice('mirror', 'Mirror', 'auto', ['auto', 'always', 'never']),
    ],
    render(target, { rtl, mirror }) {
      const doc = target.ownerDocument;
      const box = row(
        doc,
        iconButton(doc, 'Next', [
          ['icon', 'arrow-right'],
          ['mirror', String(mirror)],
        ]),
        iconButton(doc, 'Done', [
          ['icon', 'check'],
          ['mirror', String(mirror)],
        ]),
      );
      box.dir = rtl ? 'rtl' : 'ltr';
      target.append(box);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Next'],
      ['icon', 'arrow-right'],
      ['mirror', 'auto'],
    ]),
);
