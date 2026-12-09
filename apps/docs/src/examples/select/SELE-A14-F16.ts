import { selectDemo, many } from '../../lib/select-demo-kit.js';

let last = '';

export default selectDemo(
  'SELE-A14-F16',
  'Large multi-select selections',
  'Select every one of 10,000 options at once; the trigger still shows three chips and a count.',
  {
    attributes: [
      ['label', 'Users'],
      ['multiple', true],
      ['virtual', true],
      ['max-tags', 3],
      ['searchable', true],
    ],
    options: many,
    props: { value: many.slice(0, 5) },
    state: (el) =>
      `selected: ${(el.getValue() as unknown[]).length.toLocaleString('en')} of ${many.length.toLocaleString('en')}${last}`,
    actions: {
      'Select all options': (el) => {
        const start = performance.now();
        (el as unknown as { selectAllOptions(): void }).selectAllOptions();
        last = ` | last select-all: ${Math.round(performance.now() - start)} ms`;
      },
      'Deselect all': (el) =>
        (el as unknown as { deselectAll(): void }).deselectAll(),
      'Invert selection': (el) =>
        (el as unknown as { invertSelection(): void }).invertSelection(),
    },
  },
);
