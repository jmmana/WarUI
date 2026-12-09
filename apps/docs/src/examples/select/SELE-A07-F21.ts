import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A07-F21',
  'Lazy-loaded tree children',
  'Children are fetched the first time a node opens. The server here is simulated.',
  {
    attributes: [
      ['label', 'Folder'],
      ['tree', true],
    ],
    options: [
      { value: 'docs', label: 'Documents', hasChildren: true },
      { value: 'photos', label: 'Photos', hasChildren: true },
    ],
    props: {
      childLoader: (folder: { value: string }) =>
        later(
          [1, 2, 3].map((n) => ({
            value: `${folder.value}/${n}`,
            label: `File ${n}`,
          })),
          700,
        ),
    },
    events: ['war-tree-toggle'],
  },
);
