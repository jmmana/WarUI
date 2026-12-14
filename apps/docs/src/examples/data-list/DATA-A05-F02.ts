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
  id: 'DATA-A05-F02',
  title: 'Group by a key function',
  expected:
    'The key function buckets items by relative date, month or initial; shifting the clock moves items between buckets.',
  controls: [
    choice('strategy', 'Strategy', 'relative', [
      'relative',
      'month',
      'initial',
    ]),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'department';
    list.items = staff(40);
    let now = Date.UTC(2026, 11, 13, 12);
    const day = 86_400_000;
    const group = (item: unknown) => {
      const person = item as { receivedAt: number; name: string };
      if (values.strategy === 'initial')
        return { key: person.name[0]!, label: person.name[0]! };
      if (values.strategy === 'month')
        return new Date(person.receivedAt).toISOString().slice(0, 7);
      const age = Math.floor((now - person.receivedAt) / day);
      if (age <= 0) return { key: 0, label: 'Today' };
      if (age === 1) return { key: 1, label: 'Yesterday' };
      return age < 7
        ? { key: 2, label: 'This week' }
        : { key: 3, label: 'Older' };
    };
    list.groupBy = group;
    list.groupOrder = values.strategy === 'relative' ? 'asc' : 'none';
    button('Shift now one day', () => {
      now += day;
      list.groupBy = (item: unknown, index: number) => group(item) ?? index;
      log('now shifted');
    });
  },
});
