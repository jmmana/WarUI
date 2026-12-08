import {
  canvas,
  check,
  choice,
  report,
  rows,
  scroll,
  shadow,
  watch,
} from './scroll-area-example.js';

const always = { scrollbarVisibility: 'always' as const, variant: 'classic' };

export const f01 = scroll({
  id: 'SCRO-A02-F01',
  title: 'Custom thumb and track',
  expected:
    'Thumb and track take the chosen tokens; thumbSize() follows content.',
  controls: [choice('count', 'Rows', '30', ['12', '30', '120'])],
  props: always,
  setup(c) {
    c.element.style.setProperty(
      '--war-scrollbar-thumb-bg',
      'var(--war-color-success)',
    );
    c.element.innerHTML = rows(Number(c.values.count));
    watch(
      c,
      'thumbSize',
      () => `thumbSize() = ${Math.round(c.element.thumbSize())}px`,
    );
  },
});

export const f02 = scroll({
  id: 'SCRO-A02-F02',
  title: 'Thumb dragging',
  expected: 'Drag the thumb: the list follows and the drag events are logged.',
  props: always,
  setup: (c) =>
    report(c, 'war-thumb-drag-start', 'war-thumb-drag', 'war-thumb-drag-end'),
});

export const f03 = scroll({
  id: 'SCRO-A02-F03',
  title: 'Track click paging',
  expected:
    'Click the track away from the thumb: page moves one screen and repeats while held; jump goes to the point.',
  controls: [
    choice('trackClick', 'Track click', 'page', ['page', 'jump']),
    choice('overlap', 'Page overlap', '0', ['0', '60']),
  ],
  from: (v) => ({ trackClick: v.trackClick, pageOverlap: Number(v.overlap) }),
  props: { ...always, size: 'lg' },
  content: rows(80),
});

export const f04 = scroll({
  id: 'SCRO-A02-F04',
  title: 'Arrow buttons',
  expected: 'Arrow buttons move by arrowStep and repeat while held.',
  controls: [
    choice('step', 'Step', '40', ['20', '40', '120']),
    choice('delay', 'Repeat delay', '300', ['100', '300', '800']),
  ],
  from: (v) => ({
    arrowStep: Number(v.step),
    arrowRepeatDelay: Number(v.delay),
  }),
  props: { ...always, arrows: true, size: 'lg' },
});

export const f05 = scroll({
  id: 'SCRO-A02-F05',
  title: 'Auto-hide overlay scrollbars',
  expected:
    'hover shows the bar under the pointer, scroll shows it while moving, never removes it.',
  controls: [
    choice('mode', 'Visibility', 'scroll', [
      'auto',
      'always',
      'hover',
      'scroll',
      'never',
    ]),
    choice('delay', 'Hide delay', '800', ['200', '800', '2000']),
  ],
  from: (v) => ({
    scrollbarVisibility: v.mode,
    autoHideDelay: Number(v.delay),
  }),
  setup(c) {
    c.button('Scroll a bit', () => c.element.scrollBy({ top: 80 }));
  },
});

export const f06 = scroll({
  id: 'SCRO-A02-F06',
  title: 'Scrollbar size and thickness',
  expected:
    'The bar takes the thickness and grows to hoverSize under the pointer.',
  controls: [
    choice('thickness', 'Thickness', '8', ['4', '8', '16']),
    choice('hover', 'Hover size', '16', ['8', '16', '24']),
  ],
  from: (v) => ({ thickness: Number(v.thickness), hoverSize: Number(v.hover) }),
  props: always,
});

export const f07 = scroll({
  id: 'SCRO-A02-F07',
  title: 'Minimum and maximum thumb length',
  expected:
    'With 2000 rows the thumb never goes under the minimum; with few rows it stops at the maximum.',
  controls: [
    choice('count', 'Rows', '2000', ['12', '2000']),
    choice('min', 'Minimum', '40', ['10', '40', '80']),
    choice('max', 'Maximum', '100', ['60', '100']),
  ],
  from: (v) => ({ minThumbSize: Number(v.min), maxThumbSize: Number(v.max) }),
  props: always,
  setup(c) {
    c.element.innerHTML = rows(Number(c.values.count));
    watch(
      c,
      'thumbSize',
      () => `thumbSize() = ${Math.round(c.element.thumbSize())}px`,
    );
  },
});

export const f08 = scroll({
  id: 'SCRO-A02-F08',
  title: 'Scrollbar placement and side',
  expected:
    'The vertical bar moves to the start edge and the horizontal one to the top.',
  controls: [
    choice('y', 'Vertical', 'start', ['start', 'end']),
    choice('x', 'Horizontal', 'top', ['top', 'bottom']),
  ],
  from: (v) => ({ placementY: v.y, placementX: v.x }),
  props: { ...always, orientation: 'both' },
  content: canvas(),
});

export const f09 = scroll({
  id: 'SCRO-A02-F09',
  title: 'Scrollbar corner',
  expected:
    'The corner square sits between both bars and takes the corner token.',
  controls: [check('corner', 'Corner', true)],
  from: (v) => ({ corner: v.corner }),
  props: { ...always, orientation: 'both', size: 'lg' },
  content: canvas(),
  setup({ element }) {
    element.style.setProperty(
      '--war-scrollbar-corner-bg',
      'var(--war-color-primary)',
    );
  },
});

export const f10 = scroll({
  id: 'SCRO-A02-F10',
  title: 'Scrollbar part styling hooks',
  expected:
    'The ::part() rules restyle track and thumb; drag shows data-dragging.',
  controls: [check('styled', 'Apply ::part rules', true)],
  props: always,
  setup({ element, doc, target, values }) {
    element.classList.add('parts-demo');
    const style = doc.createElement('style');
    if (values.styled)
      style.textContent = `.parts-demo::part(track){background:var(--war-color-primary);opacity:.8}.parts-demo::part(thumb){background:var(--war-color-warning)}`;
    target.append(style);
  },
});

export const f11 = scroll({
  id: 'SCRO-A02-F11',
  title: 'Track markers and annotations',
  expected: 'Coloured marks sit on the track; clicking one scrolls there.',
  props: {
    ...always,
    size: 'lg',
    markers: [
      { at: 0.25, label: 'Warning', color: 'var(--war-color-warning)' },
      { at: 0.7, label: 'Error', color: 'var(--war-color-danger)' },
    ],
  },
  content: rows(60),
  setup(c) {
    c.button('Click first marker', () => shadow(c.element, 'marker')!.click());
    report(c, 'war-marker-click');
  },
});

export const f12 = scroll({
  id: 'SCRO-A02-F12',
  title: 'Scroll proximity and activity states',
  expected:
    'data-state and war-state-change go through hover, scrolling, dragging and idle.',
  props: { autoHideDelay: 300 },
  setup(c) {
    report(c, 'war-state-change');
    c.button('Scroll a bit', () => c.element.scrollBy({ top: 60 }));
  },
});
