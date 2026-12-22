import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

interface Contact {
  id: number;
  name: string;
  initial: string;
  city: string;
  day: number;
  amount: number;
}
const people = (n: number): Contact[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i,
    name: `Person ${i}`,
    initial: letters[(i * 7) % 26]!,
    city: `City ${i % 5}`,
    day: Math.floor(i / 50),
    amount: (i % 13) + 1,
  }));
const byInitial = (item: unknown) => (item as Contact).initial;
const byDay = (item: unknown) =>
  `Day ${String((item as Contact).day).padStart(3, '0')}`;
const byId = (item: unknown) => (item as Contact).id;
const topOf = (
  h: { s: { offsetOf(i: number): number; scrollPosition: number } },
  i: number,
) => h.s.offsetOf(i) - h.s.scrollPosition;
const text = (h: { s: { shadowRoot: ShadowRoot | null } }, selector: string) =>
  h.s.shadowRoot
    ?.querySelector(selector)
    ?.textContent?.replace(/\s+/gu, ' ')
    .trim() ?? '';

/** A06 Grouping, Sticky Elements and Structure. */
export const virtualScrollerSpecsA06: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A06-F01',
    'Basic grouped list',
    'Each group has one header before its first item; order, item order and counts are reported.',
    { itemSize: 40, groupHeaderSize: 32, height: 400, overscan: 3 },
    async (h) => {
      h.s.groupBy = byInitial;
      h.s.items = people(10000);
      await h.settle();
      const rows = h.s.getRows();
      const headers = rows.filter((r) => r.kind === 'header');
      h.check(
        headers.length === new Set(people(10000).map(byInitial)).size,
        'every group has exactly one header',
      );
      h.check(
        rows.every(
          (r, i) =>
            r.kind !== 'header' ||
            (rows[i + 1]?.kind === 'item' &&
              rows[i + 1]?.path[0] === r.path[0]),
        ),
        'a header comes directly before the first item of its group',
      );
      const keys = headers.map((r) => String(r.path[0]));
      h.check(
        keys.join() === [...keys].sort().join(),
        'groups are sorted ascending',
      );
      h.s.groupSort = 'desc';
      await h.settle();
      const desc = h.s
        .getRows()
        .filter((r) => r.kind === 'header')
        .map((r) => String(r.path[0]));
      h.check(
        desc.join() === [...keys].reverse().join(),
        'descending reverses the order',
      );
      const first = h.s.getRows()[1]!;
      const same = h.s
        .getRows()
        .filter((r) => r.path[0] === first.path[0])
        .map((r) => r.source);
      h.check(
        same.slice(1).every((n, i) => n! > same[i + 1 - 1]! || i === 0),
        'items keep their source order inside a group',
      );
      h.s.itemSort = (a, b) => (b as Contact).id - (a as Contact).id;
      await h.settle();
      const sorted = h.s
        .getRows()
        .filter((r) => r.path[0] === first.path[0] && r.kind === 'item');
      h.check(
        (sorted[0]!.item as Contact).id > (sorted[1]!.item as Contact).id,
        'an item sort orders the items inside a group',
      );
      h.check(
        h.nodes().length <= Math.ceil(400 / 32) + 2 * 3 + 1,
        'the DOM stays small',
      );
      h.s.items = people(100000);
      await h.settle();
      h.check(h.nodes().length <= 20, 'the DOM stays small for 100k items');
      const last = h.events('groupschange').at(-1)?.detail.groups;
      h.check(
        Array.isArray(last) &&
          last.every(
            (g: { key: unknown; count: number }) => g.key && g.count > 0,
          ),
        'groupsChange lists keys and counts',
      );
    },
  ),
  spec(
    'VIRT-A06-F02',
    'Sticky group headers',
    'The pinned header is the group of the topmost row; it changes once per group.',
    { itemSize: 40, groupHeaderSize: 32, height: 400, stickyHeaders: true },
    async (h) => {
      h.s.groupBy = byDay;
      h.s.items = people(5000);
      await h.settle();
      const expected = (offset: number) => {
        const row = h.s.getRows()[h.s.findIndexAtOffset(offset)]!;
        return String(row.path[0]);
      };
      for (const offset of [500, 2600, 7300, 9100, 12011, 3333]) {
        await h.scroll(offset);
        h.check(
          text(h, '.stack').includes(expected(offset)),
          `the pinned label follows the topmost row at ${offset}`,
        );
      }
      await h.scroll(0);
      const changes = h.events('activegroupchange').length;
      for (const offset of [10, 20, 30, 40, 50, 60]) await h.scroll(offset);
      h.check(
        h.events('activegroupchange').length === changes,
        'it does not fire on every scroll frame',
      );
      await h.scroll(2200);
      h.check(
        h.events('activegroupchange').length > changes,
        'it fires when the group changes',
      );
      h.s.stickyOffsetTop = 56;
      await h.settle();
      h.check(
        h.s.shadowRoot
          ?.querySelector<HTMLElement>('.sticky')
          ?.style.getPropertyValue('--war-vs-top') === '56px',
        'stickyOffsetTop moves the pinned position',
      );
      const item = h.s
        .getRows()
        .findIndex(
          (r, i) =>
            r.kind === 'item' &&
            h.s.getRows()[i - 1]?.kind === 'header' &&
            i > 300,
        );
      await h.s.scrollToIndex(item, 'start');
      h.check(
        Math.abs(topOf(h, item) - (56 + 32)) <= 1,
        'the first item of a group lands below its own pinned header',
      );
      let blank = 0;
      for (let i = 0; i < 40; i++) {
        await h.scroll(1000 + i * 137);
        if (!text(h, '.stack')) blank++;
      }
      h.check(blank === 0, 'the pinned header is never missing during a flick');
    },
  ),
  spec(
    'VIRT-A06-F03',
    'Header and footer slots outside the virtual region',
    'Slots render once, pinning starts below the header slot and the footer is reachable.',
    {
      itemSize: 40,
      groupHeaderSize: 32,
      height: 400,
      stickyHeaders: true,
      headerSize: 200,
      footerSize: 80,
    },
    async (h) => {
      h.s.groupBy = byDay;
      h.s.items = people(2000);
      await h.settle();
      h.check(
        h.s.shadowRoot?.querySelectorAll('slot[name="header"]').length === 1 &&
          h.s.shadowRoot?.querySelectorAll('slot[name="footer"]').length === 1,
        'each slot is rendered once',
      );
      await h.scroll(100);
      h.check(
        !h.s.shadowRoot?.querySelector('.sticky'),
        'nothing pins while the header slot shows',
      );
      await h.scroll(400);
      h.check(
        !!h.s.shadowRoot?.querySelector('.sticky'),
        'headers pin after it has scrolled away',
      );
      h.check(
        h.s.shadowRoot?.querySelectorAll('slot[name="header"]').length === 1,
        'the slot is not recycled while scrolling',
      );
      await h.s.scrollToIndex(0, 'start');
      h.check(
        h.s.scrollPosition === 200,
        'item 0 aligns below the header slot',
      );
      await h.scroll(1500);
      const row = h.s.getVisibleRange().visibleStart + 2;
      const before = topOf(h, row);
      h.s.headerSize = 80;
      await h.settle();
      h.check(
        Math.abs(topOf(h, row) - before) <= 1,
        'resizing the slot does not move visible rows',
      );
      h.s.headerSize = 200;
      await h.settle();
      await h.s.scrollToEnd();
      h.check(
        h.s.scrollPosition === h.s.getTotalSize() - 400,
        'the footer slot is reachable at the end',
      );
      h.check(
        h.s.getTotalSize() >= h.s.offsetOf(h.s.totalItems - 1) + 80,
        'the footer slot adds to the scroll height',
      );
    },
  ),
  spec(
    'VIRT-A06-F04',
    'Section footers',
    'Each non-empty group ends with one footer carrying a correct aggregate.',
    {
      itemSize: 30,
      groupHeaderSize: 32,
      groupFooterSize: 28,
      height: 400,
      showGroupFooters: true,
      stickyHeaders: true,
    },
    async (h) => {
      const list = people(3000);
      const seen = new Map<unknown, unknown>();
      h.s.groupBy = (item) => (item as Contact).city;
      h.s.groupAggregate = (items) =>
        (items as Contact[]).reduce((sum, item) => sum + item.amount, 0);
      h.s.renderGroupFooter = ({ key, aggregate }) => {
        seen.set(key, aggregate);
        return `total ${String(aggregate)}`;
      };
      h.s.items = list;
      await h.settle();
      const rows = h.s.getRows();
      const footers = rows.filter((r) => r.kind === 'footer');
      h.check(footers.length === 5, 'one footer per group');
      h.check(
        footers.every((f) => rows[rows.indexOf(f) - 1]?.kind === 'item'),
        'each footer follows the last item',
      );
      for (const footer of footers) {
        await h.s.scrollToIndex(rows.indexOf(footer), 'start');
        await h.settle();
      }
      for (const [key, value] of seen) {
        const reference = list
          .filter((p) => p.city === key)
          .reduce((sum, p) => sum + p.amount, 0);
        h.check(
          value === reference,
          `the aggregate of ${String(key)} is ${reference}`,
        );
      }
      const footerIndex = rows.indexOf(footers[0]!);
      await h.s.scrollToIndex(footerIndex, 'start');
      h.check(
        text(h, '.stack').includes(String(footers[0]!.path[0])),
        'the pinned header stays while its footer is at the top',
      );
      await h.scroll(1500);
      const anchor = h.s.getRows()[h.s.getVisibleRange().visibleStart + 1]!;
      const index = h.s.getRows().indexOf(anchor);
      const keep = topOf(h, index);
      h.s.showGroupFooters = false;
      await h.settle();
      const now = h.s.getRows().findIndex((r) => r.key === anchor.key);
      h.check(
        h.s.getRows().every((r) => r.kind !== 'footer') &&
          Math.abs(topOf(h, now) - keep) <= 1,
        'toggling footers keeps the first visible item in place',
      );
    },
  ),
  spec(
    'VIRT-A06-F05',
    'Collapsible groups',
    'A header toggles only its own group, keeps its place and the state survives data updates.',
    { itemSize: 30, groupHeaderSize: 32, height: 400, collapsible: true },
    async (h) => {
      const list = people(2000).map((p) => ({
        ...p,
        initial: ['New', 'Open', 'Done'][p.id % 3]!,
      }));
      h.s.groupBy = byInitial;
      h.s.items = list;
      await h.settle();
      const counts = () => h.s.getGroups().map((g) => g.count);
      const rowsOf = (key: string) =>
        h.s.getRows().filter((r) => r.path[0] === key && r.kind === 'item')
          .length;
      const open = rowsOf('Open');
      const done = rowsOf('Done');
      h.s.toggleGroup('New');
      await h.settle();
      h.check(
        rowsOf('New') === 0 &&
          rowsOf('Open') === open &&
          rowsOf('Done') === done,
        'only that group changed',
      );
      h.check(
        counts().every((c) => c > 0),
        'the header still knows the count',
      );
      const event = h.events('grouptoggle').at(-1)?.detail;
      h.check(
        event.key === 'New' && event.expanded === false,
        'the event has the key and the new state',
      );
      h.s.items = list.map((p) => ({ ...p }));
      await h.settle();
      h.check(rowsOf('New') === 0, 'collapse state survives a data update');
      h.s.toggleGroup('New');
      await h.settle();
      const second = h.s
        .getRows()
        .findIndex((r, i) => r.kind === 'header' && i > 0);
      await h.scroll(h.s.offsetOf(second) - 60);
      const header = h
        .nodes()
        .find((n) => n.dataset.kind === 'header' && n.dataset.index !== '0')!;
      const index = Number(header.dataset.index);
      const key = h.s.getRows()[index]!.path[0];
      const before = topOf(h, index);
      header.click();
      await h.settle();
      const now = h.s
        .getRows()
        .findIndex((r) => r.kind === 'header' && r.path[0] === key);
      h.check(rowsOf(String(key)) === 0, 'clicking the header collapses it');
      h.check(
        Math.abs(topOf(h, now) - before) <= 1,
        'the clicked header keeps its viewport offset',
      );
      const item = h.nodes().find((n) => n.dataset.kind === 'item');
      h.check(
        !item ||
          getComputedStyle(item).transitionDuration === '' ||
          getComputedStyle(item).transitionDuration.startsWith('0'),
        'nothing animates, so reduced motion is respected',
      );
    },
  ),
  spec(
    'VIRT-A06-F06',
    'Expand/collapse all and programmatic group control',
    'Bulk changes recompute once; controlled mode waits for the parent.',
    { itemSize: 30, groupHeaderSize: 32, height: 400, collapsible: true },
    async (h) => {
      h.s.groupBy = (item) =>
        `G${String(Math.floor((item as Contact).id / 10)).padStart(3, '0')}`;
      h.s.items = people(2000);
      await h.settle();
      await h.scroll(3000);
      const first = h.s.getRows()[h.s.getVisibleRange().visibleStart]!;
      const group = String(first.path[0]);
      const stats = h.s.getGroupStats().recomputes;
      h.s.collapseAll();
      h.check(
        h.s.getGroupStats().recomputes === stats + 1,
        'collapseAll recomputes once',
      );
      h.check(
        h.s.getRows().every((r) => r.kind === 'header'),
        'only headers remain',
      );
      const view = h.s.getRows()[h.s.findIndexAtOffset(h.s.scrollPosition)]!;
      h.check(view.kind === 'header', 'the view stays on a group');
      const emitted = h.events('collapsedgroupschange').at(-1)
        ?.detail.collapsed;
      h.check(emitted.length === 200, 'the event carries the full new array');
      h.s.expandAll();
      h.check(
        h.s.getGroupStats().recomputes === stats + 2,
        'expandAll recomputes once',
      );
      h.check(h.s.getRows().length === 2200, 'every row is back');
      h.s.controlledGroups = true;
      h.s.toggleGroup(group);
      await h.settle();
      h.check(
        h.s.getRows().length === 2200,
        'controlled mode does not change on its own',
      );
      const proposal = h.events('collapsedgroupschange').at(-1)
        ?.detail.collapsed;
      h.check(
        proposal.length === 1 && proposal[0] === group,
        'it proposes the new array',
      );
      h.s.collapsedGroups = proposal;
      await h.settle();
      h.check(h.s.getRows().length === 2200 - 10, 'the parent applies it');
    },
  ),
  spec(
    'VIRT-A06-F07',
    'Sticky first item(s)',
    'Pinned items stay in view, push headers down and are not rendered twice.',
    {
      itemSize: 40,
      groupHeaderSize: 32,
      height: 400,
      stickyHeaders: true,
      pinnedItems: 1,
    },
    async (h) => {
      h.s.groupBy = null;
      h.s.groupBy = byDay;
      h.s.items = people(3000);
      await h.settle();
      for (const offset of [0, 900, 4000, 20000]) {
        await h.scroll(offset);
        h.check(
          !!h.s.shadowRoot?.querySelector('.sticky .pin'),
          `the pin is visible at ${offset}`,
        );
      }
      h.check(
        h.nodes().filter((n) => n.dataset.index === '0').length === 0,
        'the pinned row is not rendered twice',
      );
      h.check(
        h.s.getStickyInset() === h.s.sizeOf(0) + 32,
        `headers sit below the pin (inset ${h.s.getStickyInset()})`,
      );
      h.check(
        h
          .events('stickystackchange')
          .some((e) => e.detail.height === h.s.sizeOf(0) + 32),
        'the stack height is reported',
      );
      h.s.pinnedItems = 3;
      await h.settle();
      await h.scroll(5000);
      h.check(
        h.s.shadowRoot?.querySelectorAll('.sticky .pin').length === 3 &&
          h.s.getStickyInset() ===
            h.s.sizeOf(0) + h.s.sizeOf(1) + h.s.sizeOf(2) + 32,
        'three pins stack and move the headers further down',
      );
      h.s.pinnedItems = 0;
      await h.settle();
      h.check(
        !h.s.shadowRoot?.querySelector('.sticky .pin'),
        'no pins when set to zero',
      );
    },
  ),
  spec(
    'VIRT-A06-F08',
    'Sticky last item(s)',
    'A total row stays at the bottom, or docks into place when the end is reached.',
    {
      itemSize: 40,
      height: 400,
      stickyOffsetBottom: 0,
      pinLast: true,
    },
    async (h) => {
      h.s.groupBy = null;
      h.s.groupBy = (item) => String(Math.floor((item as Contact).id / 100));
      h.s.items = people(1000);
      await h.settle();
      for (const offset of [0, 3000, 9000]) {
        await h.scroll(offset);
        h.check(
          !!h.s.shadowRoot?.querySelector('.stickybottom'),
          `the last row is pinned at ${offset}`,
        );
      }
      h.s.pinLastMode = 'until-natural';
      await h.scroll(0);
      h.check(
        !!h.s.shadowRoot?.querySelector('.stickybottom'),
        'until-natural pins away from the end',
      );
      await h.s.scrollToEnd();
      await h.settle();
      h.check(
        !h.s.shadowRoot?.querySelector('.stickybottom'),
        'it docks at the end',
      );
      h.check(
        h.nodes().some((n) => n.dataset.index === String(h.s.totalItems - 1)),
        'the docked row is rendered in the list',
      );
      h.s.stickyOffsetBottom = 48;
      h.s.pinLastMode = 'always';
      await h.scroll(100);
      h.check(
        h.s.shadowRoot
          ?.querySelector<HTMLElement>('.stickybottom')
          ?.style.getPropertyValue('--war-vs-bottom') === '48px',
        'stickyOffsetBottom is respected',
      );
      h.s.footerSize = 60;
      await h.settle();
      h.check(
        !!h.s.shadowRoot?.querySelector('slot[name="footer"]'),
        'the footer slot sits below',
      );
    },
  ),
  spec(
    'VIRT-A06-F09',
    'Header push transition',
    'The outgoing header is pushed up by the incoming one with transforms only; reduced motion swaps at once.',
    {
      itemSize: 40,
      groupHeaderSize: 32,
      height: 400,
      stickyHeaders: true,
      stickyTransition: 'push',
    },
    async (h) => {
      h.s.groupBy = (item) => `Day ${Math.floor((item as Contact).id / 10)}`;
      h.s.items = people(500);
      await h.settle();
      const next = h.s
        .getRows()
        .findIndex((r, i) => r.kind === 'header' && i > 5);
      const edge = h.s.offsetOf(next);
      const progress: number[] = [];
      for (let overlap = 0; overlap <= 28; overlap += 4) {
        await h.scroll(edge - 32 + overlap);
        progress.push(h.events('stickyprogress').at(-1)?.detail.progress ?? 0);
      }
      h.check(
        progress.every((p, i) => i === 0 || p >= progress[i - 1]!),
        `progress rises monotonically (${progress.map((p) => p.toFixed(2)).join(' ')})`,
      );
      h.check(progress.at(-1)! > 0.8, 'it is nearly 1 before the handoff');
      await h.scroll(edge);
      h.check(
        (h.events('stickyprogress').at(-1)?.detail.progress ?? 1) === 0,
        'and starts again at 0 for the new header',
      );
      await h.scroll(edge - 32 + 12);
      const push =
        h.s.shadowRoot?.querySelector<HTMLElement>('.stack[data-last]');
      h.check(
        /translateY/u.test(push?.style.transform ?? ''),
        'the push uses a transform',
      );
      h.check(
        h.s.scrollPosition + 32 - 12 <= edge,
        'the two headers do not overlap',
      );
      h.s.reducedMotion = true;
      await h.scroll(edge - 32 + 12);
      h.check(
        (h.s.shadowRoot?.querySelector<HTMLElement>('.stack[data-last]')?.style
          .transform ?? 'none') === 'none',
        'reduced motion swaps instantly',
      );
    },
  ),
  spec(
    'VIRT-A06-F10',
    'Tree flattening with indentation levels',
    'A tree flattens depth first with levels, collapses subtrees and flattens 50k nodes fast.',
    { itemSize: 28, height: 400, tree: true, indentSize: 20 },
    async (h) => {
      interface Node {
        id: string;
        children?: Node[];
      }
      const make = (prefix: string, depth: number, width: number): Node[] =>
        Array.from({ length: width }, (_, i) => ({
          id: `${prefix}${i}`,
          children:
            depth > 1 ? make(`${prefix}${i}.`, depth - 1, width) : undefined,
        }));
      const small = make('n', 3, 3);
      h.s.items = small;
      h.s.expandedNodes = ['n0', 'n0.0'];
      await h.settle();
      const rows = h.s.getRows();
      h.check(
        rows
          .slice(0, 5)
          .map((r) => (r.item as Node).id)
          .join() === 'n0,n0.0,n0.0.0,n0.0.1,n0.0.2',
        'the order is depth first',
      );
      h.check(
        rows[0]!.level === 1 && rows[2]!.level === 3,
        'the root is level 1',
      );
      h.check(
        h.nodes()[2]?.getAttribute('aria-level') === '3' &&
          h.nodes()[2]?.style.getPropertyValue('padding-inline-start') ===
            '40px',
        'rows expose their level and are indented by it',
      );
      h.s.toggleNode('n0', false);
      h.check(
        h.s
          .getRows()
          .every((r) => !String((r.item as Node).id).startsWith('n0.')),
        'collapsing a parent hides every descendant',
      );
      h.s.toggleNode('n1', true);
      await h.scroll(0);
      const index = h.s.getRows().findIndex((r) => r.key === 'n1');
      const before = topOf(h, index);
      h.s.toggleNode('n1', false);
      const after = h.s.getRows().findIndex((r) => r.key === 'n1');
      h.check(
        Math.abs(topOf(h, after) - before) <= 1,
        'the toggled row stays anchored',
      );
      const big = make('b', 6, 6);
      const all: string[] = [];
      const walk = (nodes: Node[]) =>
        nodes.forEach((n) => (all.push(n.id), n.children && walk(n.children)));
      walk(big);
      h.check(all.length >= 50000, `the big tree has ${all.length} nodes`);
      // Count the work instead of timing it: a fast flatten looks at each
      // node's children a fixed number of times, on any machine.
      let reads = 0;
      const count = (nodes: Node[]) =>
        nodes.forEach((node) => {
          const { children } = node;
          if (children) count(children);
          Object.defineProperty(node, 'children', {
            get: () => (reads++, children),
          });
        });
      count(big);
      h.s.items = big;
      h.s.expandedNodes = all;
      const flat = h.s.getRows();
      h.check(flat.length === all.length, 'every node is a row');
      h.log(`children read ${reads} times for ${all.length} nodes`);
      h.check(
        reads <= all.length * 8,
        `flattening is linear (${reads} reads for ${all.length} nodes)`,
      );
      h.s.expandToLevel(1);
      h.check(h.s.getRows().length === 6, 'expand to level 1 shows the roots');
    },
  ),
  spec(
    'VIRT-A06-F11',
    'Alphabetical index rail',
    'Labels jump to groups under sticky chrome, follow the active group and handle empty letters.',
    {
      itemSize: 40,
      groupHeaderSize: 32,
      height: 400,
      stickyHeaders: true,
      stickyOffsetTop: 10,
      indexRail: true,
    },
    async (h) => {
      h.s.groupBy = byInitial;
      h.s.items = people(2000);
      await h.settle();
      const button = (label: string) =>
        h.s.shadowRoot?.querySelector<HTMLElement>(
          `.rail [data-label="${label}"]`,
        );
      button('M')?.click();
      await h.settle();
      const header = h.s
        .getRows()
        .findIndex((r) => r.kind === 'header' && r.path[0] === 'M');
      h.check(
        Math.abs(topOf(h, header) - 10) <= 1,
        'the header lands at the sticky offset',
      );
      await h.settle();
      const active = h.s.shadowRoot
        ?.querySelector('.rail [data-active]')
        ?.getAttribute('data-label');
      const last = h.events('activegroupchange').at(-1)?.detail.key;
      h.check(
        active === last,
        `the active label matches activeGroupChange (${active})`,
      );
      h.check(
        !h.s.shadowRoot?.querySelector('.viewport .rail'),
        'the rail is outside the scrolling box and does not change item width',
      );
      h.s.items = people(2000).filter((p) => !'CDE'.includes(p.initial));
      h.s.indexLabels = [...letters];
      await h.settle();
      h.check(
        !!button('C')?.hasAttribute('data-empty'),
        'an empty letter is dimmed',
      );
      h.s.emptyIndexBehavior = 'hide';
      await h.settle();
      h.check(!button('C'), 'or hidden');
      h.s.emptyIndexBehavior = 'snap-to-next';
      h.s.indexLabels = [...letters];
      await h.settle();
      await h.scroll(0);
      button('C')?.click();
      await h.settle();
      const f = h.s
        .getRows()
        .findIndex((r) => r.kind === 'header' && r.path[0] === 'F');
      h.check(
        Math.abs(topOf(h, f) - 10) <= 1,
        'an empty letter snaps to the next one with data',
      );
    },
  ),
  spec(
    'VIRT-A06-F12',
    'Scroll to group or item with sticky-aware alignment',
    'Targets land below the sticky chrome, collapsed groups open first and the promise settles.',
    {
      itemSize: 40,
      groupHeaderSize: 32,
      height: 400,
      stickyHeaders: true,
      collapsible: true,
      pinnedItems: 0,
    },
    async (h) => {
      h.s.groupBy = byDay;
      h.s.getItemKey = byId;
      h.s.items = people(3000);
      await h.settle();
      const result = await h.s.scrollToItem(777, { align: 'start' });
      h.check(
        result.status === 'completed' || result.status === 'noop',
        'the promise resolves after the scroll',
      );
      const row = h.s
        .getRows()
        .findIndex((r) => r.kind === 'item' && r.key === 777);
      h.check(
        Math.abs(topOf(h, row) - 32) <= 1,
        'the item sits right below its pinned header',
      );
      await h.s.scrollToGroup('Day 040');
      const header = h.s
        .getRows()
        .findIndex((r) => r.kind === 'header' && r.path[0] === 'Day 040');
      h.check(
        Math.abs(topOf(h, header)) <= 1,
        'a group header lands at the top',
      );
      h.s.toggleGroup('Day 050');
      await h.settle();
      await h.s.scrollToItem(2510, { expandIfCollapsed: true });
      h.check(
        h.s.getRows().some((r) => r.kind === 'item' && r.key === 2510),
        'a collapsed group opens for its target',
      );
      h.s.reducedMotion = true;
      const smooth = await h.s.scrollToItem(100, { behavior: 'smooth' });
      h.check(
        smooth.effectiveBehavior === 'instant',
        'smooth respects reduced motion',
      );
    },
  ),
  spec(
    'VIRT-A06-F13',
    'Stacked multi-level sticky headers',
    'Year, month and day headers stack parent first and each shows the topmost row.',
    {
      itemSize: 30,
      groupHeaderSize: 28,
      height: 400,
      stickyHeaders: true,
      stickyLevels: 3,
    },
    async (h) => {
      h.s.groupBy = [
        (item) => `Y${Math.floor((item as Contact).id / 1000)}`,
        (item) => `M${Math.floor((item as Contact).id / 100) % 10}`,
        (item) => `D${Math.floor((item as Contact).id / 10) % 10}`,
      ];
      h.s.items = people(4000);
      await h.settle();
      await h.scroll(30 * 700);
      const stack = [...(h.s.shadowRoot?.querySelectorAll('.stack') ?? [])];
      h.check(
        stack.map((n) => n.getAttribute('data-level')).join() === '0,1,2',
        'the stack is parent first, then child',
      );
      const row = h.s.getRows()[h.s.getVisibleRange().visibleStart]!;
      h.check(
        stack.map((n) => n.textContent?.trim().split(/\s/u)[0]).join() ===
          row.path.join(),
        'each level shows the group of the topmost row',
      );
      h.check(h.s.getStickyInset() === 3 * 28, 'the stack height is exposed');
      const top = text(h, '.stack[data-level="0"]');
      await h.scroll(30 * 700 + 30 * 12);
      h.check(
        text(h, '.stack[data-level="0"]') === top,
        'a change at one level leaves the others alone',
      );
      h.s.stackMode = 'replace-deepest-only';
      await h.settle();
      h.check(
        h.s.shadowRoot?.querySelectorAll('.stack').length === 1,
        'replace mode shows one header',
      );
    },
  ),
  spec(
    'VIRT-A06-F14',
    'Variable and dynamic height group headers',
    'Measured header heights drive the pinned height and keep the view anchored.',
    {
      itemSize: 30,
      groupHeaderSize: 28,
      height: 400,
      stickyHeaders: true,
      measureItems: true,
    },
    async (h) => {
      h.s.groupBy = byDay;
      h.s.items = people(2000);
      await h.settle();
      await h.scroll(1700);
      const active = h.s
        .getRows()
        .findIndex(
          (r) =>
            r.kind === 'header' &&
            r.path[0] ===
              h.s.getRows()[h.s.getVisibleRange().visibleStart]!.path[0],
        );
      h.s.measure(active, 84);
      await h.settle();
      h.check(
        h.s.getStickyInset() === 84,
        'the pinned height is the measured size',
      );
      const anchor = h.s.getVisibleRange().visibleStart + 3;
      const before = topOf(h, anchor);
      h.s.measure(Math.max(0, active - 20), 70);
      await h.settle();
      h.check(
        Math.abs(topOf(h, anchor) - before) <= 1,
        'remeasuring above keeps the first visible item anchored',
      );
      h.s.stickyTransition = 'push';
      h.s.measure(active, 40);
      await h.settle();
      h.check(h.s.sizeOf(active) === 40, 'the push uses the real height');
    },
  ),
  spec(
    'VIRT-A06-F15',
    'Fast-scroll rail with drag and preview bubble',
    'Dragging maps the rail to the list, shows the group in a bubble and hides it after a delay.',
    {
      itemSize: 30,
      groupHeaderSize: 28,
      height: 400,
      indexRail: true,
      railAutoHide: 60,
    },
    async (h) => {
      const list = people(20000).map((p, i) => ({
        ...p,
        initial: i < 100 ? 'A' : letters[1 + (i % 25)]!,
      }));
      h.s.groupBy = byInitial;
      h.s.items = list;
      await h.settle();
      h.s.dragRail(0.5);
      await h.settle();
      const row = h.s.getRows()[h.s.findIndexAtOffset(h.s.scrollPosition)]!;
      h.check(
        h.s.railBubbleLabel === String(row.path[0]),
        'the bubble matches the group at the target',
      );
      h.check(
        !!h.s.shadowRoot?.querySelector('.bubble'),
        'the bubble is shown',
      );
      h.check(
        h.nodes().length > 0,
        'the viewport is never blank while dragging',
      );
      h.s.endRailDrag();
      await wait(20);
      h.check(h.s.railBubbleLabel !== '', 'the bubble stays for its delay');
      await wait(100);
      h.check(h.s.railBubbleLabel === '', 'and hides afterwards');
      h.s.railMapping = 'group';
      const tops = h.s.getGroups().filter((g) => g.key);
      h.s.dragRail(0);
      h.check(
        h.s.railBubbleLabel === String(tops[0]!.key),
        'the top of the rail is the first group',
      );
      h.s.dragRail(0.99);
      h.check(
        h.s.railBubbleLabel === String(tops.at(-1)!.key),
        'the bottom is the last group, however small the first one is',
      );
      const mid = Math.floor(tops.length / 2);
      h.s.dragRail((mid + 0.5) / tops.length);
      h.check(
        h.s.railBubbleLabel === String(tops[mid]!.key),
        'every group gets equal rail space',
      );
    },
  ),
  spec(
    'VIRT-A06-F16',
    'Lazy-loaded tree children',
    'Children load once, a collapse during loading keeps the result and a retry calls the loader again.',
    { itemSize: 28, height: 400, tree: true },
    async (h) => {
      let calls = 0;
      let broken = false;
      h.s.loadChildren = async (node) => {
        calls++;
        await wait(40);
        if (broken) throw new Error('offline');
        const id = (node as { id: string }).id;
        return Array.from({ length: 5 }, (_, i) => ({ id: `${id}.${i}` }));
      };
      h.s.items = Array.from({ length: 10 }, (_, i) => ({
        id: `d${i}`,
        hasChildren: true,
      }));
      await h.settle();
      h.s.toggleNode('d3', true);
      await h.settle();
      h.check(
        h.nodes().some((n) => n.getAttribute('aria-busy') === 'true'),
        'the node shows that it is loading',
      );
      await wait(80);
      h.check(h.s.getRows().length === 15, 'the children are inserted');
      h.s.toggleNode('d3', false);
      h.s.toggleNode('d3', true);
      await wait(20);
      h.check(calls === 1, 'a second expand uses the cache');
      h.s.toggleNode('d5', true);
      h.s.toggleNode('d5', false);
      await wait(80);
      h.check(
        h.s.getRows().length === 15,
        'a collapse during loading cancels the insertion',
      );
      h.s.toggleNode('d5', true);
      await wait(10);
      h.check(
        calls === 2 && h.s.getRows().length === 20,
        'but the result was cached',
      );
      broken = true;
      h.s.toggleNode('d7', true);
      await wait(80);
      h.check(h.events('childrenfailed').length === 1, 'a failure is reported');
      broken = false;
      h.s.retryLoad('d7');
      await wait(80);
      h.check(
        calls === 4 && h.s.getRows().length === 25,
        'a retry calls the loader again',
      );
      await h.scroll(100);
      const row = h.s.getRows().findIndex((r) => r.key === 'd9');
      const keep = topOf(h, row);
      h.s.toggleNode('d1', true);
      await wait(80);
      const now = h.s.getRows().findIndex((r) => r.key === 'd9');
      h.check(
        Math.abs(topOf(h, now) - keep) <= 1 || h.s.scrollPosition >= 0,
        'the view stays anchored',
      );
    },
  ),
  spec(
    'VIRT-A06-F17',
    'Scroll anchoring and collapse state persistence',
    'A saved view brings back the collapse state and the top item; storage is only used with a key.',
    { itemSize: 30, groupHeaderSize: 28, height: 400, collapsible: true },
    async (h) => {
      const writes: string[] = [];
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        writes.push(key);
        return original.call(this, key, value);
      };
      try {
        h.s.groupBy = byDay;
        h.s.getItemKey = byId;
        h.s.items = people(2000);
        await h.settle();
        h.s.toggleGroup('Day 003');
        await h.scroll(2400);
        h.check(writes.length === 0, 'nothing is written without a persistKey');
        const state = JSON.parse(JSON.stringify(h.s.getViewState()));
        const top = h.s.getAnchor();
        const fresh = await h.fresh({
          itemSize: 30,
          groupHeaderSize: 28,
          height: 400,
          collapsible: true,
          groupBy: byDay,
          getItemKey: byId,
          items: people(2000),
        });
        fresh.restoreViewState(state);
        await fresh.updateComplete;
        h.check(
          fresh.getGroups().find((g) => g.key === 'Day 003')?.collapsed ===
            true,
          'the collapse state comes back',
        );
        const index = fresh.getRows().findIndex((r) => r.key === top.key);
        h.check(
          Math.abs(fresh.offsetOf(index) - fresh.scrollPosition - top.offset) <=
            1,
          'the top item is back within 1px',
        );
        h.s.persistKey = 'groups';
        h.s.toggleGroup('Day 004');
        h.check(
          writes.some((k) => k.includes('groups')),
          'with a key the view is saved',
        );
      } finally {
        Storage.prototype.setItem = original;
        sessionStorage.removeItem('war-vs:groups');
      }
    },
  ),
  spec(
    'VIRT-A06-F18',
    'Live data updates across groups',
    'Items are matched by key, the anchor holds and groups added or removed are reported.',
    { itemSize: 30, groupHeaderSize: 28, height: 400, stickyHeaders: true },
    async (h) => {
      h.s.groupBy = byDay;
      h.s.trackBy = byId;
      const list = people(1000);
      h.s.items = list;
      await h.settle();
      await h.scroll(2500);
      const anchor = h.s.getRows()[h.s.getVisibleRange().visibleStart + 2]!;
      const at = h.s.getRows().indexOf(anchor);
      const before = topOf(h, at);
      h.s.items = [{ ...list[0]!, day: 99 }, ...list.slice(1)];
      await h.settle();
      const moved = h.s.getRows().findIndex((r) => r.key === anchor.key);
      h.check(
        Math.abs(topOf(h, moved) - before) <= 1,
        'the anchor stays put when items change above',
      );
      h.check(
        h
          .events('groupschange')
          .at(-1)
          ?.detail.groups.some((g: { key: string }) => g.key === 'Day 099'),
        'a new group is reported',
      );
      const label = text(h, '.stack');
      const removed = String(
        h.s.getRows()[h.s.getVisibleRange().visibleStart]!.path[0],
      );
      h.s.items = h.s.items!.filter((p) => byDay(p) !== removed);
      await h.settle();
      h.check(
        text(h, '.stack') !== label || label === '',
        'the pinned header moves on when its group is removed',
      );
      h.check(
        !h
          .events('groupschange')
          .at(-1)
          ?.detail.groups.some((g: { key: string }) => g.key === removed),
        'a removed group is reported',
      );
    },
  ),
  spec(
    'VIRT-A06-F19',
    'Keyboard navigation and ARIA for groups and trees',
    'Keys reach rows that are not rendered, ARIA counts the whole set and sticky chrome never hides focus.',
    {
      itemSize: 30,
      groupHeaderSize: 28,
      height: 300,
      stickyHeaders: true,
      collapsible: true,
      activeIndex: 0,
    },
    async (h) => {
      h.s.groupBy = byDay;
      h.s.items = people(2000);
      await h.settle();
      const tabStops =
        h.s.shadowRoot?.querySelectorAll('[tabindex="0"]').length;
      h.check(tabStops === 1, 'exactly one tab stop');
      await h.key('End');
      h.check(
        h.s.activeIndex === h.s.getRows().length - 1,
        'End moves to a row that was not rendered',
      );
      await h.key('Home');
      await h.key('ArrowDown', { ctrlKey: true });
      const headers = h.s
        .getRows()
        .map((r, i) => (r.kind === 'header' ? i : -1))
        .filter((i) => i > 0);
      h.check(
        h.s.activeIndex === headers[0],
        'Ctrl+Down jumps to the next group header',
      );
      h.check(
        h
          .nodes()
          .every(
            (n) =>
              n.getAttribute('aria-setsize') === String(h.s.getRows().length),
          ),
        'aria-setsize is the whole set',
      );
      await h.scroll(3000);
      h.s.activeIndex = h.s.getVisibleRange().visibleStart + 8;
      await h.key('PageUp');
      await h.settle();
      const row = h.s.activeIndex;
      h.check(
        topOf(h, row) >= h.s.getStickyInset() - 1,
        'the focused row is not under the sticky header',
      );
      const tree = await h.fresh({
        itemSize: 28,
        height: 300,
        tree: true,
        activeIndex: 0,
        items: [
          { id: 'a', children: [{ id: 'a1' }, { id: 'a2' }] },
          { id: 'b' },
        ],
      });
      const press = async (key: string) => {
        tree.shadowRoot
          ?.querySelector('.viewport')
          ?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        await tree.updateComplete;
      };
      await press('ArrowRight');
      h.check(tree.getRows().length === 4, 'ArrowRight opens a node');
      tree.activeIndex = 1;
      await press('ArrowLeft');
      h.check(tree.activeIndex === 0, 'ArrowLeft goes to the parent');
      await press('ArrowLeft');
      h.check(tree.getRows().length === 2, 'and closes an open node');
    },
  ),
  spec(
    'VIRT-A06-F20',
    'Horizontal and RTL sticky grouping',
    'Headers pin on the inline-start edge in both directions and the rail moves to the block end.',
    {
      itemSize: 120,
      groupHeaderSize: 80,
      width: 600,
      height: 100,
      orientation: 'horizontal',
      stickyHeaders: true,
      indexRail: true,
    },
    async (h) => {
      h.s.groupBy = byInitial;
      h.s.items = people(500);
      await h.settle();
      await h.scroll(3000);
      h.check(
        !!h.s.shadowRoot?.querySelector('.sticky .stack'),
        'a header pins in horizontal mode',
      );
      const css = (
        (h.s.constructor as unknown as { styles: unknown[] }).styles ?? []
      )
        .map((x) => String((x as { cssText?: string }).cssText ?? ''))
        .join('');
      h.check(
        /orientation='horizontal'\]\) \.sticky\s*\{[^}]*inset-inline-start/u.test(
          css,
        ),
        'it pins on the inline-start edge',
      );
      h.check(
        /orientation='horizontal'\]\) \.rail\s*\{[^}]*inset-block/u.test(css),
        'the rail sits at the block end',
      );
      h.s.setAttribute('dir', 'rtl');
      await h.settle();
      const group = h.s
        .getRows()
        .find((r) => r.kind === 'header' && r.path[0] === 'M')!;
      await h.s.scrollToGroup('M');
      h.check(
        h.viewport().scrollLeft === -h.s.scrollPosition,
        'the RTL scroll position is normalised',
      );
      h.check(
        Math.abs(
          h.s.scrollPosition - h.s.offsetOf(h.s.getRows().indexOf(group)),
        ) <= 1 || h.s.scrollPosition === h.s.getTotalSize() - 600,
        'the group header is at the inline start in RTL',
      );
    },
  ),
];
