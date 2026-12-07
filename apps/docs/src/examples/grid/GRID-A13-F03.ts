import {
  createGrid,
  createReferenceResolver,
  type ReferenceMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const resolver = createReferenceResolver(grid, {
  formulas: { referenceMode: 'columnId', rowAddressing: 'index' },
});
const result = resolver.resolveReference('$C$2:C10');
if (result.ok) console.log(result.normalized, result.ranges);
else console.log(result.error);`;

type Row = Record<string, number>;

export default {
  featureId: 'GRID-A13-F03',
  title: 'Cell reference grammar',
  description:
    'Type an A1-style reference and see which grid cells it resolves to.',
  expectedBehavior:
    'B2:D4 highlights a 3x3 block and A:A highlights a column. Hiding column B shifts letters in visual mode but not in columnId mode.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'resolveReference',
      description: 'Resolves reference text to columns and rows.',
    },
    {
      kind: 'Method',
      name: 'getCellAddress',
      description: 'Returns the address of a cell by row id and column id.',
    },
    {
      kind: 'Option',
      name: 'formulas.referenceMode',
      type: "'visual' | 'columnId'",
      description: 'How column letters are assigned.',
    },
    {
      kind: 'Option',
      name: 'formulas.columnLetterMap',
      type: 'Record<string, string>',
      description: 'Explicit letter to column id mapping.',
    },
    {
      kind: 'Option',
      name: 'formulas.rowAddressing',
      type: "'index' | 'rowId'",
      description: 'How row numbers are assigned.',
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
    const ids = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
    let reference = 'B2:D4';
    let referenceMode: ReferenceMode = 'visual';
    let hideB = false;
    let letters = true;
    let hit = new Set<string>();

    const result = (
      grid: ReturnType<typeof build>,
    ): ReturnType<
      ReturnType<typeof createReferenceResolver>['resolveReference']
    > => {
      const resolver = createReferenceResolver(grid, {
        formulas: { referenceMode },
      });
      return resolver.resolveReference(reference);
    };

    function build() {
      const probe = createGrid<Row>({
        batching: 'sync',
        rows: Array.from({ length: 10 }, (_, i) =>
          Object.fromEntries([
            ['id', i + 1],
            ...ids.map((c) => [c, (i + 1) * 10]),
          ]),
        ),
        columns: ids.map((id) => ({
          id,
          field: id,
          hidden: hideB && id === 'c2',
        })),
        getRowId: (row) => String(row.id),
      });
      const resolver = createReferenceResolver(probe, {
        formulas: { referenceMode },
      });
      return createGrid<Row>({
        batching: 'sync',
        rows: probe.getState().rows,
        columns: ids.map((id) => {
          const name = resolver.getColumnLetters(id) ?? id;
          return {
            id,
            field: id,
            width: 110,
            hidden: hideB && id === 'c2',
            header: letters ? `Column ${name}` : id,
          };
        }),
        getRowId: (row) => String(row.id),
      });
    }

    const demo = mountGridDemo<Row>(target, {
      grid: build(),
      label: 'Reference grid',
      height: 400,
      selection: 'none',
      editable: [],
      cellClass: (row, columnId) =>
        hit.has(`${(row.id as number) - 1}:${columnId}`)
          ? 'is-crash'
          : undefined,
    });
    const status = demo.output('Reference result', '', 'Resolution');

    const update = () => {
      const old = demo.grid;
      const next = build();
      const parsed = result(next);
      hit = new Set<string>();
      if (parsed.ok)
        for (const range of parsed.ranges)
          for (const r of range.rowIndices)
            for (const c of range.columnIds) hit.add(`${r}:${c}`);
      status.value = parsed.ok
        ? `Resolves to ${hit.size} cells (${parsed.normalized})`
        : parsed.error;
      demo.setGrid(next);
      old.dispose();
    };

    const text = demo.input('Reference', {}, (value) => {
      reference = value;
      update();
    });
    text.value = reference;
    demo.select(
      'Reference mode',
      [
        ['visual', 'Visual'],
        ['columnId', 'Column id'],
      ],
      (value) => {
        referenceMode = value as ReferenceMode;
        update();
      },
      referenceMode,
    );
    demo.toggle('Hide column B', hideB, (on) => {
      hideB = on;
      update();
    });
    demo.toggle('Show letter headers', letters, (on) => {
      letters = on;
      update();
    });
    update();
  },
} satisfies Example;
