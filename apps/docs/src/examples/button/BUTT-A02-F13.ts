import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const aligns = ['start', 'center', 'end', 'space-between'] as const;

export default buttonExample(
  {
    featureId: 'BUTT-A02-F13',
    title: 'Content alignment: start, center, end, space-between',
    description:
      'Logical content alignment inside full-width buttons, pinning trailing icons to the end edge in space-between mode.',
    expectedBehavior:
      'Center groups content in the middle; start and end move the group to the respective edge; space-between keeps start icon + label at start and pushes the end icon to the end edge.',
    controls: [
      choice('contentAlign', 'Highlight mode', 'space-between', [...aligns]),
      check('showStart', 'Show start icon', true),
      check('showEnd', 'Show end chevron', true),
      {
        name: 'containerWidth',
        label: 'Container width (px)',
        type: 'number',
        default: 320,
        min: 180,
        max: 520,
      },
    ],
    render(target, { contentAlign, showStart, showEnd, containerWidth }) {
      const doc = target.ownerDocument;
      const stack = doc.createElement('div');
      stack.style.display = 'grid';
      stack.style.gap = 'var(--war-space-sm)';
      stack.style.width = `${Number(containerWidth)}px`;
      stack.style.maxWidth = '100%';

      for (const align of aligns) {
        const attrs: [string, string][] = [
          ['full-width', ''],
          ['content-align', align],
          ['variant', align === contentAlign ? 'solid' : 'outlined'],
        ];
        if (showStart) attrs.push(['start-icon', 'check']);
        const el = button(doc, `Select account (${align})`, attrs);
        if (showEnd) {
          const end = doc.createElement('span');
          end.slot = 'end';
          end.textContent = '›';
          end.setAttribute('aria-hidden', 'true');
          el.append(end);
        }
        stack.append(el);
      }

      target.append(stack);
    },
  },
  (frame) =>
    buttonSource(frame, 'Select account', [
      ['full-width', true],
      ['content-align', 'space-between'],
    ]),
);
