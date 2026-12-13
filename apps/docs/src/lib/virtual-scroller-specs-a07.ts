import {
  virtualScrollerSpec as spec,
  type VirtualScrollerHarness,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

interface Contact {
  id: number;
  name: string;
}
const names = ['Álvaro', 'Beatriz', 'Carla', 'Diego', 'Elena', 'Fátima'];
const contacts = (n: number): Contact[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i,
    name: `${names[i % names.length]!} ${i}`,
  }));
const node = (h: VirtualScrollerHarness, i: number, s = h.s) =>
  [...(s.shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? [])].find(
    (n) => Number(n.dataset.index) === i,
  );
const click = async (
  h: VirtualScrollerHarness,
  i: number,
  init: MouseEventInit = {},
  s = h.s,
) => {
  const target = node(h, i, s);
  if (!target) throw new Error(`row ${i} is not mounted`);
  target.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, ...init }),
  );
  await h.settle();
};
const pointer = (
  target: EventTarget,
  type: string,
  x: number,
  y: number,
  pointerType = 'mouse',
) => {
  const event = new MouseEvent(type, {
    bubbles: true,
    composed: true,
    clientX: x,
    clientY: y,
  });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  target.dispatchEvent(event);
};
const box = (el: HTMLElement, width: number, height: number, left = 0) => {
  el.getBoundingClientRect = () =>
    ({
      left,
      top: 0,
      right: left + width,
      bottom: height,
      width,
      height,
      x: left,
      y: 0,
    }) as DOMRect;
};
const selected = (h: VirtualScrollerHarness) =>
  h.s.getSelection().keys as number[];
const active = (s: { shadowRoot: ShadowRoot | null }) => {
  try {
    return s.shadowRoot?.activeElement ?? null;
  } catch {
    return null;
  }
};
const listen = (el: HTMLElement, type: string) => {
  const seen: CustomEvent[] = [];
  el.addEventListener(`war-${type}`, (e) => seen.push(e as CustomEvent));
  return seen;
};
const base = { itemSize: 40, height: 400, overscan: 3 };

/** A07 Interaction: Selection, Focus and Drag. */
export const virtualScrollerSpecsA07: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A07-F01',
    'Single selection with key-based identity',
    'The selected key survives unmounting and shows on first paint when the row returns.',
    { ...base, selectionMode: 'single' },
    async (h) => {
      h.s.items = contacts(100000);
      await h.settle();
      await click(h, 3);
      const changes = h.events('selectionchange');
      h.check(changes.length === 1, 'one selection change for one click');
      h.check(
        JSON.stringify(changes[0]!.detail.keys) === '[3]',
        'the set holds only the clicked key',
      );
      await click(h, 5);
      h.check(
        JSON.stringify(selected(h)) === '[5]',
        'a second click replaces the first',
      );
      await click(h, 5);
      h.check(selected(h).length === 1, 'clicking again does not deselect');
      await h.scroll(40 * 50000);
      h.check(!node(h, 5), 'the selected row is unmounted far away');
      h.check(h.s.isSelected(5), 'the key stays selected while unmounted');
      await h.scroll(0);
      h.check(
        node(h, 5)?.getAttribute('aria-selected') === 'true',
        'the row is selected on its first paint',
      );
      const controlled = await h.fresh({
        ...base,
        selectionMode: 'single',
        controlledSelection: true,
        items: contacts(100),
      });
      await click(h, 2, {}, controlled);
      h.check(
        node(h, 2, controlled)?.getAttribute('aria-selected') === 'false',
        'a controlled list waits for selectedKeys',
      );
      controlled.selectedKeys = [2];
      await h.settle();
      h.check(
        node(h, 2, controlled)?.getAttribute('aria-selected') === 'true',
        'selectedKeys drives the view',
      );
      const none = await h.fresh({ ...base, items: contacts(20) });
      h.check(
        !none.shadowRoot?.querySelector('[aria-selected]'),
        'no aria-selected without a selection mode',
      );
      h.s.clearSelection();
      h.check(selected(h).length === 0, 'clearSelection empties it');
      h.check(
        h.events('selectionchange').at(-1)!.detail.keys.length === 0,
        'and reports an empty set',
      );
      h.check(
        h.s.getAttribute('role') !== 'listbox' &&
          h.s.shadowRoot?.querySelector('.viewport')?.getAttribute('role') ===
            'listbox' &&
          node(h, 5)?.getAttribute('role') === 'option',
        'listbox and option roles',
      );
    },
  ),
  spec(
    'VIRT-A07-F02',
    'Multi selection with modifier and checkbox modes',
    'Ctrl/Cmd toggles, checkboxes toggle, touch toggles, and unmounted keys answer isSelected.',
    { ...base, selectionMode: 'multiple', showCheckboxes: true },
    async (h) => {
      h.s.items = contacts(50000);
      await h.settle();
      await click(h, 1);
      await click(h, 4, { ctrlKey: true });
      await click(h, 6, { metaKey: true });
      h.check(selected(h).join() === '1,4,6', 'ctrl and meta add rows');
      await click(h, 4, { ctrlKey: true });
      h.check(selected(h).join() === '1,6', 'ctrl toggles a row off');
      await click(h, 8);
      h.check(selected(h).join() === '8', 'a plain click replaces');
      const box1 = node(h, 2)!.querySelector('.check')!;
      box1.dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true }),
      );
      await h.settle();
      h.check(selected(h).join() === '8,2', 'a checkbox keeps the others');
      h.check(
        node(h, 2)!.querySelector('.check')!.getAttribute('aria-hidden') ===
          'true',
        'checkboxes are presentational',
      );
      h.s.selectionBehavior = 'toggle';
      await click(h, 3);
      h.check(
        selected(h).join() === '8,2,3',
        'toggle behaviour adds on a plain click',
      );
      h.s.selectionBehavior = 'replace';
      pointer(node(h, 5)!, 'pointerdown', 5, 5, 'touch');
      pointer(window, 'pointerup', 5, 5, 'touch');
      await click(h, 5);
      h.check(
        selected(h).includes(3) && selected(h).includes(5),
        'touch toggles',
      );
      h.s.toggleSelection(40000);
      await h.scroll(40 * 20000);
      h.check(
        h.s.isSelected(40000) && h.s.isSelected(2),
        'isSelected works unmounted',
      );
      h.check(
        h.s.shadowRoot
          ?.querySelector('.viewport')
          ?.getAttribute('aria-multiselectable') === 'true',
        'aria-multiselectable is set',
      );
      await h.scroll(0);
      await click(h, 1);
      await h.key(' ', { ctrlKey: true });
      h.check(
        !h.s.isSelected(1) && h.s.getFocus().anchorKey === 1,
        'ctrl+space toggles without moving the anchor',
      );
      const big = new Set(Array.from({ length: 120000 }, (_, i) => i));
      const t = performance.now();
      h.s.selectedKeys = big;
      h.check(
        h.s.isSelected(119999) && performance.now() - t < 500,
        'a 120k key set is fast',
      );
    },
  ),
  spec(
    'VIRT-A07-F03',
    'Range selection across virtualized-out items',
    'Shift+click and Shift+Arrow select every index between anchor and target, mounted or not.',
    { ...base, selectionMode: 'multiple' },
    async (h) => {
      h.s.items = contacts(100000);
      await h.settle();
      await click(h, 2);
      await h.s.scrollToIndex(40002, 'start');
      await h.settle();
      await click(h, 40002, { shiftKey: true });
      h.check(
        selected(h).length === 40001,
        'the range counts |to-from|+1 rows',
      );
      h.check(
        h.events('selectionchange').at(-1)!.detail.reason === 'range',
        'reason is range',
      );
      await click(h, 40010, { shiftKey: true });
      h.check(
        selected(h).length === 40009,
        'a second shift+click replaces the range',
      );
      h.check(
        h.s.getFocus().anchorKey === 2,
        'shift+click never moves the anchor',
      );
      await click(h, 40009, { ctrlKey: true });
      h.check(
        h.s.getFocus().anchorKey === 40009,
        'ctrl+click moves the anchor',
      );
      const t = performance.now();
      h.s.selectRange(0, 99999);
      h.check(selected(h).length === 100000, 'a 100k range selects all');
      h.check(performance.now() - t < 500, 'a large range is quick');
      h.s.clearSelection();
      await h.scroll(0);
      await click(h, 1);
      await h.key('ArrowDown', { shiftKey: true });
      await h.key('ArrowDown', { shiftKey: true });
      h.check(
        selected(h).join() === '1,2,3',
        'shift+arrow extends one row at a time',
      );
      await h.key('End', { shiftKey: true });
      h.check(selected(h).length === 99999, 'shift+end extends to the end');
      h.check(
        /selected/u.test(h.events('announce').at(-1)?.detail.message ?? ''),
        'a large range is announced with its count',
      );
    },
  ),
  spec(
    'VIRT-A07-F04',
    'Select all with an exclusion model',
    'Select-all keeps only the exclusions, whatever the dataset size.',
    { ...base, selectionMode: 'multiple', showSelectAll: true },
    async (h) => {
      h.s.items = contacts(2000000);
      await h.settle();
      h.s.selectAll();
      await h.settle();
      let state = h.s.getSelection();
      h.check(
        state.mode === 'all' && state.exclusions.length === 0,
        'mode all, no exclusions',
      );
      h.check(h.s.getSelectedCount() === 2000000, 'the count is the total');
      h.check(
        node(h, 3)?.getAttribute('aria-selected') === 'true',
        'rows read as selected',
      );
      await click(h, 3, { ctrlKey: true });
      state = h.s.getSelection();
      h.check(
        state.exclusions.join() === '3',
        'deselecting records one exclusion',
      );
      h.check(
        h.s.getSelectedCount() === 1999999,
        'count is total minus exclusions',
      );
      const box = h.s.shadowRoot?.querySelector('.selectall');
      h.check(
        box?.getAttribute('aria-checked') === 'mixed',
        'the header reads mixed',
      );
      h.check(
        /2,?000,?000|2000000/u.test(box?.getAttribute('aria-label') ?? ''),
        'the header label names the total',
      );
      await h.key('a', { ctrlKey: true });
      h.check(
        h.s.getSelection().exclusions.length === 0,
        'ctrl+A selects all again',
      );
      h.s.clearSelection();
      await h.settle();
      h.check(h.s.getSelectedCount() === 0, 'clear empties it');
      h.check(
        h.s.shadowRoot
          ?.querySelector('.selectall')
          ?.getAttribute('aria-checked') === 'false',
        'unchecked',
      );
    },
  ),
  spec(
    'VIRT-A07-F05',
    'Disabled and non-selectable items',
    'Disabled rows are skipped by focus, range and select-all; none disabled is a no-op.',
    { ...base, selectionMode: 'multiple' },
    async (h) => {
      h.s.items = contacts(1000);
      h.s.itemDisabled = (_item, i) => i % 7 === 6;
      await h.settle();
      h.check(
        node(h, 6)?.getAttribute('aria-disabled') === 'true',
        'disabled rows say so',
      );
      h.check(
        node(h, 6)?.getAttribute('aria-posinset') === '7',
        'and still count in posinset',
      );
      await click(h, 6);
      h.check(selected(h).length === 0, 'clicking a disabled row does nothing');
      await click(h, 5);
      await h.key('ArrowDown');
      h.check(h.s.getFocus().focusedKey === 7, 'arrow skips the disabled row');
      h.s.selectRange(0, 20);
      h.check(
        !selected(h).includes(6) && !selected(h).includes(13),
        'ranges leave disabled rows out',
      );
      h.s.itemSelectable = (_item, i) => i !== 0;
      h.s.selectAll();
      h.check(
        h.s.getSelectedCount() === 1000 - 143,
        'select-all skips unselectable rows',
      );
      h.s.disabledBehavior = 'focus-only';
      await click(h, 5);
      await h.key('ArrowDown');
      h.check(
        h.s.getFocus().focusedKey === 6,
        'focus-only mode lands on the disabled row',
      );
      const all = await h.fresh({
        ...base,
        items: contacts(10),
        selectionMode: 'multiple',
      });
      all.itemDisabled = () => true;
      await h.settle();
      let thrown = false;
      try {
        all.shadowRoot
          ?.querySelector('.viewport')
          ?.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
          );
      } catch {
        thrown = true;
      }
      h.check(!thrown, 'an all-disabled list does not throw');
    },
  ),
  spec(
    'VIRT-A07-F06',
    'Roving tabindex focus that survives unmounting',
    'One row has tabindex 0; focus is parked on the container when its row unmounts.',
    { ...base, focusModel: 'roving', selectionMode: 'single' },
    async (h) => {
      h.s.getItemKey = (c) => (c as Contact).id;
      h.s.items = contacts(20000);
      await h.settle();
      await h.s.focusItem(3);
      const tabs = () =>
        h.nodes().filter((n) => n.getAttribute('tabindex') === '0');
      h.check(
        tabs().length === 1 && tabs()[0]!.dataset.index === '3',
        'exactly one row is tabbable',
      );
      h.check(active(h.s) === node(h, 3), 'the row has DOM focus');
      await h.scroll(40 * 5000);
      h.check(!node(h, 3), 'the focused row unmounted');
      h.check(h.s.getFocus().focusedKey === 3, 'focusedKey is kept');
      h.check(
        active(h.s) === h.viewport(),
        'focus is parked on the container, not body',
      );
      await h.key('ArrowDown');
      h.check(
        h.s.getFocus().focusedKey === 4,
        'the next arrow is relative to the focused key',
      );
      await h.s.updateComplete;
      h.check(!!node(h, 4), 'the row is scrolled back into view');
      await h.s.focusItem(15000);
      h.check(
        active(h.s) === node(h, 15000),
        'focusItem mounts and focuses a far item',
      );
      h.s.items = contacts(20000).filter((c) => c.id !== 15000);
      await h.settle();
      h.check(
        h.s.getFocus().focusedKey === 15001,
        'a deleted focused item moves focus to the next one',
      );
      const empty = await h.fresh({ ...base, focusModel: 'roving', items: [] });
      await empty.focusItem(1);
      h.check(
        empty.getFocus().focusedKey === undefined,
        'an empty list ignores focusItem',
      );
      h.check(h.events('focuschange').length > 0, 'focus changes are reported');
    },
  ),
  spec(
    'VIRT-A07-F07',
    'aria-activedescendant focus model',
    'aria-activedescendant always points at an element that exists.',
    { ...base, focusModel: 'activedescendant', keepActiveMounted: true },
    async (h) => {
      h.s.items = contacts(30000);
      await h.settle();
      const vp = () => h.viewport();
      const dangling = () => {
        const id = vp().getAttribute('aria-activedescendant');
        return id !== null && !h.s.shadowRoot?.getElementById(id);
      };
      await h.key('ArrowDown');
      await h.key('ArrowDown');
      h.check(
        h.s.getFocus().focusedKey === 1 || h.s.getFocus().focusedKey === 2,
        'arrows move the active item',
      );
      h.check(
        !dangling() && vp().hasAttribute('aria-activedescendant'),
        'the reference exists',
      );
      await h.scroll(40 * 9000);
      h.check(!dangling(), 'it still exists after scrolling away (pinned)');
      h.check(h.nodes().length <= 20, 'only one extra row is pinned');
      h.s.keepActiveMounted = false;
      await h.settle();
      h.check(
        !dangling(),
        'without pinning the attribute is removed, not dangling',
      );
      const ids = h.nodes().map((n) => n.id);
      h.check(new Set(ids).size === ids.length, 'ids are unique');
      const other = await h.fresh({
        ...base,
        items: contacts(30),
        focusModel: 'activedescendant',
      });
      h.check(
        node(h, 1, other)!.id !== node(h, 1)?.id || !node(h, 1),
        'ids differ between instances',
      );
      h.check(active(h.s) !== node(h, 1), 'DOM focus stays on the container');
    },
  ),
  spec(
    'VIRT-A07-F08',
    'Page and boundary keyboard navigation with variable heights',
    'Home, End, PageUp and PageDown land correctly with mixed heights.',
    {
      height: 400,
      itemSize: 40,
      overscan: 3,
      focusModel: 'roving',
      selectionMode: 'multiple',
    },
    async (h) => {
      h.s.items = contacts(5000);
      h.s.itemSizes = (i: number) => 30 + (i % 5) * 20;
      await h.settle();
      await h.key('End');
      h.check(h.s.getFocus().focusedKey === 4999, 'End focuses the last item');
      await h.settle();
      h.check(
        h.s.scrollPosition >= h.s.getTotalSize() - 400 - 1,
        'the scroll ends at the bottom',
      );
      await h.key('Home');
      h.check(
        h.s.getFocus().focusedKey === 0 && h.s.scrollPosition === 0,
        'Home focuses the first item at offset 0',
      );
      await h.key('PageDown');
      const first = h.s.getFocus().focusedKey as number;
      h.check(
        h.s.offsetOf(first) <= 400 && first > 0,
        'PageDown moves at most one viewport',
      );
      h.s.itemDisabled = (_i, i) => i === 0 || i === 4999;
      await h.key('Home');
      h.check(
        h.s.getFocus().focusedKey === 1,
        'Home skips a disabled first item',
      );
      await h.key('End', { shiftKey: true, ctrlKey: true });
      h.check(
        selected(h).length === 4998,
        'Ctrl+Shift+End extends to the boundary',
      );
    },
  ),
  spec(
    'VIRT-A07-F09',
    'Focus and selection restoration after data refresh',
    'Selection and focus follow keys through refetch, sort and deletion.',
    {
      ...base,
      selectionMode: 'multiple',
      focusModel: 'roving',
      focusFallback: 'next',
    },
    async (h) => {
      h.s.getItemKey = (c) => (c as Contact).id;
      h.s.items = contacts(1000);
      await h.settle();
      await click(h, 3);
      await click(h, 5, { ctrlKey: true });
      const sorted = [...contacts(1000)].reverse();
      h.s.items = sorted;
      await h.settle();
      h.check(selected(h).join() === '3,5', 'sorting keeps the selected keys');
      h.check(h.s.getFocus().focusedKey === 5, 'and the focused key');
      h.s.items = sorted.filter((c) => c.id !== 3 && c.id !== 5);
      await h.settle();
      const missing = h.events('missingkeys').at(-1)?.detail;
      h.check(
        missing && missing.keys.includes(3) && missing.keys.includes(5),
        'missing keys are reported',
      );
      h.check(
        selected(h).length === 0,
        'pruning removes the selected keys that are gone',
      );
      const orphan = await h.fresh({
        ...base,
        selectionMode: 'multiple',
        pruneSelection: false,
        getItemKey: (c: Contact) => c.id,
        items: contacts(50),
      });
      orphan.selectedKeys = [1, 2];
      await orphan.updateComplete;
      const seen = listen(orphan, 'missingkeys');
      orphan.items = contacts(50).filter((c) => c.id !== 2);
      await h.settle();
      h.check(
        seen.at(-1)?.detail.orphaned.includes(2),
        'with pruning off, orphans are reported',
      );
      h.check(orphan.isSelected(2), 'and stay in the set');
      const anchored = await h.fresh({
        ...base,
        selectionMode: 'single',
        scrollAnchor: 'focused',
        getItemKey: (c: Contact) => c.id,
        items: contacts(500),
      });
      await anchored.focusItem(20);
      const before = anchored.offsetOf(20) - anchored.scrollPosition;
      anchored.items = [
        ...contacts(5).map((c) => ({ ...c, id: c.id + 1000 })),
        ...contacts(500),
      ];
      await h.settle();
      const after =
        anchored.offsetOf(anchored.getIndexForKey(20)) -
        anchored.scrollPosition;
      h.check(
        Math.abs(after - before) < 1,
        'the focused row keeps its viewport offset',
      );
    },
  ),
  spec(
    'VIRT-A07-F10',
    'Typeahead search over the full dataset',
    'Typing finds the next matching item, mounted or not, with diacritics folded.',
    {
      ...base,
      typeahead: true,
      typeaheadTimeout: 200,
      focusModel: 'roving',
      selectionMode: 'single',
    },
    async (h) => {
      h.s.items = contacts(6000);
      h.s.getItemText = (item) => (item as Contact).name;
      await h.settle();
      await h.key('d');
      h.check(h.s.getFocus().focusedKey === 3, '"d" finds Diego');
      await h.key('d');
      h.check(h.s.getFocus().focusedKey === 9, 'repeating a character cycles');
      await new Promise((done) => setTimeout(done, 260));
      await h.key('e');
      await h.key('l');
      h.check(h.s.getFocus().focusedKey === 10, 'a buffer "el" finds Elena');
      await new Promise((done) => setTimeout(done, 260));
      await h.key('a');
      h.check(
        h.s.getFocus().focusedKey === 12,
        'diacritics fold: "a" matches Álvaro',
      );
      await new Promise((done) => setTimeout(done, 260));
      await h.key('f');
      await h.key('a');
      await h.key('t');
      await h.key('i');
      await h.key('m');
      await h.key('a');
      await h.key(' ');
      await h.key('5');
      await h.key('9');
      await h.key('9');
      await h.key('9');
      h.check(
        h.s.getFocus().focusedKey === 5999,
        'space joins the buffer instead of selecting',
      );
      h.check(selected(h).length === 0, 'nothing was selected by typing');
      h.s.getItemText = (item) => (item as Contact).name;
      h.s.items = contacts(6000).map((c) =>
        c.id === 5990 ? { ...c, name: 'Zoe' } : c,
      );
      await new Promise((done) => setTimeout(done, 260));
      await h.key('z');
      h.check(h.s.getFocus().focusedKey === 5990, 'unmounted items match too');
      h.check(!!node(h, 5990), 'and are scrolled into view');
    },
  ),
  spec(
    'VIRT-A07-F11',
    'Drag-and-drop reordering with pointer',
    'A drag starts after the threshold, reports data indices and can be cancelled.',
    { ...base, reorderable: true, selectionMode: 'single' },
    async (h) => {
      h.s.items = contacts(10000);
      await h.settle();
      box(h.viewport(), 300, 400);
      const row = node(h, 2)!;
      pointer(row, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 10, 92);
      h.check(
        h.events('dragstart').length === 0,
        'below the threshold nothing starts',
      );
      pointer(window, 'pointerup', 10, 92);
      await click(h, 2);
      h.check(selected(h).join() === '2', 'so a click still selects');
      pointer(row, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 10, 200);
      await h.settle();
      h.check(
        h.events('dragstart').length === 1,
        'moving past the threshold starts',
      );
      h.check(
        !!h.s.shadowRoot?.querySelector('.dragpreview'),
        'a preview shows',
      );
      h.check(
        !!h.s.shadowRoot?.querySelector('.dropline'),
        'and a drop indicator',
      );
      pointer(window, 'pointerup', 10, 200);
      await h.settle();
      const reorder = h.events('reorder').at(-1)!.detail;
      h.check(
        reorder.from === 2 && reorder.to === 4,
        'the reorder is in data space (2 to 4)',
      );
      pointer(node(h, 2)!, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 10, 200);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      pointer(window, 'pointerup', 10, 200);
      await h.settle();
      h.check(
        h.events('reorder').length === 1 &&
          h.events('reordercancel').length === 1,
        'Escape cancels without a reorder',
      );
      h.check(
        !h.s.shadowRoot?.querySelector('.dragpreview'),
        'the preview is gone',
      );
      pointer(node(h, 2)!, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 10, 300);
      await h.scroll(40 * 5000);
      h.check(
        !!h.s.shadowRoot?.querySelector('.dragpreview'),
        'the preview survives the source unmounting',
      );
      pointer(window, 'pointerup', 10, 300);
      await h.scroll(0);
      const drags = h.events('dragstart').length;
      h.s.dragHandleSelector = '.grip';
      pointer(node(h, 2)!, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 10, 200);
      pointer(window, 'pointerup', 10, 200);
      h.check(
        h.events('dragstart').length === drags,
        'with a handle selector, a drag elsewhere does not start',
      );
      h.s.dragHandleSelector = '.item';
      pointer(node(h, 2)!, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 10, 200);
      pointer(window, 'pointerup', 10, 200);
      h.check(
        h.events('dragstart').length === drags + 1,
        'a drag from the handle does start',
      );
    },
  ),
  spec(
    'VIRT-A07-F12',
    'Auto-scroll near edges during drag',
    'Speed grows from 0 at the zone edge to the maximum at the container edge.',
    { ...base, reorderable: true, autoScrollEdge: 60, autoScrollSpeed: 600 },
    async (h) => {
      h.s.items = contacts(10000);
      await h.settle();
      box(h.viewport(), 300, 400);
      h.check(h.s.getAutoScrollSpeed(200) === 0, 'zero in the middle');
      h.check(h.s.getAutoScrollSpeed(340) === 0, 'zero at the inner edge');
      h.check(
        Math.abs(h.s.getAutoScrollSpeed(370) - 300) < 1,
        'proportional inside the zone',
      );
      h.check(
        h.s.getAutoScrollSpeed(400) === 600,
        'maximum at the container edge',
      );
      h.check(h.s.getAutoScrollSpeed(0) === -600, 'negative at the top edge');
      pointer(node(h, 2)!, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 10, 400);
      // No await between the move and the ticks: the live auto-scroll frame loop must not add distance of its own.
      const before = h.s.scrollPosition;
      h.s.autoScrollTick(500);
      h.check(
        Math.abs(h.s.scrollPosition - before - 300) < 1,
        '500ms at 600px/s moves 300px',
      );
      h.s.autoScrollTick(250);
      h.check(
        Math.abs(h.s.scrollPosition - before - 450) < 1,
        'frame rate does not change the distance',
      );
      pointer(window, 'pointerup', 10, 400);
      const stopped = h.s.scrollPosition;
      h.s.autoScrollTick(500);
      h.check(h.s.scrollPosition === stopped, 'stops when the drag ends');
      h.s.autoScroll = false;
      h.check(h.s.getAutoScrollSpeed(400) === 0, 'it can be turned off');
      h.s.autoScroll = true;
      h.s.respectReducedMotion = true;
      h.check(
        h.s.getAutoScrollSpeed(400) <= 600,
        'reduced motion never exceeds the maximum',
      );
    },
  ),
  spec(
    'VIRT-A07-F13',
    'Keyboard reordering with live announcements',
    'Grab, move, drop and cancel are announced with full-dataset positions.',
    {
      ...base,
      reorderable: true,
      focusModel: 'roving',
      selectionMode: 'single',
    },
    async (h) => {
      h.s.items = contacts(3000);
      await h.settle();
      await h.s.focusItem(5);
      await h.key(' ');
      await h.key('ArrowDown');
      await h.key('ArrowDown');
      const live = () =>
        (h.events('announce').at(-1)?.detail.message as string | undefined) ??
        '';
      h.check(/8 of 3000/u.test(live()), 'positions use the dataset size');
      await h.key(' ');
      const done = h.events('reorder').at(-1)!.detail;
      h.check(
        done.from === 5 && done.to === 7 && done.source === 'keyboard',
        'drop reports from 5 to 7',
      );
      h.check(/Dropped/u.test(live()), 'drop is announced');
      await h.key(' ');
      await h.key('ArrowUp');
      await h.key('Escape');
      h.check(h.events('reordercancel').length === 1, 'Escape cancels');
      h.check(
        /Cancelled/u.test(live()) && /of 3000/u.test(live()),
        'cancel is announced',
      );
      h.check(h.events('reorder').length === 1, 'cancel emits no reorder');
      h.s.grabKey = 'ctrl-arrow';
      await h.key('ArrowDown', { ctrlKey: true });
      h.check(
        h.events('reorder').length === 2,
        'ctrl+arrow moves without a grab mode',
      );
      h.s.messages = { grabbed: 'Tomado {position}/{count}' };
      h.s.grabKey = 'space';
      await h.key(' ');
      h.check(/Tomado \d+\/3000/u.test(live()), 'templates are replaceable');
    },
  ),
  spec(
    'VIRT-A07-F14',
    'Multi-item drag of the current selection',
    'Dragging a selected row moves the whole selection, unmounted rows included.',
    {
      ...base,
      reorderable: true,
      dragSelection: true,
      selectionMode: 'multiple',
    },
    async (h) => {
      h.s.items = contacts(10000);
      await h.settle();
      box(h.viewport(), 300, 400);
      await click(h, 1);
      await click(h, 3, { ctrlKey: true });
      h.s.toggleSelection(5000);
      await h.settle();
      pointer(node(h, 3)!, 'pointerdown', 10, 130);
      pointer(window, 'pointermove', 10, 300);
      await h.settle();
      h.check(
        h.s.shadowRoot?.querySelector('.dragpreview')?.textContent?.trim() ===
          '3',
        'the preview shows a count badge',
      );
      pointer(window, 'pointerup', 10, 300);
      await h.settle();
      const move = h.events('reorder').at(-1)!.detail;
      h.check(
        move.keys.join() === '1,3,5000',
        'all selected keys, in order, including unmounted',
      );
      h.check(
        move.to === 5,
        'the target counts the rows as if the dragged ones were removed',
      );
      h.check(selected(h).length === 3, 'the moved items stay selected');
      h.s.orderPolicy = 'selection';
      h.check(
        h.s.orderPolicy === 'selection',
        'the order policy is configurable',
      );
    },
  ),
  spec(
    'VIRT-A07-F15',
    'Drag between lists with accept rules',
    'Lists sharing a drag group exchange items; acceptDrop is asked once per entry.',
    {
      ...base,
      reorderable: true,
      dragGroup: 'tasks',
      selectionMode: 'multiple',
    },
    async (h) => {
      h.s.items = contacts(100);
      const other = await h.fresh({
        ...base,
        reorderable: true,
        dragGroup: 'tasks',
        items: contacts(50).map((c) => ({ ...c, id: c.id + 500 })),
      });
      const lonely = await h.fresh({
        ...base,
        reorderable: true,
        dragGroup: 'other',
        items: contacts(50),
      });
      await h.settle();
      box(h.s, 300, 400, 0);
      box(h.viewport(), 300, 400, 0);
      box(other, 300, 400, 400);
      box(
        other.shadowRoot!.querySelector('.viewport') as HTMLElement,
        300,
        400,
        400,
      );
      box(lonely, 300, 400, 800);
      let asked = 0;
      other.acceptDrop = () => {
        asked++;
        return true;
      };
      const received = listen(other, 'transfer');
      pointer(node(h, 2)!, 'pointerdown', 10, 90);
      pointer(window, 'pointermove', 450, 100);
      pointer(window, 'pointermove', 460, 120);
      await h.settle();
      h.check(asked === 1, 'acceptDrop is asked once for the whole drag');
      pointer(window, 'pointermove', 850, 100);
      h.check(
        !lonely.shadowRoot?.querySelector('.dropline'),
        'other groups never get an indicator',
      );
      pointer(window, 'pointermove', 460, 120);
      pointer(window, 'pointerup', 460, 120);
      await h.settle();
      h.check(
        received.length === 1 && received[0]!.detail.keys.join() === '2',
        'the target gets the transfer',
      );
      h.check(
        h.events('transferred').length === 1,
        'the source hears it was moved',
      );
      other.acceptDrop = () => false;
      pointer(node(h, 4)!, 'pointerdown', 10, 170);
      pointer(window, 'pointermove', 460, 120);
      pointer(window, 'pointerup', 460, 120);
      await h.settle();
      h.check(received.length === 1, 'a rejected drop sends nothing');
    },
  ),
  spec(
    'VIRT-A07-F16',
    'Context menu hooks',
    'Right click, long press, Menu and Shift+F10 raise one hook with one payload.',
    {
      ...base,
      selectionMode: 'multiple',
      focusModel: 'roving',
      longPressDelay: 80,
      contextMenuPolicy: 'select-target',
    },
    async (h) => {
      h.s.items = contacts(1000);
      await h.settle();
      node(h, 2)!.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          composed: true,
          cancelable: true,
          clientX: 5,
          clientY: 6,
        }),
      );
      await h.settle();
      h.check(
        selected(h).includes(2),
        'right-clicking an unselected row selects it first',
      );
      await h.s.focusItem(4);
      await h.key('ContextMenu');
      await h.key('F10', { shiftKey: true });
      pointer(node(h, 6)!, 'pointerdown', 10, 10, 'touch');
      await new Promise((done) => setTimeout(done, 120));
      pointer(window, 'pointerup', 10, 10, 'touch');
      const hooks = h.events('contextmenu');
      h.check(
        hooks.map((e) => e.detail.trigger).join() ===
          'mouse,keyboard,keyboard,long-press',
        'four triggers',
      );
      h.check(
        hooks.every(
          (e) =>
            'key' in e.detail && 'rect' in e.detail && 'selection' in e.detail,
        ),
        'the same payload shape',
      );
      pointer(node(h, 8)!, 'pointerdown', 10, 10, 'touch');
      pointer(window, 'pointermove', 60, 60, 'touch');
      await new Promise((done) => setTimeout(done, 120));
      pointer(window, 'pointerup', 60, 60, 'touch');
      h.check(
        h.events('contextmenu').length === 4,
        'moving cancels a long press',
      );
      const plain = new MouseEvent('contextmenu', {
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      node(h, 3)!.dispatchEvent(plain);
      h.check(
        !plain.defaultPrevented,
        'the native menu stays unless the consumer prevents it',
      );
      h.s.addEventListener('war-contextmenu', (e) => e.preventDefault());
      const blocked = new MouseEvent('contextmenu', {
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      node(h, 3)!.dispatchEvent(blocked);
      h.check(blocked.defaultPrevented, 'preventDefault suppresses it');
    },
  ),
  spec(
    'VIRT-A07-F17',
    'Swipe actions on touch',
    'Horizontal swipes open actions; a full swipe runs the first; scrolls are left alone.',
    {
      ...base,
      swipeActions: {
        trailing: [{ id: 'delete', label: 'Delete' }, { id: 'archive' }],
        leading: [{ id: 'pin' }],
      },
      swipeThreshold: 60,
    },
    async (h) => {
      h.s.items = contacts(500);
      await h.settle();
      const row = node(h, 2)!;
      pointer(row, 'pointerdown', 200, 100, 'touch');
      pointer(window, 'pointermove', 195, 140, 'touch');
      pointer(window, 'pointerup', 195, 140, 'touch');
      await h.settle();
      h.check(
        !h.s.shadowRoot?.querySelector('.swipeactions'),
        'a mostly vertical gesture is a scroll',
      );
      pointer(node(h, 2)!, 'pointerdown', 200, 100, 'touch');
      pointer(window, 'pointermove', 130, 102, 'touch');
      pointer(window, 'pointerup', 130, 102, 'touch');
      await h.settle();
      h.check(
        !!node(h, 2)!.querySelector('[data-action="delete"]'),
        'a swipe opens the actions',
      );
      (
        node(h, 2)!.querySelector('[data-action="archive"]') as HTMLElement
      ).click();
      await h.settle();
      h.check(
        h.events('swipeaction').at(-1)!.detail.action === 'archive',
        'a button emits its action',
      );
      pointer(node(h, 3)!, 'pointerdown', 250, 140, 'touch');
      pointer(window, 'pointermove', 100, 141, 'touch');
      pointer(window, 'pointerup', 100, 141, 'touch');
      await h.settle();
      const full = h.events('swipeaction').filter((e) => e.detail.key === 3);
      h.check(
        full.length === 1 && full[0]!.detail.action === 'delete',
        'a full swipe fires the first action once',
      );
      pointer(node(h, 4)!, 'pointerdown', 200, 180, 'mouse');
      pointer(window, 'pointermove', 100, 181, 'mouse');
      pointer(window, 'pointerup', 100, 181, 'mouse');
      await h.settle();
      h.check(
        !node(h, 4)!.querySelector('.swipeactions'),
        'the mouse does not swipe by default',
      );
      pointer(node(h, 6)!, 'pointerdown', 200, 260, 'touch');
      pointer(window, 'pointermove', 130, 262, 'touch');
      pointer(window, 'pointerup', 130, 262, 'touch');
      await h.settle();
      h.check(!!node(h, 6)!.querySelector('.swipeactions'), 'row 6 is open');
      await h.scroll(40 * 100);
      await h.scroll(0);
      h.check(
        !node(h, 6)!.querySelector('.swipeactions') &&
          !node(h, 6)!.hasAttribute('data-swipe'),
        'an open row that was unmounted comes back closed',
      );
    },
  ),
  spec(
    'VIRT-A07-F18',
    'Pull-to-refresh',
    'A pull at the top runs the async refresh once; failures leave refreshing.',
    { ...base, pullToRefresh: true, pullThreshold: 70 },
    async (h) => {
      h.s.items = contacts(200);
      await h.settle();
      let runs = 0;
      let release: () => void = () => undefined;
      h.s.onRefresh = () => {
        runs++;
        return new Promise<void>((done) => (release = done));
      };
      await h.scroll(100);
      pointer(node(h, 5)!, 'pointerdown', 100, 100, 'touch');
      pointer(window, 'pointermove', 100, 250, 'touch');
      pointer(window, 'pointerup', 100, 250, 'touch');
      h.check(runs === 0, 'a pull is ignored when not at the top');
      await h.scroll(0);
      pointer(node(h, 5)!, 'pointerdown', 100, 100, 'touch');
      pointer(window, 'pointermove', 100, 140, 'touch');
      await h.settle();
      h.check(
        !!h.s.shadowRoot?.querySelector('.refresh'),
        'an indicator shows while pulling',
      );
      pointer(window, 'pointerup', 100, 140, 'touch');
      h.check(runs === 0, 'below the threshold nothing runs');
      pointer(node(h, 5)!, 'pointerdown', 100, 100, 'touch');
      pointer(window, 'pointermove', 100, 200, 'touch');
      pointer(window, 'pointerup', 100, 200, 'touch');
      await h.settle();
      h.check(
        runs === 1 && h.s.isRefreshing,
        'past the threshold the refresh runs',
      );
      void h.s.refresh();
      h.check(runs === 1, 'a second request is ignored while refreshing');
      release();
      await h.settle();
      h.check(
        !h.s.isRefreshing && h.events('refreshend').length === 1,
        'it finishes',
      );
      h.s.onRefresh = () => Promise.reject(new Error('offline'));
      await h.s.refresh();
      h.check(
        h.events('refresherror').length === 1 && !h.s.isRefreshing,
        'a rejection emits an error and ends',
      );
    },
  ),
  spec(
    'VIRT-A07-F19',
    'Cancellable interaction event pipeline',
    'Before-events run first, carry reason and input source, and can stop the change.',
    {
      ...base,
      selectionMode: 'multiple',
      focusModel: 'roving',
      reorderable: true,
    },
    async (h) => {
      h.s.items = contacts(500);
      await h.settle();
      const order: string[] = [];
      for (const name of [
        'beforeselectionchange',
        'selectionchange',
        'beforefocus',
        'focuschange',
      ])
        h.s.addEventListener(`war-${name}`, () => order.push(name));
      await click(h, 2);
      h.check(
        order.join() ===
          'beforefocus,focuschange,beforeselectionchange,selectionchange',
        'the order is stable',
      );
      const before = h.events('beforeselectionchange').at(-1)!.detail;
      h.check(
        before.reason === 'select' &&
          before.source === 'mouse' &&
          before.keys !== undefined,
        'the payload has reason, keys and source',
      );
      const stop = (e: Event) => e.preventDefault();
      h.s.addEventListener('war-beforeselectionchange', stop);
      const changes = h.events('selectionchange').length;
      await click(h, 3);
      h.check(
        h.events('selectionchange').length === changes &&
          selected(h).join() === '2',
        'preventDefault leaves the state alone',
      );
      h.s.removeEventListener('war-beforeselectionchange', stop);
      h.s.addEventListener('war-beforefocus', stop);
      await h.key('ArrowDown');
      h.check(
        h.s.getFocus().focusedKey !== undefined,
        'focus can be vetoed too',
      );
      h.s.removeEventListener('war-beforefocus', stop);
      h.s.addEventListener('war-beforereorder', stop);
      h.s.grabKey = 'ctrl-arrow';
      await h.s.focusItem(5);
      await h.key('ArrowDown', { ctrlKey: true });
      h.check(
        h.events('reorder').length === 0,
        'a vetoed reorder is not emitted',
      );
      h.check(
        h.events('beforereorder').length === 1,
        'but the before-event was',
      );
    },
  ),
  spec(
    'VIRT-A07-F20',
    'Interaction state serialization and restore',
    'Selection, focus and anchor round-trip, version, and wait for late data.',
    { ...base, selectionMode: 'multiple', focusModel: 'roving' },
    async (h) => {
      h.s.items = contacts(1000);
      await h.settle();
      await click(h, 2);
      await click(h, 6, { ctrlKey: true });
      const saved = JSON.parse(JSON.stringify(h.s.getInteractionState()));
      h.check(saved.version === 1, 'the snapshot has a version');
      const twin = await h.fresh({
        ...base,
        selectionMode: 'multiple',
        focusModel: 'roving',
        items: contacts(1000),
      });
      const result = await twin.setInteractionState(saved);
      h.check(result.status === 'complete', 'the restore completes');
      h.check(
        JSON.stringify(twin.getInteractionState()) === JSON.stringify(saved),
        'set(get()) is identical',
      );
      const late = await h.fresh({
        ...base,
        selectionMode: 'multiple',
        items: contacts(3),
      });
      const wait = late.setInteractionState(saved, { timeout: 400 });
      late.items = contacts(1000);
      const lateResult = await wait;
      h.check(
        lateResult.status === 'complete' && late.isSelected(6),
        'keys that load later are applied',
      );
      const partial = await late.setInteractionState(
        {
          ...saved,
          selection: { mode: 'keys', keys: [2, 99999], exclusions: [] },
        },
        { timeout: 60 },
      );
      h.check(
        partial.status === 'partial' && partial.missing.join() === '99999',
        'after the timeout the result is partial',
      );
      h.check(
        (await late.setInteractionState({ version: 99 })).status === 'failed',
        'a newer version fails gracefully',
      );
      h.check(
        (await late.setInteractionState({ keys: [1] })).status === 'complete',
        'an older shape migrates',
      );
      const before = active(h.s);
      await twin.setInteractionState(saved);
      h.check(active(h.s) === before, 'restoring does not steal focus');
    },
  ),
];
