import { selectDemo } from '../../lib/select-demo-kit.js';

const large = Array.from({ length: 50 }, (_, f) => ({
  value: `f${f}`,
  label: `Folder ${f + 1}`,
  children: Array.from({ length: 100 }, (_, i) => ({
    value: `f${f}-${i}`,
    label: `File ${f + 1}.${i + 1}`,
  })),
}));

export default selectDemo(
  'SELE-A07-F24',
  'Virtualized grouped and tree lists',
  'A tree of 5,000 files renders only the rows in view.',
  {
    attributes: [
      ['label', 'File'],
      ['tree', true],
      ['virtual', true],
    ],
    options: large,
    props: { expandedValues: large.map((folder) => folder.value) },
  },
);
