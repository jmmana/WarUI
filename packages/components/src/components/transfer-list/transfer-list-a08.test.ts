import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll as all,
  transferListButton as button,
  transferListKey as press,
  transferListLabels as labels,
  transferListMake as make,
  transferListPart as part,
  transferListRecord as record,
  transferListRow as row,
  transferListObjects as objects,
  transferListWords as words,
} from './transfer-test-kit.js';
import { WarTransferList } from './war-transfer-list.js';
import { transferFormat, transferListMessages } from './transfer-messages.js';
import { transferA11yMatrix } from './transfer-a11y.js';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});
const css = (): string =>
  (WarTransferList as unknown as { styles: Array<{ cssText: string }> }).styles
    .map((s) => s.cssText)
    .join('\n');
const tabbable = (el: Element, side: string) =>
  all(el, `[data-side="${side}"] .item[tabindex="0"]`);
const active = (el: Element) =>
  el.shadowRoot?.activeElement as HTMLElement | null;
const focusRow = (el: Element, side: string, label: string) => {
  const r = row(el, side, label);
  r?.focus();
  return r as HTMLElement;
};

test('TRAN-A08-F01 lists are listboxes of options with a boolean aria-selected', async () => {
  const el = await make({ selectionMode: 'multiple' }, words);
  for (const side of ['source', 'target']) {
    const list = part(el, `[data-side="${side}"] .list`);
    expect(list?.getAttribute('role')).toBe('listbox');
    expect(list?.getAttribute('aria-multiselectable')).toBe('true');
  }
  const opts = all(el, '.item');
  expect(opts.length).toBe(5);
  for (const o of opts) {
    expect(o.getAttribute('role')).toBe('option');
    expect(['true', 'false']).toContain(o.getAttribute('aria-selected'));
  }
  const single = await make({ selectionMode: 'single' }, words);
  expect(part(single, '.list')?.getAttribute('aria-multiselectable')).toBe(
    'false',
  );
});

test('TRAN-A08-F02 lists and transfer buttons have unique accessible names', async () => {
  const el = await make({ showMoveAll: true, defaultValue: ['read'] }, words);
  for (const l of all(el, '.list')) {
    const ref = l.getAttribute('aria-labelledby');
    const name =
      l.getAttribute('aria-label') ??
      el.shadowRoot?.getElementById(ref ?? '')?.textContent;
    expect(name?.trim()).toBeTruthy();
  }
  const names = all(el, '[data-button]').map((b) =>
    b.getAttribute('aria-label'),
  );
  expect(names).toHaveLength(4);
  expect(new Set(names).size).toBe(4);
  el.sourceLabel = 'Pool of permissions';
  el.targetLabel = 'Granted';
  el.buttonLabelTemplate = (c) => `${c.label}!`;
  await el.updateComplete;
  expect(
    part(el, '[data-side="source"] .list')?.getAttribute('aria-label'),
  ).toBe('Pool of permissions');
  expect(
    part(el, '[data-side="source"] .list')?.hasAttribute('aria-labelledby'),
  ).toBe(false);
  expect(button(el, 'moveToTarget')?.getAttribute('aria-label')).toMatch(/!$/);
});

test('TRAN-A08-F03 each list keeps one tab stop and focus can be placed', async () => {
  const el = await make(
    {
      showMoveAll: true,
      defaultValue: ['read'],
      defaultSelectedKeys: { source: ['share'], target: ['read'] },
    },
    words,
  );
  expect(tabbable(el, 'source')).toHaveLength(1);
  expect(tabbable(el, 'target')).toHaveLength(1);
  expect(
    all(el, '.item[tabindex="0"], [data-button]:not([disabled])'),
  ).toHaveLength(6);
  el.initialFocus = 'selected';
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('share');
  const moves = record(el, 'war-focuschange');
  expect(el.focusItem('source', 'audit')).toBe(true);
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('audit');
  expect(moves.length).toBeGreaterThan(0);
  expect(el.focusItem('source', 'nope')).toBe(false);
});

test('TRAN-A08-F04 arrows, Home, End, paging and wrapping skip disabled items', async () => {
  const el = await make({ selectionMode: 'multiple' }, objects);
  const a = focusRow(el, 'source', 'Alpha');
  await press(el, a, 'ArrowDown');
  await el.updateComplete;
  await press(el, row(el, 'source', 'Beta'), 'ArrowDown');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('Delta');
  await press(el, row(el, 'source', 'Delta'), 'End');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('Epsilon');
  await press(el, row(el, 'source', 'Epsilon'), 'Home');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('Alpha');
  await press(el, row(el, 'source', 'Alpha'), 'ArrowUp');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('Alpha');
  el.wrapFocus = true;
  await press(el, row(el, 'source', 'Alpha'), 'ArrowUp');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('Epsilon');
  el.navPageSize = 2;
  await press(el, row(el, 'source', 'Epsilon'), 'Home');
  await press(el, row(el, 'source', 'Alpha'), 'PageDown');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('Delta');
  el.selectionFollowsFocus = true;
  await press(el, row(el, 'source', 'Delta'), 'ArrowUp');
  await el.updateComplete;
  expect(el.getSelection('source')).toEqual(['b']);
});

test('TRAN-A08-F05 Space, Shift+Arrow and selectRange build the selection', async () => {
  const el = await make({ selectionMode: 'multiple' }, words);
  await press(el, focusRow(el, 'source', 'read'), ' ');
  expect(row(el, 'source', 'read')?.getAttribute('aria-selected')).toBe('true');
  await press(el, row(el, 'source', 'read'), ' ');
  expect(row(el, 'source', 'read')?.getAttribute('aria-selected')).toBe(
    'false',
  );
  await press(el, row(el, 'source', 'read'), 'ArrowDown', { shiftKey: true });
  await press(el, row(el, 'source', 'write'), 'ArrowDown', { shiftKey: true });
  expect(el.getSelection('source')).toEqual(['read', 'write', 'delete']);
  expect(el.selectRange('source', 'share', 'audit')).toEqual([
    'share',
    'audit',
  ]);
  el.clearSelection('source');
  expect(el.getSelection('source')).toEqual([]);
  el.selectAll('source');
  expect(el.getSelection('source')).toHaveLength(5);
});

test('TRAN-A08-F06 type-ahead concatenates within the timeout and then resets', async () => {
  vi.useFakeTimers();
  const el = await make({ typeAheadTimeout: 500 }, [
    'apple',
    'apricot',
    'banana',
    'blueberry',
  ]);
  const r = focusRow(el, 'source', 'apple');
  await press(el, r, 'b');
  await press(el, r, 'l');
  expect(el.getTypeAheadBuffer()).toBe('bl');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('blueberry');
  vi.advanceTimersByTime(600);
  expect(el.getTypeAheadBuffer()).toBe('');
  el.typeAheadMatcher = (text, buf) => text.includes(buf);
  el.itemTextValue = (item) => `${String(item)}!`;
  await press(el, row(el, 'source', 'blueberry'), 'n');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('banana');
  el.typeAhead = false;
  await press(el, row(el, 'source', 'banana'), 'a');
  expect(el.getTypeAheadBuffer()).toBe('n');
});

test('TRAN-A08-F07 Enter and Alt+Arrow transfer from the keyboard, flipped in RTL', async () => {
  const el = await make(
    { selectionMode: 'multiple', transferOnEnter: true },
    words,
  );
  await el.updateComplete;
  await press(el, focusRow(el, 'source', 'read'), 'Enter');
  await Promise.resolve();
  expect(el.getValue()).toEqual(['read']);
  await press(el, focusRow(el, 'source', 'write'), 'ArrowRight', {
    altKey: true,
  });
  await Promise.resolve();
  expect(el.getValue()).toEqual(['read', 'write']);
  await press(el, focusRow(el, 'target', 'write'), 'ArrowLeft', {
    altKey: true,
  });
  await Promise.resolve();
  expect(el.getValue()).toEqual(['read']);
  await press(el, row(el, 'source', 'delete'), 'ArrowRight', {
    altKey: true,
    shiftKey: true,
  });
  await Promise.resolve();
  expect(el.getValue()).toHaveLength(5);
  el.dir = 'rtl';
  await el.updateComplete;
  await press(el, row(el, 'target', 'read'), 'ArrowRight', { altKey: true });
  await Promise.resolve();
  expect(el.getValue()).toHaveLength(4);
  el.keyboardShortcuts = false;
  await press(el, row(el, 'target', 'write'), 'ArrowRight', { altKey: true });
  expect(el.getValue()).toHaveLength(4);
});

test('TRAN-A08-F08 focus stays inside the component after a transfer', async () => {
  const mode = async (
    m: WarTransferList['focusAfterTransfer'],
    label: string,
  ) => {
    const el = await make(
      {
        focusAfterTransfer: m,
        selectionMode: 'multiple',
        transferOnEnter: true,
      },
      words,
    );
    const r = focusRow(el, 'source', label);
    await press(el, r, ' ');
    await press(el, row(el, 'source', label), 'Enter');
    for (let n = 0; n < 8; n++) await Promise.resolve();
    await el.updateComplete;
    await el.updateComplete;
    return el;
  };
  const next = await mode('origin-next', 'write');
  expect(active(next)?.textContent).toContain('delete');
  const last = await mode('origin-next', 'audit');
  expect(active(last)?.textContent).toContain('share');
  const prev = await mode('origin-previous', 'write');
  expect(active(prev)?.textContent).toContain('read');
  const moved = await mode('moved', 'write');
  expect(active(moved)?.closest('[data-side="target"]')).not.toBeNull();
  const trig = await make(
    {
      focusAfterTransfer: 'trigger',
      defaultSelectedKeys: { source: ['read', 'write'] },
      showMoveAll: true,
    },
    words,
  );
  const btn = button(trig, 'moveAllToTarget') as HTMLButtonElement;
  btn.focus();
  btn.click();
  await Promise.resolve();
  await trig.updateComplete;
  await trig.updateComplete;
  expect(trig.shadowRoot?.contains(active(trig))).toBe(true);
});

test('TRAN-A08-F09 a persistent live region announces moves, counts and custom text', async () => {
  const el = await make(
    { announceCounts: true, announcementPoliteness: 'assertive' },
    words,
  );
  const live = part(el, '.live');
  expect(live).not.toBeNull();
  expect(live?.getAttribute('aria-live')).toBe('assertive');
  const heard = record(el, 'war-announce');
  await el.moveKeys(['read', 'write'], 'toTarget');
  await el.updateComplete;
  expect(live?.textContent).toMatch(/Moved 2 items to Selected/);
  expect(el.getAnnouncementLog().at(-1)).toContain('3 available');
  el.announce('Custom');
  await el.updateComplete;
  expect(part(el, '.live')).toBe(live);
  expect(live?.textContent?.trim()).toBe('Custom');
  expect(heard.at(-1)?.['text']).toBe('Custom');
  el.setSelection('source', ['share']);
  expect(el.getAnnouncementLog().at(-1)).toBe('1 item selected');
});

test('TRAN-A08-F10 focus ring tokens, thickness and focus-visible switch', async () => {
  const c = css();
  expect(c).toContain('--war-transfer-focus-ring-color');
  expect(c).toContain('--war-transfer-focus-ring-width, 3px');
  expect(c).toContain('--war-transfer-focus-ring-offset');
  expect(c).toContain(':focus-visible');
  const el = await make({}, words);
  expect(el.hasAttribute('focus-visible-only')).toBe(true);
  el.focusVisibleOnly = false;
  await el.updateComplete;
  expect(el.hasAttribute('focus-visible-only')).toBe(false);
  expect(c).toContain(':host(:not([focus-visible-only])) .item:focus');
});

test('TRAN-A08-F11 targets are at least 24px and 44px on coarse pointers', async () => {
  const c = css();
  expect(c).toMatch(/pointer:\s*coarse/);
  expect(c).toContain('44px');
  expect(c).toContain('--war-transfer-target-size, 24px');
  const el = await make({ density: 'compact' }, words);
  expect(el.style.getPropertyValue('--war-transfer-target-size')).toBe('24px');
  el.minTargetSize = 32;
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-transfer-target-size')).toBe('32px');
  expect(part(el, '.root')?.getAttribute('data-density')).toBe('compact');
});

test('TRAN-A08-F12 disabled options expose their reason and stay out of transfers', async () => {
  const el = await make({ selectionMode: 'multiple' }, objects);
  const gamma = row(el, 'source', 'Gamma') as HTMLElement;
  expect(gamma.getAttribute('aria-disabled')).toBe('true');
  const id = gamma.getAttribute('aria-describedby') ?? '';
  expect(el.shadowRoot?.getElementById(id)?.textContent).toBe('Archived');
  await el.moveKeys(['c', 'a'], 'toTarget');
  expect(el.getValue()).toEqual(['a']);
  expect(el.setSelection('source', ['c']).accepted).toEqual([]);
  const dis = await make(
    { disabled: true, focusableWhenDisabled: true },
    words,
  );
  const b = button(dis, 'moveToTarget') as HTMLButtonElement;
  expect(b.disabled).toBe(false);
  expect(b.getAttribute('aria-disabled')).toBe('true');
  b.click();
  await Promise.resolve();
  expect(dis.getValue()).toEqual([]);
  const plain = await make({ disabled: true }, words);
  expect((button(plain, 'moveToTarget') as HTMLButtonElement).disabled).toBe(
    true,
  );
});

test('TRAN-A08-F13 forced-colors and contrast styles keep selection and icons visible', async () => {
  const c = css();
  expect(c).toContain('forced-colors: active');
  expect(c).toMatch(/\[aria-selected='true'\][^}]*border-inline-start/);
  expect(c).toContain('--war-transfer-hc-border-width');
  expect(c).toMatch(/prefers-contrast:\s*more/);
  const el = await make({ prefersContrast: 'more' }, words);
  expect(el.getAttribute('prefers-contrast')).toBe('more');
  for (const b of all(el, '[data-button]'))
    expect(b.querySelector('img,[style]')).toBeNull();
});

test('TRAN-A08-F14 reduced motion follows the property and the system setting', async () => {
  const el = await make({ highlightMoved: true, animationDuration: 0 }, words);
  expect(el.getAttribute('reduced-motion')).toBe('system');
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('reduce'),
    media: q,
  }));
  expect(el.reducedMotionActive).toBe(true);
  el.reducedMotion = 'never';
  expect(el.reducedMotionActive).toBe(false);
  el.reducedMotion = 'always';
  await el.updateComplete;
  expect(el.getAttribute('reduced-motion')).toBe('always');
  expect(css()).toContain(":host([reduced-motion='always'])");
  const r = row(el, 'source', 'read') as HTMLElement;
  const spy = vi.fn();
  r.scrollIntoView = spy;
  r.focus();
  await el.moveKeys(['read'], 'toTarget');
  await el.updateComplete;
  expect(el.hasAttribute('reduced-motion')).toBe(true);
  await el.moveKeys(['write'], 'toTarget');
  await el.updateComplete;
  expect(part(el, '.item[data-moved]')).not.toBeNull();
});

test('TRAN-A08-F15 every drag has single-pointer equivalents with unique names', async () => {
  const el = await make(
    { itemMoveButton: true, doubleClickToMove: true, dragDrop: true },
    words,
  );
  const names = all(el, '.item-move').map((b) => b.getAttribute('aria-label'));
  expect(names).toHaveLength(5);
  expect(new Set(names).size).toBe(5);
  expect(el.getSinglePointerAlternatives()).toEqual(
    expect.arrayContaining(['buttons', 'doubleClick', 'itemMoveButton']),
  );
  (all(el, '.item-move')[0] as HTMLElement).click();
  await Promise.resolve();
  expect(el.getValue()).toEqual(['read']);
  row(el, 'source', 'write')?.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true, composed: true }),
  );
  await Promise.resolve();
  expect(el.getValue()).toEqual(['read', 'write']);
});

test('TRAN-A08-F16 the filter input is labelled, controls its list and announces counts', async () => {
  const el = await make(
    {
      filterable: true,
      filterLabel: 'Find in {title}',
      filterPlaceholder: 'Type…',
    },
    words,
  );
  const input = part(
    el,
    '[data-side="source"] .search-input',
  ) as HTMLInputElement;
  expect(input.getAttribute('aria-label')).toBe('Find in Available');
  expect(input.placeholder).toBe('Type…');
  const target = input.getAttribute('aria-controls') ?? '';
  expect(el.shadowRoot?.getElementById(target)?.getAttribute('role')).toBe(
    'listbox',
  );
  input.value = 're';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 5));
  await el.updateComplete;
  expect(el.getAnnouncementLog().at(-1)).toMatch(/result/);
});

test('TRAN-A08-F17 groups are named role=group regions and headings are not options', async () => {
  const items = [
    { key: 'a', label: 'Alpha', g: 'One' },
    { key: 'b', label: 'Beta', g: 'Two' },
    { key: 'c', label: 'Gamma', g: 'Two' },
  ];
  const el = await make({ groupBy: 'g', collapsibleGroups: true }, items);
  const groups = all(el, '[data-side="source"] [role="group"]');
  expect(groups).toHaveLength(2);
  for (const g of groups) {
    const head = el.shadowRoot?.getElementById(
      g.getAttribute('aria-labelledby') ?? '',
    );
    expect(head?.textContent).toMatch(/One|Two/);
    expect(head?.closest('[role="option"]')).toBeNull();
  }
  expect(
    all(el, '[data-side="source"] .group-header[role="option"]'),
  ).toHaveLength(0);
  await press(el, focusRow(el, 'source', 'Alpha'), 'ArrowDown');
  await el.updateComplete;
  expect(tabbable(el, 'source')[0]?.textContent).toContain('Beta');
  await el.moveGroup('source', 'Two');
  expect(el.getValue()).toEqual(['b', 'c']);
  el.groupLabel = (g) => `Group ${g}`;
  await el.updateComplete;
  expect(part(el, '.group-toggle')?.textContent).toContain('Group');
});

test('TRAN-A08-F18 keyboard reordering keeps focus and announces the position', async () => {
  const el = await make(
    { defaultValue: ['read', 'write', 'delete'], reorderable: true },
    words,
  );
  const r = focusRow(el, 'target', 'delete');
  const done = record(el, 'war-reorder');
  await press(el, r, 'ArrowUp', { altKey: true });
  await el.updateComplete;
  await el.updateComplete;
  expect(el.getValue()).toEqual(['read', 'delete', 'write']);
  expect(done).toHaveLength(1);
  expect(active(el)?.textContent).toContain('delete');
  expect(el.getAnnouncementLog().at(-1)).toBe(
    'delete moved to position 2 of 3',
  );
  await press(el, row(el, 'target', 'delete'), 'ArrowDown', { altKey: true });
  await el.updateComplete;
  expect(el.getValue()).toEqual(['read', 'write', 'delete']);
  el.reorderShortcuts = false;
  await press(el, row(el, 'target', 'delete'), 'ArrowUp', { altKey: true });
  expect(el.getValue()).toEqual(['read', 'write', 'delete']);
});

test('TRAN-A08-F19 virtualised options expose the set size and 1-based position', async () => {
  const data = Array.from({ length: 500 }, (_, i) => ({
    key: i,
    label: `Row ${i}`,
  }));
  const el = await make(
    { virtualization: true, itemHeight: 20, listHeight: 100 },
    data,
  );
  const opts = all(el, '[data-side="source"] .item');
  expect(opts.length).toBeLessThan(50);
  for (const o of opts) {
    expect(o.getAttribute('aria-setsize')).toBe('500');
    expect(Number(o.getAttribute('aria-posinset'))).toBe(
      Number(o.getAttribute('data-index')) + 1,
    );
  }
  expect(labels(el, 'source')[0]).toBe('Row 0');
});

test('TRAN-A08-F20 messages, locale plurals and RTL leave no hard-coded strings', async () => {
  expect(
    transferFormat(
      '{n, plural, one {# thing} other {# things}}',
      { n: 1 },
      'en',
    ),
  ).toBe('1 thing');
  expect(
    transferFormat(
      '{n, plural, one {# thing} few {# few} other {# things}}',
      { n: 3 },
      'ru',
    ),
  ).toBe('3 few');
  expect(
    transferFormat('{n, plural, one {# a} other {# b}}', { n: 0 }, 'fr'),
  ).toBe('0 a');
  const all_ = Object.fromEntries(
    Object.keys(transferListMessages).map((k) => [k, `«${k}»`]),
  );
  const el = await make(
    {
      messages: all_,
      showMoveAll: true,
      searchable: true,
      locale: 'fr',
      dir: 'rtl',
    },
    words,
  );
  const text = [...(el.shadowRoot?.querySelectorAll('*') ?? [])]
    .flatMap((n) => [
      n.getAttribute('aria-label') ?? '',
      n.getAttribute('placeholder') ?? '',
      n.getAttribute('title') ?? '',
    ])
    .join(' ');
  for (const english of [
    'Search',
    'Move selected',
    'Move all',
    'Available',
    'Selected',
  ])
    expect(text).not.toContain(english);
  expect(part(el, '.root')?.getAttribute('dir') ?? el.getAttribute('dir')).toBe(
    'rtl',
  );
  await el.moveKeys(['read', 'write'], 'toTarget');
  expect(el.getAnnouncementLog().at(-1)).toBe('«moved»');
});

test('TRAN-A08-F21 the verification matrix maps real functions and test hooks', async () => {
  expect(transferA11yMatrix.pairs.length).toBeGreaterThanOrEqual(5);
  expect(transferA11yMatrix.scenarios.length).toBeGreaterThanOrEqual(5);
  const platforms = transferA11yMatrix.pairs.map((p) => p.platform);
  expect(platforms).toEqual(expect.arrayContaining(['iOS', 'Android']));
  const el = await make({ showMoveAll: true }, words);
  for (const s of transferA11yMatrix.scenarios) {
    expect(typeof (el as unknown as Record<string, unknown>)[s.api]).toBe(
      'function',
    );
    expect(s.touch).toMatch(/swipe/);
  }
  expect(part(el, '[data-testid="transfer-list-source"]')).not.toBeNull();
  expect(part(el, '[data-testid="transfer-list-target"]')).not.toBeNull();
  expect(
    part(el, '[data-testid="transfer-button-moveToTarget"]'),
  ).not.toBeNull();
  expect(part(el, '[data-testid="transfer-live"]')).not.toBeNull();
  expect(Array.isArray(el.getAnnouncementLog())).toBe(true);
});
