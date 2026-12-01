import type { Example } from '../../lib/examples.js';
import { createAutoHeightController } from '../../../../../packages/core/src/dashboard/index.js';

const source = `const controller = createAutoHeightController({
  geometry: () => ({ rowHeight: 24, gapY: 8 }),
  measureContent: (id) => content.offsetHeight,
  debounce: 50,
  onMeasured: ({ id, contentHeight, h }) => console.log(id, contentHeight, h),
  onResolve: (changes) => changes.forEach(({ id, h }) => setRowSpan(id, h)),
});
controller.register({ id: 'notes', h: 3, autoHeight: true, minH: 2, maxH: 8 });
new ResizeObserver(() => controller.measure('notes', content.offsetHeight)).observe(content);
controller.remeasure('notes');`;

export default {
  featureId: 'DASH-A01-F12',
  title: 'Auto-sized rows (content-driven item height)',
  description: 'Let an item measure its content and set its own row count.',
  expectedBehavior:
    'Adding lines increases h once the content exceeds the current rows, and the items below move down. Removing content shrinks h, but never below minH (2). Above maxH (8) the item scrolls and becomes focusable.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'item.autoHeight',
      description: 'Sets h to the smallest row count that fits the measured content.',
    },
    {
      kind: 'Option',
      name: 'autoHeightDebounce',
      description: 'Milliseconds to wait before measurements resolve as one batch.',
    },
    {
      kind: 'Event',
      name: 'itemMeasured',
      description: 'Fires with { id, contentHeight, h } for each processed measurement.',
    },
    {
      kind: 'Method',
      name: 'remeasure',
      description: 'Measures one item again, for example after an image loads.',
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
    const doc = target.ownerDocument;
    const rowHeight = 24;
    const gap = 8;
    const minH = 2;
    const maxH = 8;
    const fixedH = 3;

    const text = doc.createElement('textarea');
    text.rows = 4;
    text.setAttribute('aria-label', 'Note content');
    text.value = 'First line\nSecond line';
    const auto = doc.createElement('input');
    auto.type = 'checkbox';
    auto.checked = true;
    const autoLabel = doc.createElement('label');
    autoLabel.append(auto, ' autoHeight');
    const debounce = doc.createElement('input');
    debounce.type = 'range';
    debounce.min = '0';
    debounce.max = '300';
    debounce.step = '10';
    debounce.value = '0';
    debounce.setAttribute('aria-label', 'Debounce in milliseconds');
    const log = doc.createElement('output');
    log.setAttribute('aria-label', 'Last measurement');

    const grid = doc.createElement('div');
    grid.style.cssText = `display:grid;gap:${gap}px;grid-auto-rows:${rowHeight}px;max-width:360px;`;
    const notes = doc.createElement('div');
    notes.style.cssText = 'background:#8884;overflow:hidden;';
    const content = doc.createElement('div');
    content.style.cssText = 'white-space:pre-wrap;padding:4px 8px;';
    notes.append(content);
    const below = ['Fixed item A', 'Fixed item B'].map((label) => {
      const element = doc.createElement('div');
      element.style.background = '#8882';
      element.textContent = label;
      return element;
    });
    grid.append(notes, ...below);

    const paint = () => {
      const state = controller.getItem('notes');
      const h = state?.h ?? fixedH;
      notes.style.gridRow = `span ${h}`;
      const scrolls = state?.overflow === true;
      notes.style.overflow = scrolls ? 'auto' : 'hidden';
      if (scrolls) {
        notes.tabIndex = 0;
        notes.setAttribute('role', 'region');
        notes.setAttribute('aria-label', 'Notes, scrollable');
      } else {
        notes.removeAttribute('tabindex');
        notes.removeAttribute('role');
        notes.removeAttribute('aria-label');
      }
    };
    const controller = createAutoHeightController({
      geometry: () => ({ rowHeight, gapY: gap }),
      measureContent: () => content.offsetHeight,
      onMeasured: (event) => {
        log.value = `content ${Math.round(event.contentHeight)}px, h ${event.h}`;
        paint();
      },
      onResolve: paint,
    });
    const register = () => {
      controller.register({ id: 'notes', h: fixedH, autoHeight: auto.checked, minH, maxH });
      paint();
      controller.remeasure('notes');
    };
    const sync = () => {
      content.textContent = text.value;
      controller.measure('notes', content.offsetHeight);
    };

    text.addEventListener('input', sync);
    auto.addEventListener('change', register);
    debounce.addEventListener('input', () => controller.setDebounce(Number(debounce.value)));
    // The observer watches the content element, not the item box, so the
    // engine's own height changes do not feed back into measurement.
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => controller.measure('notes', content.offsetHeight)).observe(content);
    }
    target.append(text, autoLabel, debounce, log, grid);
    content.textContent = text.value;
    register();
  },
} satisfies Example;