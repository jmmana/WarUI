import {
  check,
  chip,
  chipGroup,
  groupExample,
  groupSource,
  chipSource,
} from '../../lib/chip-example.js';

const FACETS: ReadonlyArray<[string, number]> = [
  ['In stock', 42],
  ['On sale', 128],
  ['Refurbished', 0],
];

export default groupExample(
  {
    featureId: 'CHIP-A04-F05',
    title: 'Faceted counts',
    description:
      'Chips display live facet counts capped at count-max (default 99+). When disable-empty is enabled, chips whose count reaches 0 are automatically disabled.',
    expectedBehavior:
      'Toggle disable-empty or click Update counts to see zero-count facets disable and re-enable live.',
    controls: [check('disableEmpty', 'Disable empty facets', true)],
    render(target, { disableEmpty }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Availability'],
        ['selection-mode', 'multiple'],
        ...(disableEmpty
          ? ([['disable-empty', true]] as [string, true][])
          : []),
      ]) as HTMLElement & {
        setCount?: (value: string, count: number) => boolean;
      };
      for (const [label, count] of FACETS) {
        group.append(
          chip(doc, '', [
            ['label', label],
            ['value', label],
            ['variant', 'filter'],
            ['count', String(count)],
          ]),
        );
      }
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Toggle Refurbished count (0 / 3)';
      btn.style.marginBlockStart = 'var(--war-space-sm)';
      let restocked = false;
      btn.addEventListener('click', () => {
        restocked = !restocked;
        group.setCount?.('Refurbished', restocked ? 3 : 0);
      });
      target.append(group, btn);
    },
  },
  (frame) => {
    const children = FACETS.map(
      ([label, count]) =>
        `  ${chipSource(frame, '', [
          ['label', label],
          ['variant', 'filter'],
          ['count', String(count)],
        ])}`,
    ).join('\n');
    return groupSource(frame, `\n${children}\n`, [
      ['label', 'Availability'],
      ['selection-mode', 'multiple'],
      ['disable-empty', true],
    ]);
  },
);
