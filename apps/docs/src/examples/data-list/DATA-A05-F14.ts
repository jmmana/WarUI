import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

const departments = ['Engineering', 'Design', 'Sales', 'Support', 'Finance'];
const locations = ['Paris', 'Berlin', 'Rome'];
const roles = ['Lead', 'Senior', 'Junior'];
const names = [
  'Ana',
  'Álvaro',
  'Bruno',
  'Carla',
  'Émile',
  'Zoe',
  'Óscar',
  'Ñandú',
];
const staff = (count: number, withEmpty = false) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${names[i % names.length]!} ${i + 1}`,
    department:
      withEmpty && i % 11 === 5 ? null : departments[i % departments.length]!,
    location: locations[i % locations.length]!,
    role: roles[i % roles.length]!,
    priority: ['Critical', 'High', 'Medium', 'Low'][i % 4]!,
    receivedAt: Date.UTC(2026, 11, 13) - i * 3_600_000 * 7,
  }));
type Node = { id: string; name: string; kids?: Node[] };
const tree = (): Node[] =>
  ['Docs', 'Source', 'Assets'].map((root, r) => ({
    id: `r${r}`,
    name: root,
    kids: [1, 2, 3].map((k) => ({
      id: `r${r}k${k}`,
      name: `${root} folder ${k}`,
      kids: [1, 2].map((f) => ({
        id: `r${r}k${k}f${f}`,
        name: `${root} file ${k}.${f}`,
      })),
    })),
  }));
const flatTree = () => {
  const out: { id: number; name: string; parent: number | null }[] = [];
  let id = 0;
  for (let r = 0; r < 3; r++) {
    const root = ++id;
    out.push({ id: root, name: `Team ${r + 1}`, parent: null });
    for (let k = 0; k < 3; k++) {
      const mid = ++id;
      out.push({ id: mid, name: `Member ${r + 1}.${k + 1}`, parent: root });
      out.push({ id: ++id, name: `Task ${r + 1}.${k + 1}.a`, parent: mid });
    }
  }
  return out;
};
void tree;
void flatTree;
void staff;

export default datalistExample({
  id: 'DATA-A05-F14',
  title: 'Lazy loading of children',
  expected:
    'Expanding a node loads its children on demand and shows a loading status.',
  controls: [choice('delay', 'Delay (ms)', '300', ['0', '300', '1000'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'department';
    list.items = [1, 2, 3].map((n) => ({
      id: `p${n}`,
      name: `Folder ${n}`,
      lazy: true,
    }));
    list.treeChildren = 'kids';
    list.treeHasChildren = (item) => !!(item as { lazy?: boolean }).lazy;
    list.treeLoadChildren = async (item) => {
      await new Promise((resolve) => setTimeout(resolve, Number(values.delay)));
      const parent = (item as { id: string }).id;
      return [1, 2, 3].map((n) => ({
        id: `${parent}-${n}`,
        name: `Child ${n}`,
      }));
    };
    list.addEventListener('childrenLoad', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
