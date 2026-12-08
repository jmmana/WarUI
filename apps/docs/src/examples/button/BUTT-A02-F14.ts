import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F14',
    title: 'RTL and logical alignment',
    description:
      'Logical CSS properties mirror start, end, padding, and ellipsis automatically in RTL, with opt-in directional icon mirroring via mirrorIconsInRtl.',
    expectedBehavior:
      'In RTL, start icons move to the right, space-between pins the end icon to the left, and directional icons flip only when mirrorIconsInRtl is enabled.',
    controls: [
      choice('direction', 'Direction', 'rtl', ['rtl', 'ltr']),
      choice('contentAlign', 'contentAlign', 'space-between', [
        'start',
        'center',
        'end',
        'space-between',
      ]),
      check('mirrorIconsInRtl', 'mirrorIconsInRtl', true),
      choice('overflow', 'Overflow', 'ellipsis', [
        'ellipsis',
        'visible',
        'wrap',
      ]),
    ],
    render(target, { direction, contentAlign, mirrorIconsInRtl, overflow }) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.style.display = 'grid';
      grid.style.gap = 'var(--war-space-sm)';
      grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(220px, 1fr))';

      for (const dir of [
        String(direction),
        direction === 'rtl' ? 'ltr' : 'rtl',
      ]) {
        const box = doc.createElement('div');
        box.dir = dir;
        box.style.display = 'grid';
        box.style.gap = 'var(--war-space-xs)';

        const heading = doc.createElement('div');
        heading.style.fontSize = 'var(--war-font-size-xs)';
        heading.textContent = `dir="${dir}"`;

        const directional = button(
          doc,
          dir === 'rtl'
            ? 'التالي إلى لوحة التحكم الرئيسية'
            : 'Next to main dashboard overview',
          [
            ['full-width', ''],
            ['content-align', String(contentAlign)],
            ['overflow', String(overflow)],
            ['start-icon', 'arrow-right'],
          ],
        );
        if (mirrorIconsInRtl)
          directional.setAttribute('mirror-icons-in-rtl', '');
        const endArrow = doc.createElement('span');
        endArrow.slot = 'end';
        endArrow.setAttribute('data-directional', '');
        endArrow.textContent = '→';
        endArrow.setAttribute('aria-hidden', 'true');
        directional.append(endArrow);

        const nonDirectional = button(
          doc,
          dir === 'rtl' ? 'تأكيد الحفظ' : 'Confirm save',
          [
            ['variant', 'tonal'],
            ['start-icon', 'check'],
          ],
        );
        if (mirrorIconsInRtl)
          nonDirectional.setAttribute('mirror-icons-in-rtl', '');

        box.append(heading, directional, nonDirectional);
        grid.append(box);
      }

      target.append(grid);
    },
  },
  (frame) =>
    buttonSource(frame, 'التالي', [
      ['start-icon', 'arrow-right'],
      ['mirror-icons-in-rtl', true],
    ]),
);
