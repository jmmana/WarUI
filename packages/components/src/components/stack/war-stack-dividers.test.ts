import { afterEach, expect, it } from 'vitest';
import { WarStack } from './war-stack.js';

async function mount(props: Partial<WarStack> = {}, kids = 3) {
  const el = new WarStack();
  Object.assign(el, props);
  for (let i = 0; i < kids; i++) add(el, `c${i}`);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
function add(el: WarStack, id: string): HTMLElement {
  const c = document.createElement('button');
  c.id = id;
  c.textContent = id;
  el.append(c);
  return c;
}
const base = (el: WarStack) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const rules = (el: WarStack) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[part=divider]'),
];
const shown = (el: WarStack) => rules(el).filter((r) => !r.hidden);
const refresh = async (el: WarStack) => {
  el.shadowRoot!.querySelector('slot')!.dispatchEvent(new Event('slotchange'));
  await el.updateComplete;
  await el.updateComplete;
};
const sheet = () =>
  WarStack.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('\n')
    .replace(/\s+/g, '');
function place(
  target: Element,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  target.getBoundingClientRect = () => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  });
}
afterEach(() => document.body.replaceChildren());

// F01 ---------------------------------------------------------------
it('STAC-A03-F01: renders n - 1 separator lines between adjacent items only when divider is on', async () => {
  const el = await mount({}, 4);
  expect(rules(el)).toHaveLength(0);
  el.divider = true;
  await el.updateComplete;
  expect(shown(el)).toHaveLength(3);
  el.divider = false;
  await el.updateComplete;
  expect(rules(el)).toHaveLength(0);
});
it('STAC-A03-F01: orients lines horizontally in column stacks and vertically in row stacks', async () => {
  const el = await mount({ divider: true }, 3);
  for (const axis of ['column', 'column-reverse']) {
    el.axis = axis;
    await el.updateComplete;
    expect(rules(el).every((r) => r.classList.contains('h'))).toBe(true);
  }
  for (const axis of ['row', 'row-reverse']) {
    el.axis = axis;
    await el.updateComplete;
    expect(rules(el).every((r) => r.classList.contains('v'))).toBe(true);
  }
});
it('STAC-A03-F01: has no trailing divider and no divider for 0, 1 and 2 items', async () => {
  expect(rules(await mount({ divider: true }, 0))).toHaveLength(0);
  expect(rules(await mount({ divider: true }, 1))).toHaveLength(0);
  expect(rules(await mount({ divider: true }, 2))).toHaveLength(1);
});
it('STAC-A03-F01: divider attribute works and "false" turns it off', async () => {
  const el = await mount({}, 3);
  el.setAttribute('divider', '');
  await el.updateComplete;
  expect(shown(el)).toHaveLength(2);
  el.setAttribute('divider', 'false');
  await el.updateComplete;
  expect(rules(el)).toHaveLength(0);
});
it('STAC-A03-F01: marks every divider aria-hidden so screen readers skip decorative lines', async () => {
  const el = await mount({ divider: true }, 4);
  expect(rules(el).every((r) => r.getAttribute('aria-hidden') === 'true')).toBe(
    true,
  );
  expect(rules(el).every((r) => !r.hasAttribute('role'))).toBe(true);
});

// F02 ---------------------------------------------------------------
it('STAC-A03-F02: supports none, inset and middle and falls back to none', async () => {
  const el = await mount({ divider: true }, 3);
  expect(el.dividerInset).toBe('none');
  expect(base(el).dataset.inset).toBe('none');
  for (const mode of ['inset', 'middle', 'none']) {
    el.dividerInset = mode;
    await el.updateComplete;
    expect(base(el).dataset.inset).toBe(mode);
    expect(shown(el)).toHaveLength(2);
  }
  el.setAttribute('divider-inset', 'wide');
  await el.updateComplete;
  expect(el.dividerInset).toBe('none');
});
it('STAC-A03-F02: insets use logical properties so they mirror in RTL', () => {
  const css = sheet();
  expect(css).toContain("data-inset='inset'");
  expect(css).toContain("data-inset='middle'");
  expect(css).toContain(
    'inset-inline-start:calc(var(--_start,0px)+var(--_ins-s))',
  );
  expect(css).not.toMatch(/\b(left|right|margin-left|margin-right)\s*:/);
});
it('STAC-A03-F02: keeps the spacing above and below a divider equal and aria-hidden', async () => {
  const el = await mount({ divider: true, dividerInset: 'inset' }, 2);
  const [a, b] = [...el.children];
  place(base(el), 0, 0, 200, 100);
  place(a!, 0, 0, 200, 40);
  place(b!, 0, 60, 200, 40);
  await refresh(el);
  const rule = shown(el)[0]!;
  expect(rule.style.getPropertyValue('--_pos')).toBe('50px');
  expect(rule.getAttribute('aria-hidden')).toBe('true');
  expect(a!.getAttribute('style')).toBeNull();
});
it('STAC-A03-F02: an inset divider combined with padding on the stack still renders between items', async () => {
  const el = await mount({ divider: true, dividerInset: 'inset' }, 3);
  el.style.paddingInline = '1.5rem';
  await refresh(el);
  expect(shown(el)).toHaveLength(2);
});

// F03 ---------------------------------------------------------------
it('STAC-A03-F03: centres each divider in the gap between its two items for every gap size', async () => {
  const el = await mount({ divider: true }, 2);
  const [a, b] = [...el.children];
  place(base(el), 0, 0, 200, 200);
  for (const [gap, px] of [
    ['xs', 4],
    ['sm', 8],
    ['xl', 32],
  ] as const) {
    el.gap = gap;
    place(a!, 0, 0, 200, 40);
    place(b!, 0, 40 + px, 200, 40);
    await refresh(el);
    expect(shown(el)[0]!.style.getPropertyValue('--_pos')).toBe(
      `${40 + px / 2}px`,
    );
  }
});
it('STAC-A03-F03: thickness comes from --war-stac-divider-width and the line is centred on its position', () => {
  const css = sheet();
  expect(css).toContain('--war-stac-divider-width');
  expect(css).toContain('margin-block-start:calc(var(--_w)/-2)');
  expect(css).toContain('margin-inline-start:calc(var(--_w)/-2)');
});
it('STAC-A03-F03: centres vertical lines in row stacks with a small gap', async () => {
  const el = await mount({ divider: true, axis: 'row', gap: 'xs' }, 2);
  const [a, b] = [...el.children];
  place(base(el), 0, 0, 200, 40);
  place(a!, 0, 0, 90, 40);
  place(b!, 94, 0, 90, 40);
  await refresh(el);
  const rule = shown(el)[0]!;
  expect(rule.classList.contains('v')).toBe(true);
  expect(rule.style.getPropertyValue('--_pos')).toBe('92px');
  expect(rule.style.getPropertyValue('--_len')).toBe('40px');
});

// F04 ---------------------------------------------------------------
it('STAC-A03-F04: updates dividers when children are added, removed or reordered', async () => {
  const el = await mount({ divider: true }, 2);
  expect(shown(el)).toHaveLength(1);
  const added = add(el, 'x');
  await refresh(el);
  expect(shown(el)).toHaveLength(2);
  el.prepend(added);
  await refresh(el);
  expect(shown(el)).toHaveLength(2);
  el.children[0]!.remove();
  await refresh(el);
  expect(shown(el)).toHaveLength(1);
  el.lastElementChild!.remove();
  await refresh(el);
  expect(shown(el)).toHaveLength(0);
});
it('STAC-A03-F04: never leaves a leading or trailing divider when items are hidden', async () => {
  const el = await mount({ divider: true }, 3);
  (el.children[0] as HTMLElement).hidden = true;
  await refresh(el);
  expect(shown(el)).toHaveLength(1);
  (el.children[2] as HTMLElement).style.display = 'none';
  await refresh(el);
  expect(shown(el)).toHaveLength(0);
});
it('STAC-A03-F04: removing items until one remains and then adding another restores one divider', async () => {
  const el = await mount({ divider: true }, 3);
  el.children[0]!.remove();
  el.children[0]!.remove();
  await refresh(el);
  expect(rules(el)).toHaveLength(0);
  add(el, 'again');
  await refresh(el);
  expect(shown(el)).toHaveLength(1);
  expect(rules(el).every((r) => r.getAttribute('aria-hidden') === 'true')).toBe(
    true,
  );
});
it('STAC-A03-F04: reacts to the hidden attribute without a slot change', async () => {
  const el = await mount({ divider: true }, 3);
  (el.children[1] as HTMLElement).setAttribute('hidden', '');
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  expect(shown(el)).toHaveLength(1);
});

// F05 ---------------------------------------------------------------
it('STAC-A03-F05: renders vertical dividers in a row and spans items of varying height', async () => {
  const el = await mount({ divider: true, axis: 'row', align: 'center' }, 3);
  const [a, b, c] = [...el.children];
  place(base(el), 0, 0, 300, 56);
  place(a!, 0, 14, 80, 28);
  place(b!, 90, 0, 80, 56);
  place(c!, 180, 14, 80, 28);
  await refresh(el);
  expect(shown(el)).toHaveLength(2);
  const first = shown(el)[0]!;
  expect(first.classList.contains('v')).toBe(true);
  expect(first.style.getPropertyValue('--_start')).toBe('0px');
  expect(first.style.getPropertyValue('--_len')).toBe('56px');
  expect(first.style.getPropertyValue('--_pos')).toBe('85px');
});
it('STAC-A03-F05: positions vertical dividers from the inline start in RTL', async () => {
  const el = await mount({ divider: true, axis: 'row' }, 2);
  const [a, b] = [...el.children];
  base(el).style.direction = 'rtl';
  place(base(el), 0, 0, 200, 30);
  place(b!, 0, 0, 90, 30);
  place(a!, 110, 0, 90, 30);
  await refresh(el);
  const rule = shown(el)[0]!;
  expect(rule.style.getPropertyValue('--_pos')).toBe('100px');
  expect(sheet()).toContain('inset-inline-start:var(--_pos,0px)');
});
it('STAC-A03-F05: dividers between items on different wrapped lines are hidden', async () => {
  const el = await mount({ divider: true, axis: 'row', wrap: true }, 3);
  const [a, b, c] = [...el.children];
  place(base(el), 0, 0, 200, 80);
  place(a!, 0, 0, 90, 30);
  place(b!, 100, 0, 90, 30);
  place(c!, 0, 40, 90, 30);
  await refresh(el);
  expect(rules(el)).toHaveLength(2);
  expect(shown(el)).toHaveLength(1);
  expect(rules(el)[1]!.hidden).toBe(true);
  expect(rules(el)[1]!.getAttribute('aria-hidden')).toBe('true');
});

// F06 ---------------------------------------------------------------
it('STAC-A03-F06: places dividers strictly between items on reversed axes', async () => {
  const el = await mount({ divider: true, axis: 'column-reverse' }, 3);
  expect(shown(el)).toHaveLength(2);
  const [a, b] = [...el.children];
  place(base(el), 0, 0, 100, 100);
  place(b!, 0, 0, 100, 40);
  place(a!, 0, 60, 100, 40);
  await refresh(el);
  expect(shown(el)[0]!.style.getPropertyValue('--_pos')).toBe('50px');
  el.axis = 'row-reverse';
  await el.updateComplete;
  expect(shown(el)).toHaveLength(2);
});
it('STAC-A03-F06: switching from row to row-reverse does not duplicate dividers', async () => {
  const el = await mount({ divider: true, axis: 'row' }, 4);
  for (const axis of ['row-reverse', 'row', 'column-reverse', 'column']) {
    el.axis = axis;
    await el.updateComplete;
    expect(rules(el)).toHaveLength(3);
    expect(
      rules(el).every((r) => r.getAttribute('aria-hidden') === 'true'),
    ).toBe(true);
  }
});
it('STAC-A03-F06: mirrors the reverse-row order in RTL', async () => {
  const el = await mount({ divider: true, axis: 'row-reverse' }, 2);
  const [a, b] = [...el.children];
  base(el).style.direction = 'rtl';
  place(base(el), 0, 0, 200, 30);
  place(a!, 0, 0, 90, 30);
  place(b!, 110, 0, 90, 30);
  await refresh(el);
  expect(shown(el)).toHaveLength(1);
  expect(shown(el)[0]!.style.getPropertyValue('--_pos')).toBe('100px');
});

// F07 ---------------------------------------------------------------
it('STAC-A03-F07: uses --war-stac-divider-color and falls back to the theme border token', () => {
  const css = sheet();
  expect(css).toMatch(
    /background-color:var\(--war-stac-divider-color,var\(--war-stack-divider-color,var\(--war-color-border-subtle/,
  );
  expect(css.replace(/--war-color-[\w-]+:[^;]+;/g, '')).not.toMatch(
    /#[0-9a-f]{3,8}\b/i,
  );
});
it('STAC-A03-F07: the colour token applies to both orientations through the same rule', async () => {
  const el = await mount({ divider: true }, 3);
  el.style.setProperty('--war-stac-divider-color', 'transparent');
  for (const axis of ['column', 'row']) {
    el.axis = axis;
    await el.updateComplete;
    expect(shown(el)).toHaveLength(2);
    expect(rules(el).every((r) => r.classList.contains('rule'))).toBe(true);
  }
  expect(sheet()).toContain('forced-colors');
});

// F08 ---------------------------------------------------------------
it('STAC-A03-F08: renders no dividers for 0 or 1 item and n - 1 for n >= 2', async () => {
  const el = await mount({ divider: true }, 0);
  expect(rules(el)).toHaveLength(0);
  for (let n = 1; n <= 5; n++) {
    add(el, `n${n}`);
    await refresh(el);
    expect(shown(el)).toHaveLength(n - 1);
  }
});
it('STAC-A03-F08: crossing one item updates automatically (3 -> 1 -> 2)', async () => {
  const el = await mount({ divider: true }, 3);
  el.children[0]!.remove();
  el.children[0]!.remove();
  await refresh(el);
  expect(rules(el)).toHaveLength(0);
  add(el, 'back');
  await refresh(el);
  expect(shown(el)).toHaveLength(1);
});
it('STAC-A03-F08: ignores empty placeholder children', async () => {
  const el = await mount({ divider: true }, 1);
  el.append(document.createElement('div'));
  await refresh(el);
  expect(rules(el)).toHaveLength(0);
  expect(base(el).querySelector('[aria-hidden]')).toBeNull();
});

// F10 ---------------------------------------------------------------
it('STAC-A03-F10: nested stacks keep independent axis, gap, align and divider', async () => {
  const outer = new WarStack();
  Object.assign(outer, { divider: true, gap: 'lg' });
  const rows: WarStack[] = [];
  for (let i = 0; i < 3; i++) {
    const row = new WarStack();
    Object.assign(row, {
      axis: 'row',
      gap: 'sm',
      justify: 'between',
      divider: i === 1,
    });
    add(row, `r${i}a`);
    add(row, `r${i}b`);
    rows.push(row);
    outer.append(row);
  }
  document.body.append(outer);
  await outer.updateComplete;
  await Promise.all(rows.map((r) => r.updateComplete));
  expect(shown(outer)).toHaveLength(2);
  expect(rules(rows[0]!)).toHaveLength(0);
  expect(shown(rows[1]!)).toHaveLength(1);
  expect(base(rows[0]!).style.getPropertyValue('flex-direction')).toBe('row');
  expect(base(outer).style.getPropertyValue('flex-direction')).toBe('column');
  expect(base(rows[0]!).style.getPropertyValue('row-gap')).not.toBe(
    base(outer).style.getPropertyValue('row-gap'),
  );
  expect(outer.getItemCount()).toBe(3);
});
it('STAC-A03-F10: supports three nesting levels with wrap and keeps the DOM (focus) order', async () => {
  const a = new WarStack();
  const b = new WarStack();
  const c = new WarStack();
  Object.assign(b, { axis: 'row', wrap: true, divider: true });
  Object.assign(a, { divider: true });
  add(c, 'deep1');
  add(c, 'deep2');
  b.append(c, document.createElement('button'));
  b.lastElementChild!.id = 'mid';
  a.append(b);
  add(a, 'top');
  document.body.append(a);
  await a.updateComplete;
  await b.updateComplete;
  await c.updateComplete;
  expect(shown(a)).toHaveLength(1);
  expect(shown(b)).toHaveLength(1);
  expect(rules(c)).toHaveLength(0);
  expect([...a.querySelectorAll('button')].map((x) => x.id).join(',')).toBe(
    'deep1,deep2,mid,top',
  );
  expect(sheet()).not.toContain('::slotted(:not(:first-child))');
});

// F11 ---------------------------------------------------------------
it('STAC-A03-F11: hideDividerOnWrap defaults to false and is a boolean attribute', async () => {
  const el = await mount({ divider: true, axis: 'row', wrap: true }, 3);
  expect(el.hideDividerOnWrap).toBe(false);
  el.setAttribute('hide-divider-on-wrap', '');
  await el.updateComplete;
  expect(el.hideDividerOnWrap).toBe(true);
  el.setAttribute('hide-divider-on-wrap', 'false');
  await el.updateComplete;
  expect(el.hideDividerOnWrap).toBe(false);
});
it('STAC-A03-F11: keeps dividers when unwrapped, hides them all when wrapped and updates on resize', async () => {
  const el = await mount(
    { divider: true, axis: 'row', wrap: true, hideDividerOnWrap: true },
    3,
  );
  const [a, b, c] = [...el.children];
  place(base(el), 0, 0, 400, 30);
  place(a!, 0, 0, 90, 30);
  place(b!, 100, 0, 90, 30);
  place(c!, 200, 0, 90, 30);
  await refresh(el);
  expect(shown(el)).toHaveLength(2);
  place(base(el), 0, 0, 200, 80);
  place(c!, 0, 40, 90, 30);
  await refresh(el);
  expect(shown(el)).toHaveLength(0);
  expect(rules(el).every((r) => r.getAttribute('aria-hidden') === 'true')).toBe(
    true,
  );
  el.hideDividerOnWrap = false;
  await el.updateComplete;
  expect(shown(el)).toHaveLength(1);
  el.hideDividerOnWrap = true;
  place(c!, 200, 0, 90, 30);
  await refresh(el);
  expect(shown(el)).toHaveLength(2);
});

// F12 ---------------------------------------------------------------
it('STAC-A03-F12: defaults to plain and falls back for unknown values', async () => {
  const el = await mount({}, 2);
  expect(el.variant).toBe('plain');
  expect(el.getAxis()).toBe('column');
  el.variant = 'fancy';
  await el.updateComplete;
  expect(el.variant).toBe('plain');
  expect(rules(el)).toHaveLength(0);
});
it('STAC-A03-F12: toolbar and card presets set layout defaults', async () => {
  const el = await mount({ variant: 'toolbar' }, 3);
  expect(el.getAxis()).toBe('row');
  expect(el.getGap()).toBe('sm');
  expect(el.getAlign()).toBe('center');
  el.variant = 'card';
  await el.updateComplete;
  expect(el.getAxis()).toBe('column');
  expect(el.hasDivider()).toBe(true);
  expect(shown(el)).toHaveLength(2);
  expect(sheet()).toContain("variant='card'");
});
it('STAC-A03-F12: explicit props override preset defaults, also when equal to the default', async () => {
  const el = await mount({ variant: 'toolbar', gap: 'xl', align: 'end' }, 3);
  expect(el.getGap()).toBe('xl');
  expect(el.getAlign()).toBe('end');
  el.axis = 'column';
  await el.updateComplete;
  expect(el.getAxis()).toBe('column');
  const card = await mount({ variant: 'card' }, 3);
  card.setAttribute('divider', 'false');
  await card.updateComplete;
  expect(rules(card)).toHaveLength(0);
  const reset = await mount({ variant: 'card', divider: false }, 3);
  expect(rules(reset)).toHaveLength(0);
});
it('STAC-A03-F12: switching variant while children are mounted keeps the children', async () => {
  const el = await mount({}, 3);
  const first = el.children[0];
  for (const variant of ['toolbar', 'card', 'plain']) {
    el.variant = variant;
    await el.updateComplete;
    expect(el.getAttribute('variant')).toBe(variant);
    expect(el.children[0]).toBe(first);
    expect(el.children).toHaveLength(3);
  }
  expect(el.getAxis()).toBe('column');
});
