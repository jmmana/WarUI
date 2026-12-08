import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx } from './_xlsx/index.js';

const source = `grid.exportData({ format: "xlsx", xlsx: { /* cell-notes */ } })`;

export default {
  featureId: 'GRID-A20-F36',
  title: 'Cell notes in Excel export',
  description:
    'Exports cell notes as native Excel comments, optionally without the author.',
  expectedBehavior:
    'Every note becomes a comment on the matching cell; the author can be hidden; custom notes come from a callback.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'xlsx.notes',
      description: '{ include, hideAuthor, author, getNote(cell) }.',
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
    const state = { include: true, hideAuthor: false };
    const result = demo.output('Notes result', 'Not exported yet', 'Notes');
    const code = demo.code('Comments XML');
    demo.toggle('Include notes', true, (on) => {
      state.include = on;
    });
    demo.toggle('Hide author', false, (on) => {
      state.hideAuthor = on;
    });
    demo.button('Export notes', () => {
      const file = exportXlsx(grid, {
        xlsx: {
          notes: {
            include: state.include,
            hideAuthor: state.hideAuthor,
            author: 'Reviewer',
            getNote: ({
              row,
              column,
            }: {
              row: { age: number };
              column: { id: string };
            }) =>
              column.id === 'age' && row.age >= 60
                ? { text: `Age ${row.age}: check eligibility` }
                : undefined,
          },
        },
      });
      const comments = file.text('xl/comments1.xml');
      const count = (comments.match(/<comment /gu) ?? []).length;
      result.value = `${count} comments; authors: ${state.hideAuthor ? 'hidden' : 'Reviewer'}`;
      code.textContent = comments.slice(0, 500) || '(no comments part)';
    });
  },
} satisfies Example;
