import {
  canvas,
  cards,
  check,
  choice,
  position,
  report,
  rows,
  scroll,
  watch,
} from './scroll-area-example.js';

export const f01 = scroll({
  id: 'SCRO-A01-F01',
  title: 'Vertical scroll region',
  expected:
    'A bar appears only when the rows are taller than the box; wheel or touch scrolls them.',
  controls: [
    choice('height', 'Height', '240', ['120', '240', '400']),
    choice('count', 'Rows', '40', ['3', '40']),
  ],
  from: (v) => ({ height: Number(v.height) }),
  setup(c) {
    c.element.innerHTML = rows(Number(c.values.count));
    watch(c, 'State', position);
  },
});

export const f02 = scroll({
  id: 'SCRO-A01-F02',
  title: 'Horizontal scroll region',
  expected:
    'Only the horizontal bar shows; shift+wheel or swipe moves the row.',
  props: { orientation: 'horizontal', height: undefined, width: 360 },
  content: cards(20),
  setup: (c) => void watch(c, 'State', position),
});

export const f03 = scroll({
  id: 'SCRO-A01-F03',
  title: 'Both-axis scrolling',
  expected: 'Both bars and a corner square appear; each thumb pans one axis.',
  controls: [
    choice('orientation', 'Orientation', 'both', ['both', 'vertical']),
  ],
  from: (v) => ({ orientation: v.orientation, height: 260 }),
  content: canvas(),
  setup(c) {
    c.button('scrollTo 200, 200', () =>
      c.element.scrollTo({ top: 200, left: 200 }),
    );
    watch(c, 'State', position);
  },
});

export const f04 = scroll({
  id: 'SCRO-A01-F04',
  title: 'Auto overflow detection',
  expected:
    'Adding or removing rows flips hasOverflow and fires war-overflow-change.',
  content: rows(2),
  setup(c) {
    report(c, 'war-overflow-change');
    const update = watch(
      c,
      'hasOverflow',
      () => `hasOverflow = ${c.element.hasOverflow}`,
    );
    c.button('Add 10 rows', () => {
      c.element.insertAdjacentHTML('beforeend', rows(10));
      setTimeout(update, 50);
    });
    c.button('Keep 2 rows', () => {
      c.element.innerHTML = rows(2);
      setTimeout(update, 50);
    });
  },
});

export const f05 = scroll({
  id: 'SCRO-A01-F05',
  title: 'Forced overflow modes',
  expected:
    'scroll keeps the bar even without overflow; hidden removes scrolling.',
  controls: [
    choice('overflowY', 'overflow-y', 'scroll', ['auto', 'scroll', 'hidden']),
    choice('count', 'Rows', '3', ['3', '30']),
  ],
  from: (v) => ({ overflowY: v.overflowY, variant: 'classic' }),
  setup(c) {
    c.element.innerHTML = rows(Number(c.values.count));
  },
});

export const f06 = scroll({
  id: 'SCRO-A01-F06',
  title: 'Stable scrollbar gutter',
  expected:
    'With stable or both, the text width does not change when overflow appears.',
  controls: [choice('gutter', 'Gutter', 'stable', ['auto', 'stable', 'both'])],
  from: (v) => ({ gutter: v.gutter }),
  content: rows(3),
  setup(c) {
    const update = watch(
      c,
      'Width',
      () => `content width ${c.element.getMetrics().clientWidth}px`,
    );
    c.button('Toggle overflow', () => {
      c.element.innerHTML = rows(c.element.children.length > 5 ? 3 : 30);
      setTimeout(update, 50);
    });
  },
});

export const f07 = scroll({
  id: 'SCRO-A01-F07',
  title: 'Content sizing and measurement',
  expected: 'getMetrics() follows the content; war-metrics-change fires.',
  content: rows(10),
  setup(c) {
    watch(c, 'Metrics', () => JSON.stringify(c.element.getMetrics()));
    c.button('Add rows', () =>
      c.element.insertAdjacentHTML('beforeend', rows(5)),
    );
  },
});

export const f08 = scroll({
  id: 'SCRO-A01-F08',
  title: 'Fit-to-parent sizing',
  expected:
    'With fill the area takes the rest of a flex column and follows its height.',
  controls: [choice('box', 'Parent height', '240', ['160', '240', '360'])],
  props: { fill: true, height: undefined },
  setup({ element, doc, target, values }) {
    const box = doc.createElement('div');
    box.style.cssText = `display:flex;flex-direction:column;block-size:${values.box}px;inline-size:20rem;border:2px dashed;`;
    const head = doc.createElement('strong');
    head.textContent = 'Fixed header';
    box.append(head, element);
    target.append(box);
  },
});

export const f09 = scroll({
  id: 'SCRO-A01-F09',
  title: 'Native versus custom scrollbars',
  expected:
    'custom draws WarUI bars, native keeps the platform ones, auto picks native on touch screens.',
  controls: [
    choice('scrollbar', 'Scrollbar', 'custom', ['custom', 'native', 'auto']),
  ],
  from: (v) => ({ scrollbar: v.scrollbar }),
});

export const f10 = scroll({
  id: 'SCRO-A01-F10',
  title: 'Nested scroll areas',
  expected:
    'At the end of the inner list, auto passes the wheel to the outer one and none keeps it.',
  controls: [choice('chain', 'Inner chain', 'auto', ['auto', 'none'])],
  content: `<div style="padding:0.5rem">Outer</div><war-scroll-area height="120" label="Inner list" style="display:block;border:1px solid;margin:0.5rem">${rows(12, 'Inner')}</war-scroll-area>${rows(20, 'Outer')}`,
  setup(c) {
    const inner = c.element.querySelector('war-scroll-area')!;
    inner.chain = c.values.chain as 'auto';
    const out = c.panel('Chaining');
    out.textContent = 'wheel past the inner end';
    inner.addEventListener('war-scroll-chain', (event) => {
      event.stopPropagation();
      out.textContent = `passed to the parent at ${(event as CustomEvent<{ edge: string }>).detail.edge}`;
    });
  },
});

export const f11 = scroll({
  id: 'SCRO-A01-F11',
  title: 'Scroll margin and padding insets',
  expected:
    'Scrolling to row 20 leaves room for the inset, and the bar stops short of it.',
  controls: [choice('insetTop', 'Top inset', '48', ['0', '48', '96'])],
  from: (v) => ({ insetTop: Number(v.insetTop) }),
  setup(c) {
    c.button('Scroll to row 20', () => c.element.scrollToElement('#row-20'));
    watch(c, 'State', position);
  },
});

export const f12 = scroll({
  id: 'SCRO-A01-F12',
  title: 'Print and static rendering',
  expected:
    'Print preview shows what @media print does: expand unclips all rows, clip keeps the box.',
  controls: [
    choice('printMode', 'Print mode', 'expand', ['expand', 'clip']),
    check('preview', 'Print preview', true),
  ],
  from: (v) => ({ printMode: v.printMode, printPreview: v.preview }),
});
