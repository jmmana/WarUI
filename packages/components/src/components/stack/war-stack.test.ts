import { afterEach, expect, it } from 'vitest';
import { WarStack, type WarStackItemsChangeDetail } from './war-stack.js';

async function mount(props: Partial<WarStack> = {}, kids = 3) {
  const el = new WarStack();
  Object.assign(el, props);
  for (let i = 0; i < kids; i++) {
    const c = document.createElement('button');
    c.id = `c${i}`;
    c.textContent = `Item ${i}`;
    el.append(c);
  }
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const base = (el: WarStack) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const css = (el: WarStack, name: string) =>
  base(el).style.getPropertyValue(name);
const slotChanged = async (el: WarStack) => {
  el.shadowRoot!.querySelector('slot')!.dispatchEvent(new Event('slotchange'));
  await el.updateComplete;
};
const ids = (el: WarStack) => [...el.children].map((c) => c.id).join(',');
afterEach(() => document.body.replaceChildren());

// F01 ---------------------------------------------------------------
it('STAC-A01-F01: defaults to axis column when omitted or invalid', async () => {
  const el = await mount();
  expect(el.getAxis()).toBe('column');
  expect(css(el, 'flex-direction')).toBe('column');
  el.axis = 'diagonal';
  await el.updateComplete;
  expect(css(el, 'flex-direction')).toBe('column');
});
it('STAC-A01-F01: supports the four axes through property and attribute', async () => {
  const el = await mount();
  for (const axis of ['row', 'column-reverse', 'row-reverse', 'column']) {
    el.axis = axis;
    await el.updateComplete;
    expect(css(el, 'flex-direction')).toBe(axis);
    expect(el.getAxis()).toBe(axis);
  }
  el.setAttribute('axis', 'row-reverse');
  await el.updateComplete;
  expect(css(el, 'flex-direction')).toBe('row-reverse');
  expect(el.axis).toBe('row-reverse');
});
it('STAC-A01-F01: updates the flow without recreating or reordering children', async () => {
  const el = await mount({}, 1);
  const first = el.children[0];
  el.axis = 'row';
  await el.updateComplete;
  el.axis = 'column-reverse';
  await el.updateComplete;
  expect(el.children[0]).toBe(first);
  expect(el.children.length).toBe(1);
  expect(css(el, 'flex-direction')).toBe('column-reverse');
});
it('STAC-A01-F01: reverse axes keep the DOM and focus order and add no role or tab stop', async () => {
  const el = await mount({ axis: 'row-reverse' });
  expect(ids(el)).toBe('c0,c1,c2');
  expect(el.hasAttribute('role')).toBe(false);
  expect(el.hasAttribute('tabindex')).toBe(false);
  expect(base(el).hasAttribute('role')).toBe(false);
});

// F02 ---------------------------------------------------------------
it('STAC-A01-F02: supports gap presets and custom CSS lengths', async () => {
  const el = await mount();
  expect(el.getGap()).toBe('md');
  for (const gap of ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl']) {
    el.gap = gap;
    await el.updateComplete;
    expect(el.getGap()).toBe(gap);
    expect(css(el, 'row-gap')).toContain(
      gap === 'none' ? '0' : `--war-space-${gap}`,
    );
  }
  for (const gap of ['12px', '1.5rem', '2vw']) {
    el.gap = gap;
    await el.updateComplete;
    expect(css(el, 'row-gap')).toBe(gap);
    expect(css(el, 'column-gap')).toBe(gap);
  }
  el.gap = '12px; margin: 0';
  await el.updateComplete;
  expect(el.getGap()).toBe('md');
});
it('STAC-A01-F02: rowGap and columnGap override gap independently', async () => {
  const el = await mount({ gap: 'lg', rowGap: 'sm', columnGap: '10px' });
  expect(el.getGaps()).toEqual({ row: 'sm', column: '10px' });
  expect(css(el, 'row-gap')).toContain('--war-space-sm');
  expect(css(el, 'column-gap')).toBe('10px');
  el.rowGap = null;
  await el.updateComplete;
  expect(css(el, 'row-gap')).toContain('--war-space-lg');
  el.setAttribute('column-gap', 'xl');
  await el.updateComplete;
  expect(el.getGaps().column).toBe('xl');
});
it('STAC-A01-F02: spacing comes only from gap, never from margins on items or the stack', async () => {
  const el = await mount({ gap: 'xl' }, 1);
  expect(base(el).style.getPropertyValue('margin')).toBe('');
  expect((el.children[0] as HTMLElement).style.margin).toBe('');
  const empty = await mount({ gap: 'none' }, 0);
  expect(css(empty, 'row-gap')).toBe('0');
  expect(empty.getItemCount()).toBe(0);
  const zero = await mount({ gap: 0 }, 2);
  expect(css(zero, 'column-gap')).toBe('0px');
});

// F03 ---------------------------------------------------------------
it('STAC-A01-F03: wraps items onto more lines only when wrap is true', async () => {
  const el = await mount({ axis: 'row' });
  expect(css(el, 'flex-wrap')).toBe('nowrap');
  el.wrap = true;
  await el.updateComplete;
  expect(css(el, 'flex-wrap')).toBe('wrap');
  el.setAttribute('wrap', 'false');
  await el.updateComplete;
  expect(el.wrap).toBe(false);
  expect(css(el, 'flex-wrap')).toBe('nowrap');
});
it('STAC-A01-F03: wrapReverse reverses the line order and needs wrap', async () => {
  const el = await mount({ wrapReverse: true });
  expect(css(el, 'flex-wrap')).toBe('nowrap');
  el.wrap = true;
  await el.updateComplete;
  expect(css(el, 'flex-wrap')).toBe('wrap-reverse');
  expect(el.hasAttribute('wrap-reverse')).toBe(true);
  expect(ids(el)).toBe('c0,c1,c2');
});
it('STAC-A01-F03: row and column gaps stay consistent between wrapped lines', async () => {
  const el = await mount({
    wrap: true,
    gap: 'sm',
    rowGap: 'lg',
    axis: 'column',
    maxHeight: '100px',
  });
  expect(css(el, 'row-gap')).toContain('--war-space-lg');
  expect(css(el, 'column-gap')).toContain('--war-space-sm');
  expect(css(el, 'max-block-size')).toBe('100px');
  expect(css(el, 'flex-wrap')).toBe('wrap');
});

// F04 ---------------------------------------------------------------
it('STAC-A01-F04: adapts axis and gap across breakpoint keys', async () => {
  const el = await mount({
    responsiveAxis: { base: 'column', md: 'row' },
    responsiveGap: { base: 'sm', lg: 'xl' },
    viewportWidth: 360,
  });
  expect([el.getAxis(), el.getGap()]).toEqual(['column', 'sm']);
  el.viewportWidth = 768;
  await el.updateComplete;
  expect([el.getAxis(), el.getGap()]).toEqual(['row', 'sm']);
  el.viewportWidth = 1280;
  await el.updateComplete;
  expect([el.getAxis(), el.getGap()]).toEqual(['row', 'xl']);
  expect(css(el, 'flex-direction')).toBe('row');
  el.setAttribute('responsive-axis', 'base:row-reverse xl:column');
  await el.updateComplete;
  expect(el.getAxis()).toBe('column');
});
it('STAC-A01-F04: omitted or invalid keys fall back to the nearest smaller breakpoint', async () => {
  const el = await mount({
    responsiveAxis: { sm: 'row', lg: 'bogus' },
    responsiveGap: '{"base":"xs","md":"nope"}',
    viewportWidth: 1100,
  });
  expect(el.getAxis()).toBe('row');
  expect(el.getGap()).toBe('xs');
  el.viewportWidth = 100;
  await el.updateComplete;
  expect(el.getAxis()).toBe('column');
});
it('STAC-A01-F04: updates when the window resizes and handles empty maps', async () => {
  const el = await mount({
    responsiveAxis: { base: 'column', md: 'row' },
    axis: 'column-reverse',
  });
  window.innerWidth = 500;
  window.dispatchEvent(new Event('resize'));
  await el.updateComplete;
  expect(el.getAxis()).toBe('column');
  window.innerWidth = 900;
  window.dispatchEvent(new Event('resize'));
  await el.updateComplete;
  expect(el.getAxis()).toBe('row');
  el.responsiveAxis = {};
  await el.updateComplete;
  expect(el.getAxis()).toBe('column-reverse');
  el.responsiveAxis = null;
  await el.updateComplete;
  expect(el.getAxis()).toBe('column-reverse');
});

// F05 ---------------------------------------------------------------
it('STAC-A01-F05: inline reflects an inline flex host and block is the default', async () => {
  const el = await mount();
  expect(el.hasAttribute('inline')).toBe(false);
  el.inline = true;
  await el.updateComplete;
  expect(el.hasAttribute('inline')).toBe(true);
  el.setAttribute('inline', 'false');
  await el.updateComplete;
  expect(el.inline).toBe(false);
});
it('STAC-A01-F05: fullWidth spans the full inline size, also with inline', async () => {
  const el = await mount({ fullWidth: true, inline: true });
  expect(el.hasAttribute('full-width')).toBe(true);
  expect(el.hasAttribute('inline')).toBe(true);
  el.setAttribute('full-width', 'false');
  await el.updateComplete;
  expect(el.fullWidth).toBe(false);
});
it('STAC-A01-F05: gap and axis are the same in both modes and no extra tab stops appear', async () => {
  const el = await mount({ gap: 'lg', axis: 'row' });
  const before = [css(el, 'column-gap'), css(el, 'flex-direction')];
  el.inline = true;
  await el.updateComplete;
  expect([css(el, 'column-gap'), css(el, 'flex-direction')]).toEqual(before);
  expect(el.shadowRoot!.querySelectorAll('[tabindex]').length).toBe(0);
});

// F06 ---------------------------------------------------------------
it('STAC-A01-F06: equalize width, height and both set the matching sizing classes', async () => {
  const el = await mount({ axis: 'row', equalize: 'width' });
  expect(base(el).classList.contains('equal-main')).toBe(true);
  expect(base(el).classList.contains('equal-cross')).toBe(false);
  el.equalize = 'height';
  await el.updateComplete;
  expect(base(el).classList.contains('equal-main')).toBe(false);
  expect(base(el).classList.contains('equal-cross')).toBe(true);
  el.equalize = 'both';
  await el.updateComplete;
  expect(base(el).classList.contains('equal-main')).toBe(true);
  expect(base(el).classList.contains('equal-cross')).toBe(true);
  el.axis = 'column';
  el.equalize = 'width';
  await el.updateComplete;
  expect(base(el).classList.contains('equal-cross')).toBe(true);
});
it('STAC-A01-F06: none and invalid values leave natural sizing alone', async () => {
  const el = await mount();
  expect(base(el).className).toBe('base column');
  el.equalize = 'wide';
  await el.updateComplete;
  expect(el.equalize).toBe('none');
  expect(base(el).className).toBe('base column');
  expect((el.children[0] as HTMLElement).style.width).toBe('');
});
it('STAC-A01-F06: adapts when items are added and never edits the children', async () => {
  const el = await mount({ equalize: 'both' }, 0);
  expect(el.getItemCount()).toBe(0);
  el.append(document.createElement('button'));
  await slotChanged(el);
  expect(el.getItemCount()).toBe(1);
  expect(base(el).classList.contains('equal-main')).toBe(true);
  expect(el.children[0]!.getAttribute('style')).toBeNull();
});

// F07 ---------------------------------------------------------------
it('STAC-A01-F07: getItemCount returns the slotted item count', async () => {
  const el = await mount({}, 4);
  expect(el.getItemCount()).toBe(4);
  el.children[0]!.remove();
  expect(el.getItemCount()).toBe(3);
  const span = document.createElement('span');
  span.textContent = 'item';
  el.append(span, document.createTextNode('text'));
  expect(el.getItemCount()).toBe(4);
});
it('STAC-A01-F07: getAxis and getGap return the resolved layout', async () => {
  const el = await mount({ axis: 'row', gap: '12px' });
  expect(el.getAxis()).toBe('row');
  expect(el.getGap()).toBe('12px');
  el.responsiveAxis = { base: 'column' };
  el.responsiveGap = { base: 'xs' };
  await el.updateComplete;
  expect([el.getAxis(), el.getGap()]).toEqual(['column', 'xs']);
});
it('STAC-A01-F07: getters update immediately and ignore hidden children', async () => {
  const el = await mount({}, 3);
  (el.children[1] as HTMLElement).hidden = true;
  (el.children[2] as HTMLElement).style.display = 'none';
  expect(el.getItemCount()).toBe(1);
  el.axis = 'row-reverse';
  el.gap = 'xl';
  expect([el.getAxis(), el.getGap()]).toEqual(['row-reverse', 'xl']);
  expect(el.shadowRoot!.querySelector('[aria-live],[role=status]')).toBeNull();
});

// F08 ---------------------------------------------------------------
it('STAC-A01-F08: applies min and max width and height as logical sizes', async () => {
  const el = await mount({
    minWidth: '100px',
    maxWidth: '640px',
    minHeight: '2rem',
    maxHeight: '360px',
  });
  expect(css(el, 'min-inline-size')).toBe('100px');
  expect(css(el, 'max-inline-size')).toBe('640px');
  expect(css(el, 'min-block-size')).toBe('2rem');
  expect(css(el, 'max-block-size')).toBe('360px');
  el.setAttribute('max-width', '100%');
  await el.updateComplete;
  expect(css(el, 'max-inline-size')).toBe('100%');
});
it('STAC-A01-F08: clears constraints for null, undefined, empty and invalid values', async () => {
  const el = await mount({ maxWidth: '640px', maxHeight: '10px' });
  for (const empty of [null, undefined, '', 'url(x)']) {
    el.maxWidth = empty as string | null;
    el.maxHeight = empty as string | null;
    await el.updateComplete;
    expect(css(el, 'max-inline-size')).toBe('');
    expect(css(el, 'max-block-size')).toBe('');
    el.maxWidth = '640px';
    await el.updateComplete;
  }
});
it('STAC-A01-F08: constraints work together with gap, axis and overflow', async () => {
  const el = await mount({
    maxWidth: '200px',
    gap: 'lg',
    axis: 'row',
    overflow: 'auto',
  });
  expect(css(el, 'max-inline-size')).toBe('200px');
  expect(css(el, 'column-gap')).toContain('--war-space-lg');
  expect(css(el, 'flex-direction')).toBe('row');
  expect(css(el, 'overflow')).toBe('auto');
});

// F09 ---------------------------------------------------------------
it('STAC-A01-F09: grow reflects an attribute that fills the remaining space', async () => {
  const el = await mount({ grow: true });
  expect(el.hasAttribute('grow')).toBe(true);
  expect(base(el).style.getPropertyValue('flex')).toBe('');
});
it('STAC-A01-F09: stays content-sized when grow is false', async () => {
  const el = await mount();
  expect(el.grow).toBe(false);
  expect(el.hasAttribute('grow')).toBe(false);
  el.setAttribute('grow', 'false');
  await el.updateComplete;
  expect(el.grow).toBe(false);
});
it('STAC-A01-F09: works in column and row parents and when nested', async () => {
  const outer = await mount({ grow: true, axis: 'row' }, 0);
  const inner = new WarStack();
  inner.grow = true;
  outer.append(inner);
  await inner.updateComplete;
  expect(outer.hasAttribute('grow')).toBe(true);
  expect(inner.hasAttribute('grow')).toBe(true);
  const parent = document.createElement('div');
  parent.style.display = 'flex';
  parent.style.flexDirection = 'row';
  parent.append(inner);
  expect(inner.isConnected).toBe(false);
});

// F10 ---------------------------------------------------------------
it('STAC-A01-F10: supports visible, hidden, clip, auto and scroll', async () => {
  const el = await mount();
  for (const mode of ['hidden', 'clip', 'auto', 'scroll', 'visible']) {
    el.overflow = mode;
    await el.updateComplete;
    expect(css(el, 'overflow')).toBe(mode);
  }
});
it('STAC-A01-F10: defaults to visible and ignores invalid modes', async () => {
  const el = await mount();
  expect(css(el, 'overflow')).toBe('visible');
  el.overflow = 'overlay';
  await el.updateComplete;
  expect(el.overflow).toBe('visible');
  expect(css(el, 'overflow')).toBe('visible');
});
it('STAC-A01-F10: updates on attribute change and switching scroll to visible works', async () => {
  const el = await mount({ overflow: 'scroll' });
  el.setAttribute('overflow', 'auto');
  await el.updateComplete;
  expect(css(el, 'overflow')).toBe('auto');
  el.overflow = 'scroll';
  await el.updateComplete;
  el.overflow = 'visible';
  await el.updateComplete;
  expect(css(el, 'overflow')).toBe('visible');
  expect(el.shadowRoot!.querySelectorAll('[tabindex]').length).toBe(0);
});

// F11 ---------------------------------------------------------------
it('STAC-A01-F11: applies aspect-ratio when aspectRatio is provided', async () => {
  const el = await mount({ aspectRatio: '16/9' });
  expect(css(el, 'aspect-ratio')).toBe('16 / 9');
  el.aspectRatio = '1 / 1';
  await el.updateComplete;
  expect(css(el, 'aspect-ratio')).toBe('1 / 1');
  el.setAttribute('aspect-ratio', '4/3');
  await el.updateComplete;
  expect(css(el, 'aspect-ratio')).toBe('4 / 3');
});
it('STAC-A01-F11: removes the ratio when cleared, set to none or invalid', async () => {
  const el = await mount({ aspectRatio: '16/9' });
  for (const empty of [null, '', 'none', 'wide; x']) {
    el.aspectRatio = '16/9';
    await el.updateComplete;
    el.aspectRatio = empty;
    await el.updateComplete;
    expect(css(el, 'aspect-ratio')).toBe('');
  }
});
it('STAC-A01-F11: works with gap and axis and keeps content readable', async () => {
  const el = await mount({ aspectRatio: '1/1', gap: 'lg', overflow: 'auto' });
  expect(css(el, 'aspect-ratio')).toBe('1 / 1');
  expect(css(el, 'row-gap')).toContain('--war-space-lg');
  expect(el.textContent).toContain('Item 0');
});

// F12 ---------------------------------------------------------------
it('STAC-A01-F12: items-change reports additions, removals and reorders in count terms', async () => {
  const el = await mount({ divider: true }, 2);
  const seen: WarStackItemsChangeDetail[] = [];
  el.addEventListener('war-items-change', (e) =>
    seen.push((e as CustomEvent<WarStackItemsChangeDetail>).detail),
  );
  await slotChanged(el);
  const added = document.createElement('button');
  el.prepend(added);
  await slotChanged(el);
  el.children[0]!.remove();
  await slotChanged(el);
  el.children[0]!.remove();
  await slotChanged(el);
  expect(seen).toEqual([
    { count: 3, previousCount: 2 },
    { count: 2, previousCount: 3 },
    { count: 1, previousCount: 2 },
  ]);
  el.append(el.children[0]!);
  await slotChanged(el);
  expect(el.getItemCount()).toBe(1);
  expect(seen.at(-1)?.count).toBe(1);
});
it('STAC-A01-F12: dividers follow the axis and an empty stack renders without errors', async () => {
  const empty = await mount({ divider: true }, 0);
  await slotChanged(empty);
  expect(empty.getItemCount()).toBe(0);
  expect(base(empty).classList.contains('divider')).toBe(true);
  const el = await mount({ divider: true }, 1);
  for (const axis of ['column', 'column-reverse', 'row', 'row-reverse']) {
    el.axis = axis;
    await el.updateComplete;
    expect(base(el).classList.contains(axis)).toBe(true);
  }
  el.divider = false;
  await el.updateComplete;
  expect(base(el).classList.contains('divider')).toBe(false);
});
it('STAC-A01-F12: children keep their state and DOM order matches the stack order', async () => {
  const el = await mount({}, 0);
  const a = document.createElement('input');
  const b = document.createElement('input');
  a.id = 'a';
  b.id = 'b';
  el.append(a, b);
  a.value = 'typed';
  a.focus();
  el.append(a);
  await slotChanged(el);
  expect(ids(el)).toBe('b,a');
  expect(a.value).toBe('typed');
  expect(el.children[1]).toBe(a);
  expect(el.getItemCount()).toBe(2);
});
