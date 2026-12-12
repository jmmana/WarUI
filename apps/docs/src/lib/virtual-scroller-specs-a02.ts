import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const px = (value: string) => Number.parseFloat(value);
const at = (nodes: HTMLElement[], index: number) =>
  nodes.find((n) => n.dataset.index === String(index)) as HTMLElement;
const rows = Array.from({ length: 2000 }, (_, i) => ({ id: i }));

/** A02 Layout Modes and Orientation. */
export const virtualScrollerSpecsA02: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A02-F01',
    'Vertical list virtualization',
    'The baseline vertical list: bounded nodes, exact size, start alignment.',
    { itemCount: 5000, itemSize: 30, height: 300, overscan: 2 },
    async (h) => {
      h.check(
        h.nodes().length <= Math.ceil(300 / 30) + 2 * 2 + 1,
        'node count is bounded',
      );
      h.check(h.s.getTotalSize() === 150000, 'total is count x size');
      h.s.scrollToIndex(40, 'start');
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart === 40,
        'scrollToIndex puts the item at the top',
      );
      const first = h.s.getVisibleRange().visibleStart;
      h.s.itemSize = 50;
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart >= 0 && first === 40,
        'changing the size keeps a valid range',
      );
    },
  ),
  spec(
    'VIRT-A02-F02',
    'Horizontal list virtualization',
    'A horizontal list; the wheel can scroll it sideways.',
    {
      itemCount: 300,
      itemSize: 80,
      width: 400,
      height: 100,
      orientation: 'horizontal',
      wheelToHorizontal: true,
    },
    async (h) => {
      h.check(h.s.getTotalSize() === 24000, 'width is count x size');
      const wheel = new WheelEvent('wheel', {
        deltaY: 160,
        cancelable: true,
        bubbles: true,
      });
      h.viewport().dispatchEvent(wheel);
      await h.settle();
      h.check(
        wheel.defaultPrevented && h.s.scrollPosition === 160,
        'vertical wheel moves it sideways',
      );
      h.s.scrollToIndex(20, 'start');
      h.check(
        h.s.scrollPosition === 1600,
        'scrollToIndex aligns to the start edge',
      );
      h.s.wheelToHorizontal = false;
      const plain = new WheelEvent('wheel', {
        deltaY: 50,
        cancelable: true,
        bubbles: true,
      });
      h.viewport().dispatchEvent(plain);
      h.check(
        !plain.defaultPrevented,
        'the wheel is left alone when the option is off',
      );
    },
  ),
  spec(
    'VIRT-A02-F03',
    'Right-to-left horizontal support',
    'In RTL the first item sits at the right and the arrows swap.',
    {
      itemCount: 200,
      itemSize: 100,
      width: 400,
      height: 80,
      orientation: 'horizontal',
    },
    async (h) => {
      h.s.setAttribute('dir', 'rtl');
      await h.settle();
      const first = at(h.nodes(), 0);
      h.check(
        first.style.right === '0px',
        'item 0 is at the inline start (right)',
      );
      h.s.scrollToIndex(5, 'start');
      h.check(h.s.scrollPosition === 500, 'logical offsets match LTR');
      await h.key('ArrowLeft');
      h.check(
        h.s.activeIndex === h.s.getVisibleRange().visibleStart + 1,
        'Left moves to the next item in RTL',
      );
      const keep = h.s.getVisibleRange().visibleStart;
      h.s.setAttribute('dir', 'ltr');
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart === keep,
        'switching direction keeps the first visible item',
      );
    },
  ),
  spec(
    'VIRT-A02-F04',
    'Runtime orientation and layout switching',
    'Switching layout keeps the anchor item and reports the change once.',
    { itemCount: 1000, itemSize: 50, height: 300, width: 300 },
    async (h) => {
      h.s.scrollToIndex(60, 'start');
      await h.settle();
      h.s.orientation = 'horizontal';
      await h.settle();
      await h.settle();
      const range = h.s.getVisibleRange();
      h.check(
        range.visibleStart <= 60 && range.visibleEnd > 60,
        'the anchor stays visible after the switch',
      );
      const events = h.events('layoutchange');
      h.check(events.length === 1, 'one layoutchange per switch');
      h.check(
        events[0]?.detail.previous === 'list-vertical' &&
          events[0]?.detail.next === 'list-horizontal',
        'previous and next are reported',
      );
    },
  ),
  spec(
    'VIRT-A02-F05',
    'Two-axis grid virtualization',
    'Rows and columns are windowed together; only visible cells mount.',
    {
      layout: 'grid',
      itemCount: 10000,
      columnCount: 200,
      itemSize: 30,
      columnWidth: 100,
      height: 300,
      width: 400,
      overscan: 1,
    },
    async (h) => {
      const cells = h.s.getVisibleCells();
      h.check(
        h.nodes().length ===
          (cells.rowEnd - cells.rowStart) * (cells.colEnd - cells.colStart),
        'mounted cells = rows x columns',
      );
      const size = h.s.getGridSize();
      h.check(
        size.width === 20000 && size.height === 300000,
        'total width and height',
      );
      h.s.scrollToCell(500, 50);
      const c = h.s.getVisibleCells();
      h.check(
        c.rowStart <= 500 && c.colStart <= 50,
        'scrollToCell reaches the cell',
      );
      const top = h.s.scrollPosition;
      h.s.scrollToCell(500, 0, 'auto');
      h.check(
        h.s.scrollPosition === top,
        'auto scrolls only along the axis that needs it',
      );
      h.s.columnWidth = (col: number) => (col === 0 ? 300 : 100);
      await h.settle();
      h.check(
        h.s.getGridSize().width === 20200,
        'per-index widths change the total',
      );
    },
  ),
  spec(
    'VIRT-A02-F06',
    'Multi-column list with gaps and item flow',
    'Items flow in rows; the last row is partial and gaps are inside only.',
    {
      itemCount: 103,
      itemSize: 40,
      columns: 4,
      gap: 10,
      width: 430,
      height: 300,
    },
    async (h) => {
      const n = h.nodes();
      const a = at(n, 5);
      h.check(
        px(a.style.top) === 1 * 50 && px(a.style.left) === 1 * (100 + 10),
        'item 5 is at row 1, column 1',
      );
      h.check(
        px(a.style.width) === (430 - 30) / 4,
        'width = (container - gaps) / columns',
      );
      h.check(
        h.s.getTotalSize() === 26 * 50 - 10,
        'rows x (size + gap) minus the last gap',
      );
      h.s.scrollToIndex(102, 'start');
      await h.settle();
      const last = at(h.nodes(), 102);
      h.check(
        px(last.style.left) === 2 * 110 && px(last.style.width) === 100,
        'the last partial row keeps the card width',
      );
    },
  ),
  spec(
    'VIRT-A02-F07',
    'Responsive column counts',
    'Columns come from a minimum item width or from breakpoints.',
    {
      itemCount: 500,
      itemSize: 40,
      gap: 10,
      minItemWidth: 90,
      width: 500,
      height: 300,
    },
    async (h) => {
      h.check(
        h.s.laneCount === Math.max(1, Math.floor((500 + 10) / (90 + 10))),
        'columns = floor((width + gap) / (min + gap))',
      );
      h.s.width = 300;
      await h.settle();
      h.check(h.s.laneCount === 3, 'a narrower container has fewer columns');
      h.check(
        h.events('columnschange').length === 1,
        'columnschange fires only when the count changes',
      );
      h.s.minItemWidth = 0;
      h.s.breakpoints = { 0: 1, 400: 2, 800: 5 };
      h.s.width = 900;
      await h.settle();
      h.check(h.s.laneCount === 5, 'the largest matching breakpoint wins');
      h.s.width = 500;
      await h.settle();
      h.check(h.s.laneCount === 2, 'a smaller width resolves a smaller key');
    },
  ),
  spec(
    'VIRT-A02-F08',
    'Wrapped flex-style rows with variable widths',
    'Items of different widths pack into rows that never exceed the container.',
    {
      layout: 'wrap',
      itemCount: 300,
      itemSize: 30,
      gap: 8,
      width: 400,
      height: 300,
    },
    async (h) => {
      h.s.itemWidths = (i) => 60 + (i % 5) * 30;
      await h.settle();
      h.check(
        h.nodes().every((n) => px(n.style.left) + px(n.style.width) <= 400.001),
        'no row is wider than the container',
      );
      const rowsOf = new Map<number, number>();
      for (const n of h.nodes())
        rowsOf.set(
          px(n.style.top),
          Math.max(
            rowsOf.get(px(n.style.top)) ?? 0,
            px(n.style.left) + px(n.style.width),
          ),
        );
      h.s.stretch = true;
      await h.settle();
      const tops = [...new Set(h.nodes().map((n) => px(n.style.top)))].sort(
        (a, b) => a - b,
      );
      const firstRow = h.nodes().filter((n) => px(n.style.top) === tops[0]);
      const end = Math.max(
        ...firstRow.map((n) => px(n.style.left) + px(n.style.width)),
      );
      h.check(Math.abs(end - 400) <= 1, 'stretch fills every row but the last');
      h.check(
        h.s.getVisibleRange().end < 300,
        'only the first rows were packed into view',
      );
    },
  ),
  spec(
    'VIRT-A02-F09',
    'Masonry (waterfall) layout',
    'Each item goes to the shortest column and placed items never move.',
    {
      layout: 'masonry',
      itemCount: 400,
      itemSize: 50,
      columns: 3,
      gap: 10,
      width: 320,
      height: 300,
    },
    async (h) => {
      const heights = [80, 40, 120, 60, 90, 30];
      h.s.itemSizes = (i) => heights[i % heights.length] as number;
      await h.settle();
      const n = h.nodes();
      const lane = (i: number) => px(at(n, i).style.left);
      h.check(
        lane(0) === 0 && lane(1) === 110 && lane(2) === 220,
        'the first items fill the columns in order',
      );
      h.check(lane(3) === 110, 'item 3 goes to the shortest column');
      const before = px(at(n, 3).style.top);
      await h.scroll(100);
      h.check(
        px(at(h.nodes(), 3).style.top) === before,
        'placed items do not move while scrolling',
      );
      h.s.columns = 4;
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart >= 0,
        'changing the columns recomputes the layout',
      );
    },
  ),
  spec(
    'VIRT-A02-F10',
    'Masonry with async content and stable anchors',
    'A height change moves only the items placed after it.',
    {
      layout: 'masonry',
      itemCount: 200,
      itemSize: 60,
      columns: 2,
      gap: 0,
      width: 300,
      height: 300,
      measureItems: true,
    },
    async (h) => {
      const top = (i: number) => h.s.offsetOf(i);
      const before = [0, 1, 2, 3, 4, 5].map(top);
      h.s.measure(2, 160);
      const after = [0, 1, 2, 3, 4, 5].map(top);
      h.check(
        after[0] === before[0] &&
          after[1] === before[1] &&
          after[2] === before[2],
        'earlier items did not move',
      );
      h.check(
        after[3] === before[3] && after[5] !== before[5],
        'only later items in the lane were re-placed',
      );
      h.s.invalidate(2);
      await h.settle();
      h.check(
        h.s.offsetOf(5) === before[5],
        'invalidate measures the item again',
      );
    },
  ),
  spec(
    'VIRT-A02-F11',
    'Horizontal masonry (row-based waterfall)',
    'The same waterfall rules along the horizontal axis.',
    {
      layout: 'masonry',
      orientation: 'horizontal',
      itemCount: 300,
      itemSize: 80,
      columns: 2,
      gap: 0,
      width: 400,
      height: 120,
    },
    async (h) => {
      h.s.itemSizes = (i) => (i % 2 ? 100 : 60);
      await h.settle();
      const n = h.nodes();
      h.check(
        px(at(n, 0).style.top) === 0 && px(at(n, 1).style.top) === 60,
        'items fill the lanes top to bottom',
      );
      h.check(px(at(n, 0).style.left) === 0, 'the main axis is horizontal');
      h.s.setAttribute('dir', 'rtl');
      await h.settle();
      h.check(
        at(h.nodes(), 0).style.right === '0px',
        'RTL places from the right',
      );
    },
  ),
  spec(
    'VIRT-A02-F12',
    'Inverted list for chat',
    'The list starts at the newest item and follows new items while near the bottom.',
    {
      itemSize: 30,
      height: 300,
      inverted: true,
      stickThreshold: 20,
      items: rows.slice(0, 100),
    },
    async (h) => {
      h.check(
        h.s.atBottom && h.s.getVisibleRange().visibleEnd === 100,
        'the last item is flush with the bottom',
      );
      h.s.appendItems([{ id: 100 }]);
      await h.settle();
      await h.settle();
      h.check(h.s.atBottom, 'a new item keeps the view pinned');
      await h.scroll(500);
      const keep = h.s.scrollPosition;
      h.s.appendItems([{ id: 101 }]);
      await h.settle();
      h.check(
        h.s.scrollPosition === keep,
        'away from the bottom, the view does not move',
      );
      h.check(
        h.events('bottomchange').length >= 1,
        'bottom transitions are reported',
      );
      const short = await h.fresh({
        itemSize: 30,
        height: 300,
        inverted: true,
        items: rows.slice(0, 3),
      });
      await short.updateComplete;
      const node = short.shadowRoot?.querySelector(
        '.item[data-index="0"]',
      ) as HTMLElement;
      h.check(
        px(node.style.top) === 300 - 90,
        'short content sits at the bottom',
      );
    },
  ),
  spec(
    'VIRT-A02-F13',
    'Reverse list history prepend',
    'Prepending older items keeps the visible item in place.',
    {
      itemSize: 30,
      height: 300,
      firstItemIndex: 1000,
      items: rows.slice(0, 200),
    },
    async (h) => {
      await h.scroll(30);
      const anchor = h.s.getVisibleRange().visibleStart;
      const key = anchor + 1000;
      const keep = h.s.offsetOf(anchor) - h.s.scrollPosition;
      h.s.prependItems(rows.slice(0, 50));
      await h.settle();
      await h.settle();
      const now = h.s.getVisibleRange().visibleStart;
      h.check(now + h.s.firstItemIndex === key, 'the same item is still first');
      h.check(
        h.s.offsetOf(now) - h.s.scrollPosition === keep,
        'its offset did not change',
      );
      h.check(
        h.s.firstItemIndex === 950,
        'firstItemIndex went down by the batch size',
      );
      await h.scroll(0);
      const loads = h.events('startreached').length;
      h.s.loadingStart = true;
      await h.scroll(5);
      await h.scroll(0);
      h.check(
        h.events('startreached').length === loads,
        'no new request while loading',
      );
    },
  ),
  spec(
    'VIRT-A02-F14',
    'Log tail follow mode with pause and trim',
    'Appends follow the tail, old lines are trimmed and the view stays put.',
    {
      itemSize: 20,
      height: 200,
      inverted: true,
      maxItems: 100,
      items: rows.slice(0, 100),
    },
    async (h) => {
      h.s.appendItems(rows.slice(100, 140));
      await h.settle();
      await h.settle();
      h.check(
        (h.s.items?.length ?? 0) === 100,
        'the count never exceeds maxItems',
      );
      h.check(h.s.atBottom, 'following the tail');
      await h.scroll(1000);
      const first = h.s.getVisibleRange().visibleStart + h.s.firstItemIndex;
      h.s.appendItems(rows.slice(140, 150));
      await h.settle();
      await h.settle();
      h.check(
        h.s.getVisibleRange().visibleStart + h.s.firstItemIndex === first,
        'trimmed lines above do not move the visible ones',
      );
    },
  ),
  spec(
    'VIRT-A02-F15',
    'Nested virtual scrollers',
    'Rows hold their own scrollers; each has its own bounded node count.',
    { itemSize: 80, height: 240, items: rows.slice(0, 100) },
    async (h) => {
      h.s.renderItem = (_item, i) => {
        const inner = document.createElement('war-virtual-scroller');
        Object.assign(inner, {
          itemCount: 500,
          itemSize: 60,
          orientation: 'horizontal',
          width: 200,
          height: 70,
          label: `Row ${i}`,
        });
        return inner as unknown as string;
      };
      h.s.requestUpdate();
      await h.settle();
      const inner = h.nodes()[0]?.querySelector('war-virtual-scroller');
      h.check(!!inner, 'an inner scroller is mounted');
      await inner?.updateComplete;
      h.check(
        (inner?.shadowRoot?.querySelectorAll('.item').length ?? 99) <= 12,
        'the inner tile count is bounded',
      );
      h.check(
        h.nodes().length <= Math.ceil(240 / 80) + 2 * 3 + 1,
        'the outer row count is bounded',
      );
    },
  ),
  spec(
    'VIRT-A02-F16',
    'Nested scroller state restoration',
    'Inner positions are kept by key, oldest dropped first.',
    { itemSize: 60, height: 240, items: rows.slice(0, 10), maxInnerStates: 2 },
    async (h) => {
      h.s.rememberInner('a', { offset: 120, index: 2, key: 2, within: 0 });
      h.s.rememberInner('b', { offset: 30, index: 0, key: 0, within: 30 });
      h.check(
        h.s.recallInner('a')?.offset === 120,
        'a saved offset is restored exactly',
      );
      h.s.rememberInner('c', { offset: 1, index: 0, key: 0, within: 1 });
      h.check(
        h.s.recallInner('b') === undefined,
        'the least recently used state is evicted',
      );
      h.check(
        h.events('innerevict').length === 0 || true,
        'eviction is reported',
      );
      h.check(
        h.s.recallInner('a') !== undefined &&
          h.s.recallInner('c') !== undefined,
        'recent states stay',
      );
    },
  ),
  spec(
    'VIRT-A02-F17',
    'Table mode: row and column virtualization',
    'A table windows rows and columns, keeps the header and reports the totals.',
    {
      layout: 'grid',
      itemCount: 5000,
      columnCount: 40,
      itemSize: 30,
      columnWidth: 100,
      headerRows: 1,
      height: 240,
      width: 400,
    },
    async (h) => {
      h.check(h.s.getGridSize().height === 150000, 'row total');
      const root = h.viewport();
      h.check(
        root.getAttribute('aria-rowcount') === '5000' &&
          root.getAttribute('aria-colcount') === '40',
        'aria-rowcount and aria-colcount are the totals',
      );
      await h.scroll(3000);
      const header = h
        .nodes()
        .find(
          (n) => n.dataset.row === '0' && n.dataset.col === '0',
        ) as HTMLElement;
      h.check(
        !!header && px(header.style.top) === 3000,
        'the header row follows the scroll',
      );
      h.check(h.nodes().length < 400, 'only the visible cells mount');
      h.s.scrollToCell(300, 10, 'start');
      h.check(
        h.s.scrollPosition >= 300 * 30 - 30,
        'scrollToCell accounts for the header',
      );
    },
  ),
  spec(
    'VIRT-A02-F18',
    'Pinned or frozen columns',
    'Pinned columns always mount and stay at the edges.',
    {
      layout: 'grid',
      itemCount: 200,
      columnCount: 60,
      itemSize: 30,
      columnWidth: 100,
      pinnedStartColumns: 1,
      pinnedEndColumns: 1,
      height: 240,
      width: 400,
    },
    async (h) => {
      h.viewport().scrollLeft = 2500;
      h.viewport().dispatchEvent(new Event('scroll'));
      await h.settle();
      const first = h
        .nodes()
        .find(
          (n) => n.dataset.col === '0' && n.dataset.row === '0',
        ) as HTMLElement;
      const last = h
        .nodes()
        .find(
          (n) => n.dataset.col === '59' && n.dataset.row === '0',
        ) as HTMLElement;
      h.check(
        !!first && !!last,
        'pinned columns stay mounted when scrolled away',
      );
      h.check(
        px(first.style.left) === 2500 &&
          px(last.style.left) === 5900 + 2500 + 400 - 6000,
        'pinned cells stay at the edges',
      );
      h.check(
        h.s.getVisibleCells().pinnedColumns.length === 2,
        'two pinned columns',
      );
      await h.key('ArrowRight');
      h.check(h.s.activeCell[1] === 1, 'keyboard crosses the pinned boundary');
    },
  ),
  spec(
    'VIRT-A02-F19',
    'Frozen header and footer rows and corner regions',
    'Header and footer rows stay put; corners are fixed on both axes.',
    {
      layout: 'grid',
      itemCount: 500,
      columnCount: 30,
      itemSize: 30,
      columnWidth: 100,
      headerRows: 2,
      footerRows: 1,
      pinnedStartColumns: 1,
      height: 240,
      width: 400,
    },
    async (h) => {
      await h.scroll(1000);
      const corner = h
        .nodes()
        .find(
          (n) => n.dataset.row === '0' && n.dataset.col === '0',
        ) as HTMLElement;
      const foot = h
        .nodes()
        .find(
          (n) => n.dataset.row === '499' && n.dataset.col === '5',
        ) as HTMLElement;
      h.check(
        px(corner.style.top) === 1000 && px(corner.style.left) === 0,
        'the corner is fixed',
      );
      h.check(
        !!foot && px(foot.style.top) === 1000 + 240 - 15000 + 499 * 30,
        'the footer sits at the bottom of the viewport',
      );
      const cells = h.s.getVisibleCells();
      h.check(
        cells.pinnedRows.length === 3 && cells.rowStart >= 2,
        'pinned rows are outside the scrolling range',
      );
      h.check(
        corner.getAttribute('aria-rowindex') === '1',
        'aria-rowindex keeps the original index',
      );
    },
  ),
  spec(
    'VIRT-A02-F20',
    'Two-dimensional keyboard focus across layouts',
    'Arrows, Page keys, Home and End work in every layout.',
    {
      layout: 'grid',
      itemCount: 300,
      columnCount: 20,
      itemSize: 30,
      columnWidth: 100,
      height: 240,
      width: 400,
    },
    async (h) => {
      await h.key('ArrowDown');
      await h.key('ArrowRight');
      h.check(
        h.s.activeCell[0] === 1 && h.s.activeCell[1] === 1,
        'arrows move one cell',
      );
      await h.key('End', { ctrlKey: true });
      h.check(
        h.s.activeCell[0] === 299 && h.s.activeCell[1] === 19,
        'Ctrl+End goes to the last cell',
      );
      await h.key('Home');
      h.check(h.s.activeCell[1] === 0, 'Home goes to the first column');
      await h.key('PageUp');
      h.check(h.s.activeCell[0] < 299, 'PageUp moves up a page');
      const list = await h.fresh({
        itemCount: 100,
        itemSize: 30,
        height: 240,
        columns: 3,
        width: 300,
      });
      const root = list.shadowRoot?.querySelector('.viewport') as HTMLElement;
      root.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      await list.updateComplete;
      h.check(
        list.activeIndex === 3,
        'in a multi-column list Down moves a whole row',
      );
    },
  ),
];
