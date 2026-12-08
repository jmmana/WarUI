import {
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
  id: 'SCRO-A03-F01',
  title: 'scrollTo and scrollBy',
  expected: 'The buttons move the list; war-scroll-end fires when it stops.',
  controls: [choice('behavior', 'Behavior', 'smooth', ['smooth', 'instant'])],
  props: { autoHideDelay: 200 },
  setup(c) {
    const behavior = c.values.behavior as ScrollBehavior;
    c.button('scrollTo 300', () => c.element.scrollTo({ top: 300, behavior }));
    c.button('scrollBy -100', () =>
      c.element.scrollBy({ top: -100, behavior }),
    );
    watch(c, 'State', position);
    report(c, 'war-scroll-end');
  },
});

export const f02 = scroll({
  id: 'SCRO-A03-F02',
  title: 'Scroll to element',
  expected: 'Row 22 lands at the chosen alignment, minus the offset.',
  controls: [
    choice('block', 'Block', 'start', ['start', 'center', 'end', 'nearest']),
    choice('offset', 'Offset', '0', ['0', '24']),
  ],
  setup(c) {
    c.button('Show row 22', () =>
      c.element.scrollToElement('#row-22', {
        block: c.values.block as 'start',
        offset: Number(c.values.offset),
      }),
    );
    watch(c, 'State', position);
  },
});

export const f03 = scroll({
  id: 'SCRO-A03-F03',
  title: 'Smooth scrolling control',
  expected:
    'With smooth on, the move takes the duration and follows the easing; reduced motion makes it instant.',
  controls: [
    check('smooth', 'Smooth', true),
    choice('duration', 'Duration', '600', ['200', '600', '1500']),
    choice('easing', 'Easing', 'ease-in-out', [
      'linear',
      'ease-out',
      'ease-in-out',
    ]),
    check('respect', 'Respect reduced motion', true),
  ],
  from: (v) => ({
    smooth: v.smooth,
    duration: Number(v.duration),
    easing: v.easing,
    respectReducedMotion: v.respect,
  }),
  content: rows(60),
  setup(c) {
    c.button('Go to bottom', () => c.element.scrollToBottom());
    c.button('Go to top', () => c.element.scrollToTop());
    watch(c, 'State', position);
  },
});

export const f04 = scroll({
  id: 'SCRO-A03-F04',
  title: 'Scroll position state and events',
  expected:
    'The state updates on each scroll; reaching an edge fires reach events.',
  setup(c) {
    watch(c, 'getScrollState()', (s) => JSON.stringify(s));
    report(c, 'war-reach-start', 'war-reach-end');
    c.button('Bottom', () => c.element.scrollToBottom());
    c.button('Top', () => c.element.scrollToTop());
  },
});

export const f05 = scroll({
  id: 'SCRO-A03-F05',
  title: 'Scroll anchoring',
  expected:
    'With an anchor node, rows inserted above do not move row 10 on screen.',
  controls: [check('keep', 'Anchor on row 10', true)],
  setup(c) {
    c.element.scrollToElement('#row-10');
    if (c.values.keep)
      c.element.anchorNode = c.element.querySelector('#row-10')!;
    c.element.recalculate();
    c.button('Insert 3 rows above', () =>
      c.element.insertAdjacentHTML(
        'afterbegin',
        '<div style="padding:0.375rem 0.75rem">Newer item</div>'.repeat(3),
      ),
    );
    watch(c, 'State', position);
  },
});

export const f06 = scroll({
  id: 'SCRO-A03-F06',
  title: 'Stick to bottom',
  expected:
    'While pinned, new messages stay in view; scroll up and it stops following.',
  props: { stickToBottom: true },
  content: rows(12, 'Message'),
  setup(c) {
    let next = 12;
    c.button('New message', () =>
      c.element.insertAdjacentHTML('beforeend', `<div>Message ${++next}</div>`),
    );
    c.button('scrollToEnd()', () => c.element.scrollToEnd());
    watch(c, 'Pinned', () => `pinned = ${c.element.pinned}`, [
      'war-pin-change',
    ]);
  },
});

export const f07 = scroll({
  id: 'SCRO-A03-F07',
  title: 'Scroll snap points',
  expected:
    'The row of cards settles on a card edge and war-snap-change names it.',
  controls: [
    choice('snap', 'Snap', 'mandatory', ['none', 'proximity', 'mandatory']),
    choice('align', 'Align', 'start', ['start', 'center', 'end']),
    choice('stop', 'Stop', 'normal', ['normal', 'always']),
  ],
  from: (v) => ({ snap: v.snap, snapAlign: v.align, snapStop: v.stop }),
  props: { orientation: 'horizontal', height: undefined, autoHideDelay: 200 },
  content: cards(),
  setup(c) {
    report(c, 'war-snap-change');
    c.button('Scroll 300', () => c.element.scrollBy({ left: 300 }));
  },
});

export const f08 = scroll({
  id: 'SCRO-A03-F08',
  title: 'Scroll position persistence',
  expected: 'Scroll, then rebuild the list: it returns to the saved position.',
  controls: [choice('storage', 'Storage', 'session', ['session', 'local'])],
  from: (v) => ({
    persistKey: 'docs-demo',
    persistStorage: v.storage,
    autoHideDelay: 200,
  }),
  setup(c) {
    let current = c.element;
    const out = c.panel('State');
    const show = () => {
      out.textContent = position(current.getScrollState());
    };
    current.addEventListener('war-scroll', show);
    c.button('Scroll to 250', () => {
      current.scrollTo({ top: 250 });
      current.addEventListener('war-scroll-end', show, { once: true });
    });
    c.button('Rebuild element', async () => {
      const copy = c.add({
        label: 'Restored',
        height: 200,
        persistKey: 'docs-demo',
        persistStorage: current.persistStorage,
        autoHideDelay: 200,
      });
      copy.innerHTML = rows();
      current.replaceWith(copy);
      current = copy;
      current.addEventListener('war-scroll', show);
      await current.updateComplete;
      current.restoreScroll();
      current.recalculate();
      show();
    });
    show();
  },
});

export const f09 = scroll({
  id: 'SCRO-A03-F09',
  title: 'Anchor links and hash targets',
  expected:
    'Links inside the area scroll it to the target without moving the page.',
  controls: [choice('offset', 'Anchor offset', '0', ['0', '32'])],
  from: (v) => ({ hashScroll: true, anchorOffset: Number(v.offset) }),
  content: `<nav style="display:flex;gap:0.75rem"><a href="#row-12">Row 12</a><a href="#row-24">Row 24</a></nav>${rows()}`,
  setup: (c) => void watch(c, 'State', position),
});

export const f10 = scroll({
  id: 'SCRO-A03-F10',
  title: 'Infinite loading at the edges',
  expected:
    'Near the bottom war-load-more fires, more rows arrive, until the list is exhausted.',
  controls: [choice('threshold', 'Threshold', '40', ['10', '40', '120'])],
  from: (v) => ({ loadThreshold: Number(v.threshold) }),
  content: rows(10),
  setup(c) {
    let page = 0;
    c.element.addEventListener('war-load-more', () => {
      c.element.loading = true;
      setTimeout(() => {
        c.element.insertAdjacentHTML(
          'beforeend',
          rows(10, `Page ${++page + 1}`),
        );
        c.element.loading = false;
        if (page === 3) c.element.exhausted = true;
      }, 400);
    });
    c.button('Scroll to bottom', () => c.element.scrollToBottom());
    watch(
      c,
      'Loaded',
      () => `pages ${page + 1}, exhausted ${c.element.exhausted}`,
    );
  },
});

export const f11 = scroll({
  id: 'SCRO-A03-F11',
  title: 'Sticky and pinned regions',
  expected: 'The header and footer stay while the rows scroll between them.',
  props: { height: 240 },
  content: `<strong slot="sticky-start" style="padding:0.375rem">Pinned header</strong>${rows()}<span slot="sticky-end" style="padding:0.375rem">Pinned footer</span>`,
  setup: (c) => c.button('Bottom', () => c.element.scrollToBottom()) as never,
});

export const f12 = scroll({
  id: 'SCRO-A03-F12',
  title: 'Virtual scroll extent',
  expected:
    '10 000 rows are simulated while only the visible ones exist in the DOM.',
  props: { virtualSize: 10000 * 28 },
  content: '<div id="window"></div>',
  setup(c) {
    const host = c.element.querySelector<HTMLElement>('#window')!;
    const out = c.panel('Window');
    const draw = (top: number) => {
      const first = Math.floor(top / 28);
      host.style.transform = `translateY(${first * 28}px)`;
      host.innerHTML = Array.from(
        { length: 9 },
        (_, i) =>
          `<div style="block-size:28px">Virtual row ${first + i + 1}</div>`,
      ).join('');
      out.textContent = `rows ${first + 1}-${first + 9} of 10000, ${host.children.length} in the DOM`;
    };
    draw(0);
    c.element.addEventListener('war-viewport-change', (e) =>
      draw((e as CustomEvent<{ top: number }>).detail.top),
    );
    c.button('Jump to row 5000', () => c.element.scrollTo({ top: 4999 * 28 }));
  },
});
