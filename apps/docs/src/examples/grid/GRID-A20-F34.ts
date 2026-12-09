import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx, excerpt } from './_xlsx/index.js';

const source = `grid.exportData({ format: "xlsx", xlsx: { /* sheet-protection */ } })`;

export default {
  featureId: 'GRID-A20-F34',
  title: 'Excel sheet protection and locked cells',
  description:
    'Protects the exported sheet: optional password, locked read-only cells, unlocked editable cells, hidden formulas and allowed actions.',
  expectedBehavior:
    'Read-only cells are locked and editable ones unlocked; allowed actions stay possible; formulas are hidden when configured.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'xlsx.protection',
      description:
        '{ password, lockReadOnly, editableColumns, isEditable, hideFormulas, allow }.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const state = {
      protect: true,
      lockReadOnly: true,
      hideFormulas: false,
      allow: new Set<string>(['sort', 'filter']),
    };
    const result = demo.output(
      'Protection result',
      'Not exported yet',
      'Protection',
    );
    const code = demo.code('Sheet protection XML');
    demo.toggle('Protect sheet', true, (on) => {
      state.protect = on;
    });
    demo.toggle('Lock read-only cells', true, (on) => {
      state.lockReadOnly = on;
    });
    demo.toggle('Hide formulas', false, (on) => {
      state.hideFormulas = on;
    });
    for (const action of ['sort', 'filter', 'formatColumns'])
      demo.toggle(`Allow ${action}`, action !== 'formatColumns', (on) => {
        if (on) state.allow.add(action);
        else state.allow.delete(action);
      });
    demo.button('Export protected sheet', () => {
      const file = exportXlsx(
        grid,
        state.protect
          ? {
              xlsx: {
                totalsAsFormulas: true,
                protection: {
                  password: 'demo',
                  lockReadOnly: state.lockReadOnly,
                  editableColumns: ['name', 'age', 'company'],
                  hideFormulas: state.hideFormulas,
                  allow: [...state.allow],
                },
              },
            }
          : {},
      );
      const styles = file.text('xl/styles.xml');
      const unlocked = (styles.match(/locked="0"/gu) ?? []).length;
      result.value = `${file.text('xl/worksheets/sheet1.xml').includes('<sheetProtection') ? 'Protected' : 'Not protected'}; unlocked cell styles: ${unlocked}`;
      code.textContent = excerpt(
        file.text('xl/worksheets/sheet1.xml'),
        'sheetProtection',
        300,
      );
    });
  },
} satisfies Example;
