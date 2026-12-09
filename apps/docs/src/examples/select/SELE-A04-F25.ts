import { selectDemo } from '../../lib/select-demo-kit.js';

const first = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
];
const list = (el: { options?: unknown }) => el.options as typeof first;

export default selectDemo(
  'SELE-A04-F25',
  'Options Change Event and Diff',
  'war-options-change says what was added, removed, renamed or moved.',
  {
    attributes: [['label', 'Category']],
    props: { options: first, diffMode: 'full' },
    events: ['war-options-change'],
    actions: {
      Add: (el) => (el.options = [...list(el), { value: 'd', label: 'Delta' }]),
      Remove: (el) => (el.options = list(el).slice(1)),
      Rename: (el) =>
        (el.options = list(el).map((o, i) =>
          i ? o : { ...o, label: `${o.label}!` },
        )),
      Reorder: (el) => (el.options = [...list(el)].reverse()),
      Reset: (el) => (el.options = first),
      'Counts only': (el) => (el.diffMode = 'counts'),
    },
  },
);
