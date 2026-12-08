import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';

const source =
  "const blank = (id: string) => ({ ...editRows(1)[0]!, id, name: '', company: '', age: 0, gender: '', email: '' });\nlet n = 0;\nconst e = mountEditDemo(target, {\n  rows: [...editRows(4), blank('entry-0')],\n  commit: (id, field, value) => {\n    e.store.update(id, { [field]: value });\n    if (id === `entry-${n}` && value) {\n      n += 1;\n      e.store.add(blank(`entry-${n}`));\n      e.log.add('entryRowCommit');\n    }\n    return undefined;\n  },\n});\nconst exported = e.demo.output('Exported rows', '4', 'Export');\ne.demo.button('Count exported rows', () => (exported.textContent = String(e.store.rows().filter((r) => r.name).length)));\ne.demo.button('Type in entry row', () => e.start(`entry-${n}`, 'name'));";

export default {
  featureId: 'GRID-A14-F42',
  title: 'Always-present entry row',
  description:
    'A blank entry row is always shown at the bottom (or top) of the grid; typing into it creates a new record and a fresh entry row appears. It can be sticky so it stays visible while scrolling, show hint text, and be prefilled with defaults or a template. Optionally the grid also keeps a number of spare empty rows and columns at the end for spreadsheet-like data entry. This merges the always-empty row with the sticky trailing add-row, spare rows and columns, always-visible add-new row and new-row template ideas from later parts.',
  expectedBehavior:
    'Typing in the entry row creates a record and a new entry row appears; spare rows remain empty and are not exported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'entryRow',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'position',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'sticky',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const blank = (id: string) => ({
      ...editRows(1)[0]!,
      id,
      name: '',
      company: '',
      age: 0,
      gender: '',
      email: '',
    });
    let n = 0;
    const e = mountEditDemo(target, {
      rows: [...editRows(4), blank('entry-0')],
      commit: (id, field, value) => {
        e.store.update(id, { [field]: value });
        if (id === `entry-${n}` && value) {
          n += 1;
          e.store.add(blank(`entry-${n}`));
          e.log.add('entryRowCommit');
        }
        return undefined;
      },
    });
    const exported = e.demo.output('Exported rows', '4', 'Export');
    e.demo.button(
      'Count exported rows',
      () =>
        (exported.textContent = String(
          e.store.rows().filter((r) => r.name).length,
        )),
    );
    e.demo.button('Type in entry row', () => e.start(`entry-${n}`, 'name'));
  },
} satisfies Example;
