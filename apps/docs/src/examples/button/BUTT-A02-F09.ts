import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F09',
    title: 'Fluid sizing inside CSS grid containers',
    description:
      'Inside CSS grid layouts, fluid stretches buttons to fill their cell while selfAlign positions non-fluid buttons.',
    expectedBehavior:
      'Fluid buttons fill both track width and row height. Non-fluid buttons align inside the cell via selfAlign, while circle buttons always center.',
    controls: [
      check('fluid', 'Fluid', true),
      choice('selfAlign', 'selfAlign (when non-fluid)', 'stretch', [
        'stretch',
        'start',
        'center',
        'end',
      ]),
      {
        name: 'gap',
        label: 'Grid gap (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 24,
      },
      choice('columns', 'Column template', 'equal', [
        'equal',
        'auto',
        'minmax',
      ]),
      choice('shape', 'Shape', 'square', [
        'square',
        'default',
        'rounded',
        'circle',
      ]),
    ],
    render(target, { fluid, selfAlign, gap, columns, shape }) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.style.display = 'grid';
      grid.style.gap = `${Number(gap)}px`;
      grid.style.gridAutoRows = '52px';
      grid.style.maxWidth = '300px';
      grid.style.gridTemplateColumns =
        columns === 'auto'
          ? 'repeat(3, auto)'
          : columns === 'minmax'
            ? 'repeat(3, minmax(64px, 1fr))'
            : 'repeat(3, 1fr)';

      for (const key of [
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '*',
        '0',
        '#',
      ]) {
        const el = button(doc, key, [
          ['variant', 'tonal'],
          ['shape', String(shape)],
          ['self-align', String(selfAlign)],
        ]);
        if (fluid) el.setAttribute('fluid', '');
        grid.append(el);
      }

      target.append(grid);
    },
  },
  (frame) =>
    buttonSource(frame, '5', [
      ['fluid', true],
      ['shape', 'square'],
    ]),
);
