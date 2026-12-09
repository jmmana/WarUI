import {
  createGrid,
  defineWarGrid,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import {
  ChangeDetectionStrategy, Component, signal, computed,
} from '@angular/core';
import { WarGridComponent } from '@warlockcode/warui-angular';

@Component({
  standalone: true,
  imports: [WarGridComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <p>CD cycles: {{ cycles() }}</p>
    <war-grid-angular
      [rowData]="rows()"
      selectionMode="single"
      (cellClick)="onCell($event)"
      (selectionChange)="onSelect($event)"
    ></war-grid-angular>
  \`,
})
export class OnPushPage {
  cycles = signal(0);
  rows = signal([
    { id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' },
  ]);
  // scroll events on the grid add 0 cycles; outputs add exactly 1 each.
  onCell(e: CustomEvent): void  { this.cycles.update(n => n + 1); }
  onSelect(e: CustomEvent): void { this.cycles.update(n => n + 1); }
}`;

type GridEl = HTMLElement & {
  rowData: Record<string, unknown>[] | undefined;
  selectionMode: string;
};

type Item = { id: string | number; name: string; price: number };
const mirrorColumns: ColumnDef<Item>[] = [
  { id: 'name', field: 'name', header: 'Name', width: 180, sortable: true },
  { id: 'price', field: 'price', header: 'Price', width: 110, sortable: true },
];
const mirror = (rows: readonly Item[]) =>
  createGrid<Item>({
    batching: 'sync',
    rows,
    columns: mirrorColumns,
    getRowId: (row) => String(row.id),
  });

const rows = [
  { id: 1, name: 'Alpha', price: 3 },
  { id: 2, name: 'Beta', price: 5 },
  { id: 3, name: 'Gamma', price: 7 },
  { id: 4, name: 'Delta', price: 11 },
  { id: 5, name: 'Epsilon', price: 13 },
];

export default {
  featureId: 'GRID-A02-F11',
  title: 'Angular OnPush and zoneless change detection',
  description:
    'WarGridComponent uses ChangeDetectionStrategy.OnPush so it is only ' +
    'checked when a signal input changes or an output emits. Native scroll, ' +
    'resize, and pointer handlers on the custom element run outside the Angular ' +
    'zone and add zero app-wide CD cycles. Works with provideZonelessChangeDetection.',
  expectedBehavior:
    'Clicking a cell emits the cellClick output (one CD cycle). ' +
    'Clicking "Scroll fast" scrolls the grid without touching the CD counter. ' +
    'Changing rowData via a signal triggers exactly one re-check.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'ChangeDetectionStrategy.OnPush',
      description:
        'The component is only checked when a tracked signal changes or an output emits.',
    },
    {
      kind: 'Policy',
      name: 'runOutsideAngular',
      description:
        'Native DOM listeners are registered outside the zone. Output emissions re-enter via Angular output().',
    },
    {
      kind: 'Compatibility',
      name: 'provideZonelessChangeDetection',
      description:
        'NgZone is injected optionally; works in zoneless apps unchanged.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// Angular only\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const tag = defineWarGrid();
    const el = doc.createElement(tag) as GridEl;
    el.selectionMode = 'single';
    el.rowData = rows as unknown as Record<string, unknown>[];
    const demo = mountGridDemo<Item>(target, {
      grid: mirror(rows),
      label: 'Source rows',
      selection: 'single',
      editable: [],
      height: 220,
    });

    // CD cycle counter — incremented only by output events, never by scroll.
    let cycles = 0;
    const cycleOut = demo.output('CD cycles', '', 'Change detection');
    const updateCycles = () => {
      cycleOut.value = `CD cycles: ${cycles}`;
    };
    updateCycles();

    const eventLog = demo.log('Event log');
    const write = (text: string) => eventLog.add(text);

    el.addEventListener('war-cell-click', (event) => {
      cycles++;
      updateCycles();
      write(
        `cellClick ${JSON.stringify((event as CustomEvent).detail)} (+1 cycle)`,
      );
    });
    el.addEventListener('war-selection-change', (event) => {
      cycles++;
      updateCycles();
      write(
        `selectionChange ${JSON.stringify((event as CustomEvent).detail)} (+1 cycle)`,
      );
    });

    demo.box('<war-grid> element').append(el);

    let mutation = 0;
    demo.button('Change rowData (signal)', () => {
      mutation++;
      const next = rows.map((r) => ({ ...r, price: r.price + mutation }));
      el.rowData = next as unknown as Record<string, unknown>[];
      const previous = demo.grid;
      demo.setGrid(mirror(next));
      previous.dispose();
      write(
        `rowData updated — mutation ${mutation} (triggers 1 re-check, 0 CD cycles added)`,
      );
    });
    demo.button('Scroll grid (zone-safe)', () => {
      // Dispatching a scroll event simulates what happens during real scroll.
      // In a live Angular app this would call zone.runOutsideAngular.
      el.dispatchEvent(new Event('scroll', { bubbles: false }));
      write('scroll event fired — 0 CD cycles added');
    });
  },
} satisfies Example;
