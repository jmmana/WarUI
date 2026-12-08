import {
  card,
  check,
  choice,
  nodes,
  press,
  releases,
  scaled,
  timeline,
  titles,
  watch,
  type Context,
} from './timeline-example.js';

const attrs = (node: Element, names: string[]) =>
  names.map((n) => `${n}=${node.getAttribute(n)}`).join('  ');
const live = (c: Context) => {
  const out = c.panel('Live region');
  const node = nodes(c.element, '[role="status"].sr')[0]!;
  new MutationObserver(
    () => (out.textContent = node.textContent!.trim()),
  ).observe(node, { subtree: true, childList: true, characterData: true });
};

export const f01 = timeline({
  id: 'TIMEL-A07-F01',
  title: 'Role and accessible name',
  expected: 'The group has a name and a description.',
  controls: [
    choice('label', 'Label', 'Product roadmap', ['', 'Product roadmap']),
  ],
  from: (v) => ({ label: v.label }),
  setup: (c) =>
    void watch(c, 'ARIA', () =>
      attrs(nodes(c.element, '[part="base"]')[0]!, [
        'role',
        'aria-label',
        'aria-description',
      ]),
    ),
});

export const f02 = timeline({
  id: 'TIMEL-A07-F02',
  title: 'Keyboard map',
  expected: 'Remap any key to a command.',
  controls: [check('vim', 'j / k', true)],
  from: (v) => ({
    keymap: v.vim ? { j: 'next', k: 'previous', s: 'select' } : undefined,
  }),
  setup(c) {
    c.button('Press j then s', () => {
      press(c.element, 'plan', 'j');
      press(c.element, 'design', 's');
    });
    watch(c, 'Selected', () => c.element.value || 'none');
  },
});

export const f03 = timeline({
  id: 'TIMEL-A07-F03',
  title: 'Focus management',
  expected: 'One event is in the tab order; focus() goes to the selected one.',
  controls: [choice('value', 'Selected', 'beta', ['plan', 'beta'])],
  from: (v) => ({ value: v.value }),
  setup(c) {
    c.button('focus()', () => c.element.focus());
    watch(c, 'Tab stop', () =>
      nodes(c.element, '[tabindex="0"][data-id]')
        .map((n) => n.dataset['id'])
        .join(', '),
    );
  },
});

export const f04 = timeline({
  id: 'TIMEL-A07-F04',
  title: 'Screen-reader announcements',
  expected: 'Selections and changes are announced.',
  controls: [
    check('announce', 'Announce changes', true),
    choice('level', 'Level', 'polite', ['polite', 'assertive']),
  ],
  from: (v) => ({ announceChanges: v.announce, announceLevel: v.level }),
  setup(c) {
    live(c);
    c.button('select beta', () => c.element.select('beta'));
    c.button('move beta', () => c.element.move('beta', 86_400_000));
  },
});

export const f05 = timeline({
  id: 'TIMEL-A07-F05',
  title: 'Data as text alternative',
  expected: 'describe() and an optional paragraph summarise the data.',
  controls: [check('text', 'Show summary', true)],
  from: (v) => ({ textAlternative: v.text }),
  setup: (c) => void watch(c, 'describe()', () => c.element.describe()),
});

export const f06 = timeline({
  id: 'TIMEL-A07-F06',
  title: 'Item-level semantics',
  expected: 'Each item has its position in the set and a full name.',
  controls: [choice('id', 'Item', 'build', ['plan', 'build'])],
  setup: (c) =>
    void watch(c, 'ARIA', () => {
      const node = card(c.element, String(c.values.id));
      return `${attrs(node.closest('li')!, ['aria-posinset', 'aria-setsize'])}\n${attrs(node, ['role', 'aria-label'])}`;
    }),
});

export const f07 = timeline({
  id: 'TIMEL-A07-F07',
  title: 'Pointer-free alternatives to dragging',
  expected: 'Alt+arrows move; Alt+Shift+arrows resize.',
  props: { ...scaled, draggable: true, resizable: true },
  controls: [choice('snap', 'Step', 'week', ['day', 'week'])],
  from: (v) => ({ snap: v.snap }),
  setup(c) {
    c.button('Alt+ArrowRight', () =>
      press(c.element, 'build', 'ArrowRight', { altKey: true }),
    );
    c.button('Alt+Shift+ArrowRight', () =>
      press(c.element, 'build', 'ArrowRight', {
        altKey: true,
        shiftKey: true,
      }),
    );
    watch(c, 'Build', () => {
      const item = c.element.items.find((i) => i.id === 'build')!;
      return `${new Date(item.start).toISOString().slice(0, 10)} to ${new Date(item.end!).toISOString().slice(0, 10)}`;
    });
  },
});

export const f08 = timeline({
  id: 'TIMEL-A07-F08',
  title: 'Tooltips on hover and focus',
  expected: 'The tooltip appears on focus as well as hover.',
  props: { detail: 'tooltip' },
  controls: [check('native', 'Native title too', false)],
  from: (v) => ({ tooltip: v.native }),
  setup(c) {
    c.button('Focus beta', () => card(c.element, 'beta').focus());
  },
});

export const f09 = timeline({
  id: 'TIMEL-A07-F09',
  title: 'High contrast and forced colours',
  expected: 'The preview applies the forced-colors rules.',
  props: { value: 'beta' },
  controls: [check('forced', 'Forced colours preview', true)],
  from: (v) => ({ forcedColors: v.forced }),
});

export const f10 = timeline({
  id: 'TIMEL-A07-F10',
  title: 'Reduced motion',
  expected: 'reduce stops animation; auto follows the system.',
  props: { animation: true },
  controls: [choice('motion', 'Motion', 'reduce', ['auto', 'reduce', 'full'])],
  from: (v) => ({ motion: v.motion }),
  setup(c) {
    c.button('Add event', () =>
      c.element.addEvent({ title: 'Added', start: '2026-03-01' }),
    );
    watch(c, 'Titles', () => titles(c.element));
  },
});

export const f11 = timeline({
  id: 'TIMEL-A07-F11',
  title: 'Touch targets and magnification',
  expected: 'Larger targets and size scale; text reflows.',
  props: { toolbar: true },
  controls: [
    check('touch', 'Large targets', true),
    choice('size', 'Size', 'lg', ['sm', 'md', 'lg']),
  ],
  from: (v) => ({ touchTargets: v.touch, size: v.size }),
});

export const f12 = timeline({
  id: 'TIMEL-A07-F12',
  title: 'Descriptions of change over time',
  expected: 'describeChanges() says what the last update did.',
  controls: [choice('locale', 'Locale', 'en', ['en', 'es'])],
  from: (v) => ({ locale: v.locale, events: releases }),
  setup(c) {
    c.button('Apply update', () =>
      c.element.updateEvent('beta', { start: '2026-04-27' }),
    );
    watch(
      c,
      'describeChanges()',
      () => c.element.describeChanges() || 'no changes yet',
    );
  },
});
