import {
  card,
  check,
  choice,
  press,
  report,
  scaled,
  timeline,
  titles,
  watch,
  type Context,
} from './timeline-example.js';

const dates = (c: Context, id: string) =>
  watch(c, 'Dates', () => {
    const item = c.element.items.find((i) => i.id === id)!;
    const day = (t: number) => new Date(t).toISOString().slice(0, 10);
    return `${id}: ${day(item.start)}${item.end ? ` to ${day(item.end)}` : ''}`;
  });
const editing = { ...scaled, draggable: true };

export const f01 = timeline({
  id: 'TIMEL-A04-F01',
  title: 'Selection and highlighting',
  expected: 'Click selects; highlight dims what does not match.',
  controls: [check('dim', 'Highlight releases', false)],
  from: (v) => ({
    highlight: v.dim
      ? (e: { type?: string }) => e.type === 'release'
      : undefined,
  }),
  setup(c) {
    c.button('select("beta")', () => c.element.select('beta'));
    report(c, 'war-select');
  },
});

export const f02 = timeline({
  id: 'TIMEL-A04-F02',
  title: 'Tooltips and detail popovers',
  expected: 'tooltip shows on hover or focus; popover opens on click.',
  controls: [choice('detail', 'Detail', 'popover', ['tooltip', 'popover'])],
  from: (v) => ({ detail: v.detail }),
  setup(c) {
    c.button('Open first event', () => {
      const node = card(c.element, 'plan');
      node.focus();
      node.click();
    });
  },
});

export const f03 = timeline({
  id: 'TIMEL-A04-F03',
  title: 'Side panel for details',
  expected: 'The selected event opens in a side panel.',
  props: { detailsPanel: true },
  controls: [choice('selected', 'Selected', 'build', ['', 'plan', 'build'])],
  from: (v) => ({ value: v.selected }),
});

export const f04 = timeline({
  id: 'TIMEL-A04-F04',
  title: 'Drag to move events',
  expected: 'Drag an event; it snaps to days or weeks.',
  props: editing,
  controls: [choice('snap', 'Snap', 'week', ['day', 'week'])],
  from: (v) => ({ snap: v.snap }),
  setup(c) {
    c.button('Move beta one step', () =>
      press(c.element, 'beta', 'ArrowRight', { altKey: true }),
    );
    dates(c, 'beta');
  },
});

export const f05 = timeline({
  id: 'TIMEL-A04-F05',
  title: 'Resize ranges',
  expected: 'Drag the right handle; ranges never go under the minimum.',
  props: { ...editing, resizable: true },
  controls: [choice('min', 'Minimum days', '7', ['1', '7', '30'])],
  from: (v) => ({ minDuration: Number(v.min) }),
  setup(c) {
    c.button('Shorten build 90 days', () =>
      c.element.resize('build', -90 * 86_400_000),
    );
    dates(c, 'build');
  },
});

export const f06 = timeline({
  id: 'TIMEL-A04-F06',
  title: 'Create events by dragging',
  expected: 'Drag across empty space to create an event.',
  props: { ...scaled, creatable: true },
  controls: [check('creatable', 'Creatable', true)],
  from: (v) => ({ creatable: v.creatable }),
  setup(c) {
    watch(c, 'Titles', () => titles(c.element));
    report(c, 'war-change');
  },
});

export const f07 = timeline({
  id: 'TIMEL-A04-F07',
  title: 'Edit and delete in place',
  expected: 'Select an event to rename or delete it; F2 and Delete work too.',
  props: { editable: true, deletable: true, value: 'design' },
  controls: [check('editable', 'Editable', true)],
  from: (v) => ({ editable: v.editable }),
  setup: (c) => void watch(c, 'Titles', () => titles(c.element)),
});

export const f08 = timeline({
  id: 'TIMEL-A04-F08',
  title: 'Undo and redo',
  expected: 'Changes can be undone and redone, also with ctrl+Z.',
  setup(c) {
    c.button('Delete beta', () => c.element.removeEvent('beta'));
    c.button('undo()', () => c.element.undo());
    c.button('redo()', () => c.element.redo());
    watch(
      c,
      'State',
      () =>
        `canUndo ${c.element.canUndo}, canRedo ${c.element.canRedo}: ${titles(c.element)}`,
    );
  },
});

export const f09 = timeline({
  id: 'TIMEL-A04-F09',
  title: 'Context menu and quick actions',
  expected: 'Right-click or the menu key lists the actions.',
  props: {
    contextMenu: true,
    deletable: true,
    menuActions: [{ id: 'duplicate', label: 'Duplicate' }],
  },
  setup(c) {
    c.button('Open menu on beta', () =>
      press(c.element, 'beta', 'ContextMenu'),
    );
    report(c, 'war-action');
  },
});

export const f10 = timeline({
  id: 'TIMEL-A04-F10',
  title: 'Multi-select and bulk actions',
  expected: 'Ctrl or shift click adds to the selection; act on all at once.',
  props: { multiSelect: true },
  controls: [check('multi', 'Multi-select', true)],
  from: (v) => ({ multiSelect: v.multi }),
  setup(c) {
    c.button('Add beta and launch', () => {
      c.element.select('beta', { toggle: true });
      c.element.select('launch', { toggle: true });
    });
    c.button('bulk("remove")', () => c.element.bulk('remove'));
    watch(
      c,
      'Selection',
      () =>
        `selected ${c.element.getState().selected.join(', ') || 'none'}; ${titles(c.element)}`,
    );
  },
});

export const f11 = timeline({
  id: 'TIMEL-A04-F11',
  title: 'Comments on events',
  expected: 'The selected event lists comments and accepts new ones.',
  props: {
    commentable: true,
    value: 'design',
    author: 'Sam',
    events: [
      {
        id: 'design',
        title: 'Design review',
        start: '2026-02-09',
        comments: [{ author: 'Ana', text: 'Looks good.' }],
      },
    ],
  },
  setup: (c) => report(c, 'war-comment'),
});

export const f12 = timeline({
  id: 'TIMEL-A04-F12',
  title: 'Event actions and links',
  expected: 'Each event shows its buttons and safe links.',
  props: {
    events: [
      {
        id: 'v1',
        title: 'Version 1.0',
        start: '2026-05-18',
        actions: [
          { id: 'notes', label: 'Release notes', href: '#notes' },
          { id: 'rollback', label: 'Roll back' },
        ],
      },
    ],
  },
  setup: (c) => report(c, 'war-action'),
});
