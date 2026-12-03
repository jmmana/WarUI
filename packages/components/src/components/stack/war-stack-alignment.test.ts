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
const sheet = () =>
  WarStack.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('\n');
const tick = async () => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};
afterEach(() => document.body.replaceChildren());

// F01 ---------------------------------------------------------------
it('STAC-A02-F01: supports stretch, start, center, end and baseline cross-axis alignment', async () => {
  const el = await mount();
  const map = {
    stretch: 'stretch',
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    baseline: 'baseline',
  };
  for (const [align, expected] of Object.entries(map)) {
    el.align = align;
    await el.updateComplete;
    expect(el.getAlign()).toBe(align);
    expect(css(el, 'align-items')).toBe(expected);
  }
  el.axis = 'row';
  el.align = 'end';
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('flex-end');
});
it('STAC-A02-F01: defaults to stretch when omitted or invalid', async () => {
  const el = await mount();
  expect(el.align).toBe('stretch');
  expect(css(el, 'align-items')).toBe('stretch');
  el.align = 'bogus';
  await el.updateComplete;
  expect(el.getAlign()).toBe('stretch');
  expect(css(el, 'align-items')).toBe('stretch');
});
it('STAC-A02-F01: updates the alignment immediately through property and attribute', async () => {
  const el = await mount();
  el.setAttribute('align', 'center');
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('center');
  el.align = 'start';
  await el.updateComplete;
  expect(el.getAttribute('align')).toBe('start');
  expect(css(el, 'align-items')).toBe('flex-start');
});
it('STAC-A02-F01: keeps DOM and tab order for every alignment', async () => {
  const el = await mount();
  for (const align of ['stretch', 'start', 'center', 'end', 'baseline']) {
    el.align = align;
    await el.updateComplete;
    expect(ids(el)).toBe('c0,c1,c2');
    expect(el.hasAttribute('tabindex')).toBe(false);
    expect(el.querySelector('[tabindex]')).toBeNull();
  }
});

// F02 ---------------------------------------------------------------
it('STAC-A02-F02: supports start, center, end, between, around and evenly justification', async () => {
  const el = await mount();
  const map = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    between: 'space-between',
    around: 'space-around',
    evenly: 'space-evenly',
  };
  for (const [justify, expected] of Object.entries(map)) {
    el.justify = justify;
    await el.updateComplete;
    expect(el.getJustify()).toBe(justify);
    expect(css(el, 'justify-content')).toBe(expected);
  }
});
it('STAC-A02-F02: defaults to start when omitted or invalid', async () => {
  const el = await mount();
  expect(el.justify).toBe('start');
  expect(css(el, 'justify-content')).toBe('flex-start');
  el.justify = 'sideways';
  await el.updateComplete;
  expect(el.getJustify()).toBe('start');
  expect(css(el, 'justify-content')).toBe('flex-start');
});
it('STAC-A02-F02: works in row and column stacks, with one child, and keeps focus order', async () => {
  for (const axis of ['row', 'column']) {
    const one = await mount({ axis, justify: 'between' }, 1);
    expect(css(one, 'flex-direction')).toBe(axis);
    expect(css(one, 'justify-content')).toBe('space-between');
    const many = await mount({ axis, justify: 'between' });
    expect(css(many, 'justify-content')).toBe('space-between');
    expect(ids(many)).toBe('c0,c1,c2');
  }
});

// F03 ---------------------------------------------------------------
it('STAC-A02-F03: center centers both axes and defaults to false', async () => {
  const el = await mount();
  expect(el.center).toBe(false);
  expect(el.hasAttribute('center')).toBe(false);
  el.center = true;
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('center');
  expect(css(el, 'justify-content')).toBe('center');
  expect(el.hasAttribute('center')).toBe(true);
});
it('STAC-A02-F03: restores the prior align and justify when center returns to false', async () => {
  const el = await mount({ align: 'end', justify: 'between' });
  el.setAttribute('center', '');
  await el.updateComplete;
  expect(el.getAlign()).toBe('center');
  expect(el.getJustify()).toBe('center');
  expect(el.align).toBe('end');
  el.setAttribute('center', 'false');
  await el.updateComplete;
  expect(el.center).toBe(false);
  expect(css(el, 'align-items')).toBe('flex-end');
  expect(css(el, 'justify-content')).toBe('space-between');
});
it('STAC-A02-F03: center works in column and row and keeps the reading order', async () => {
  for (const axis of ['column', 'row']) {
    const el = await mount({ axis, center: true });
    expect(css(el, 'flex-direction')).toBe(axis);
    expect(css(el, 'align-items')).toBe('center');
    expect(css(el, 'justify-content')).toBe('center');
    expect(ids(el)).toBe('c0,c1,c2');
    expect(el.hasAttribute('tabindex')).toBe(false);
  }
});

// F04 ---------------------------------------------------------------
it('STAC-A02-F04: styles data-war-align-self start, center, end, stretch and baseline', () => {
  const rules = sheet().replace(/\s+/g, ' ');
  const map = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    stretch: 'stretch',
    baseline: 'baseline',
  };
  for (const [value, expected] of Object.entries(map))
    expect(rules).toContain(
      `::slotted([data-war-align-self='${value}' i]) { align-self: ${expected};`,
    );
});
it('STAC-A02-F04: leaves sibling items on the stack align', async () => {
  const el = await mount({ align: 'start' });
  (el.children[1] as HTMLElement).setAttribute('data-war-align-self', 'end');
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('flex-start');
  expect(el.children[0]!.hasAttribute('data-war-align-self')).toBe(false);
  expect(el.children[2]!.hasAttribute('data-war-align-self')).toBe(false);
  expect(sheet()).not.toContain("data-war-align-self='auto'");
});
it('STAC-A02-F04: works on first and last items, can be removed and keeps tab order', async () => {
  const el = await mount({ axis: 'row' });
  const first = el.children[0] as HTMLElement;
  const last = el.children[2] as HTMLElement;
  first.dataset.warAlignSelf = 'center';
  last.dataset.warAlignSelf = 'end';
  expect(first.getAttribute('data-war-align-self')).toBe('center');
  first.removeAttribute('data-war-align-self');
  expect(first.hasAttribute('data-war-align-self')).toBe(false);
  expect(last.getAttribute('data-war-align-self')).toBe('end');
  expect(ids(el)).toBe('c0,c1,c2');
});

// F05 ---------------------------------------------------------------
it('STAC-A02-F05: justify between in a row puts leading and trailing groups at opposite ends', async () => {
  const el = await mount({ axis: 'row', justify: 'between', align: 'center' });
  expect(css(el, 'flex-direction')).toBe('row');
  expect(css(el, 'justify-content')).toBe('space-between');
  expect(css(el, 'align-items')).toBe('center');
});
it('STAC-A02-F05: keeps the gap as the minimum spacing on narrow widths', async () => {
  const el = await mount({ axis: 'row', justify: 'between', gap: 'lg' });
  expect(css(el, 'column-gap')).toContain('--war-space-lg');
  expect(css(el, 'row-gap')).toContain('--war-space-lg');
  expect(css(el, 'justify-content')).toBe('space-between');
  expect(css(el, 'flex-wrap')).toBe('nowrap');
});
it('STAC-A02-F05: mirrors in rtl through logical flex values and keeps tab order', async () => {
  const el = await mount({ axis: 'row', justify: 'between' });
  el.setAttribute('dir', 'rtl');
  await el.updateComplete;
  expect(css(el, 'justify-content')).toBe('space-between');
  expect(base(el).style.cssText).not.toMatch(/left|right/);
  expect(ids(el)).toBe('c0,c1,c2');
});

// F06 ---------------------------------------------------------------
it('STAC-A02-F06: align baseline sets baseline alignment on a row', async () => {
  const el = await mount({ axis: 'row', align: 'baseline' });
  expect(css(el, 'align-items')).toBe('baseline');
  el.align = 'center';
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('center');
});
it('STAC-A02-F06: baseline works with mixed font sizes and inline elements without altering them', async () => {
  const el = await mount({ axis: 'row', align: 'baseline' }, 0);
  const heading = document.createElement('h2');
  heading.style.fontSize = '20px';
  heading.textContent = 'Title';
  const caption = document.createElement('span');
  caption.style.fontSize = '13px';
  caption.textContent = '12 items';
  el.append(heading, caption);
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('baseline');
  expect(heading.style.fontSize).toBe('20px');
  expect(caption.style.fontSize).toBe('13px');
  expect(el.getItemCount()).toBe(2);
});
it('STAC-A02-F06: baseline applies in ltr and rtl and with wrapped multi-line items', async () => {
  const el = await mount({ axis: 'row', align: 'baseline', wrap: true });
  el.children[0]!.textContent = 'A long label that wraps over several lines';
  for (const dir of ['ltr', 'rtl']) {
    el.setAttribute('dir', dir);
    await el.updateComplete;
    expect(css(el, 'align-items')).toBe('baseline');
  }
  expect(el.getAttribute('align')).toBe('baseline');
});

// F07 ---------------------------------------------------------------
it('STAC-A02-F07: supports stretch, start, center, end, between and around for wrapped lines', async () => {
  const el = await mount({ axis: 'row', wrap: true });
  const map = {
    stretch: 'stretch',
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
    between: 'space-between',
    around: 'space-around',
  };
  for (const [value, expected] of Object.entries(map)) {
    el.alignContent = value;
    await el.updateComplete;
    expect(el.getAlignContent()).toBe(value);
    expect(css(el, 'align-content')).toBe(expected);
  }
  el.setAttribute('align-content', 'center');
  await el.updateComplete;
  expect(el.alignContent).toBe('center');
});
it('STAC-A02-F07: defaults to stretch, falls back on invalid values and applies with wrap', async () => {
  const el = await mount({ axis: 'row', wrap: true });
  expect(el.alignContent).toBe('stretch');
  expect(css(el, 'align-content')).toBe('stretch');
  expect(css(el, 'flex-wrap')).toBe('wrap');
  el.alignContent = 'evenly';
  await el.updateComplete;
  expect(css(el, 'align-content')).toBe('stretch');
});
it('STAC-A02-F07: single-line stacks accept alignContent without errors and keep tab order', async () => {
  const el = await mount({ axis: 'row', alignContent: 'center' });
  expect(css(el, 'flex-wrap')).toBe('nowrap');
  expect(css(el, 'align-content')).toBe('center');
  expect(ids(el)).toBe('c0,c1,c2');
});

// F08 ---------------------------------------------------------------
it('STAC-A02-F08: justify around and evenly distribute with equal space', async () => {
  const el = await mount({ axis: 'row', justify: 'around' });
  expect(css(el, 'justify-content')).toBe('space-around');
  el.justify = 'evenly';
  await el.updateComplete;
  expect(css(el, 'justify-content')).toBe('space-evenly');
});
it('STAC-A02-F08: around and evenly work in horizontal and vertical stacks', async () => {
  for (const axis of ['row', 'column', 'row-reverse', 'column-reverse']) {
    for (const [justify, expected] of [
      ['around', 'space-around'],
      ['evenly', 'space-evenly'],
    ] as const) {
      const el = await mount({ axis, justify });
      expect(css(el, 'justify-content')).toBe(expected);
    }
  }
});
it('STAC-A02-F08: switching between start, between, around and evenly updates immediately and keeps order', async () => {
  const el = await mount({ axis: 'row' });
  for (const justify of ['start', 'between', 'around', 'evenly']) {
    el.justify = justify;
    await el.updateComplete;
    expect(el.getJustify()).toBe(justify);
    expect(ids(el)).toBe('c0,c1,c2');
  }
});

// F09 ---------------------------------------------------------------
it('STAC-A02-F09: justify end and align end align to the end of the main and cross axes', async () => {
  const el = await mount({ axis: 'row', justify: 'end', align: 'end' });
  expect(css(el, 'justify-content')).toBe('flex-end');
  expect(css(el, 'align-items')).toBe('flex-end');
});
it('STAC-A02-F09: end uses flex-end so it mirrors in rtl', async () => {
  const el = await mount({ axis: 'row', justify: 'end' });
  el.setAttribute('dir', 'rtl');
  await el.updateComplete;
  expect(css(el, 'justify-content')).toBe('flex-end');
  expect(base(el).style.cssText).not.toMatch(/\bleft\b|\bright\b/);
});
it('STAC-A02-F09: end alignment preserves gap, wraps on narrow widths and keeps focus order', async () => {
  const el = await mount({
    axis: 'row',
    justify: 'end',
    gap: 'sm',
    wrap: true,
  });
  expect(css(el, 'column-gap')).toContain('--war-space-sm');
  expect(css(el, 'flex-wrap')).toBe('wrap');
  expect(css(el, 'justify-content')).toBe('flex-end');
  expect(ids(el)).toBe('c0,c1,c2');
});

// F10 ---------------------------------------------------------------
it('STAC-A02-F10: stretch is the default and stretches unpinned items in column and row', async () => {
  for (const axis of ['column', 'row']) {
    const el = await mount({ axis });
    expect(css(el, 'align-items')).toBe('stretch');
  }
});
it('STAC-A02-F10: explicit sizes and data-war-align-self override stretch', async () => {
  const el = await mount();
  const item = el.children[0] as HTMLElement;
  item.style.inlineSize = '10rem';
  item.dataset.warAlignSelf = 'start';
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('stretch');
  expect(item.style.inlineSize).toBe('10rem');
  expect(sheet()).toContain("::slotted([data-war-align-self='start' i])");
});
it('STAC-A02-F10: toggling between stretch and start changes only the alignment and keeps hit areas', async () => {
  const el = await mount();
  el.align = 'start';
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('flex-start');
  el.align = 'stretch';
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('stretch');
  expect((el.children[0] as HTMLElement).style.cssText).toBe('');
  expect(sheet()).not.toMatch(/outline:\s*none/);
});

// F11 ---------------------------------------------------------------
it('STAC-A02-F11: responsiveAlign adapts across base, sm, md, lg and xl', async () => {
  const el = await mount({
    responsiveAlign: {
      base: 'start',
      sm: 'center',
      md: 'end',
      lg: 'baseline',
      xl: 'stretch',
    },
  });
  const expected: Array<[number, string]> = [
    [360, 'flex-start'],
    [640, 'center'],
    [768, 'flex-end'],
    [1024, 'baseline'],
    [1280, 'stretch'],
  ];
  for (const [width, value] of expected) {
    el.viewportWidth = width;
    await el.updateComplete;
    expect(css(el, 'align-items')).toBe(value);
  }
});
it('STAC-A02-F11: omitted or invalid keys fall back to the nearest smaller breakpoint and then to align', async () => {
  const el = await mount({
    align: 'end',
    responsiveAlign: { md: 'center', lg: 'bogus' },
    viewportWidth: 1200,
  });
  expect(el.getAlign()).toBe('center');
  el.viewportWidth = 400;
  await el.updateComplete;
  expect(el.getAlign()).toBe('end');
  el.responsiveAlign = 'base:start md:center';
  await el.updateComplete;
  expect(el.getAlign()).toBe('start');
  el.setAttribute('responsive-align', '{"base":"center"}');
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('center');
});
it('STAC-A02-F11: reacts to the window width and to rapid changes without reordering children', async () => {
  const el = await mount({
    responsiveAlign: { base: 'stretch', md: 'center' },
  });
  const original = window.innerWidth;
  window.innerWidth = 500;
  window.dispatchEvent(new Event('resize'));
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('stretch');
  for (const width of [900, 500, 900, 500, 900]) {
    window.innerWidth = width;
    window.dispatchEvent(new Event('resize'));
  }
  await el.updateComplete;
  expect(css(el, 'align-items')).toBe('center');
  expect(ids(el)).toBe('c0,c1,c2');
  window.innerWidth = original;
});

// F12 ---------------------------------------------------------------
it('STAC-A02-F12: an empty stack and empty or whitespace children do not throw or count', async () => {
  const empty = await mount({ justify: 'between' }, 0);
  expect(empty.getItemCount()).toBe(0);
  const el = await mount({ justify: 'between' }, 1);
  const a = document.createElement('div');
  const b = document.createElement('span');
  b.textContent = '   ';
  el.append(a, b, document.createTextNode('  '));
  await slotChanged(el);
  expect(el.getItemCount()).toBe(1);
  expect(a.hasAttribute('data-war-empty')).toBe(true);
  expect(b.hasAttribute('data-war-empty')).toBe(true);
  expect(sheet().replace(/\s+/g, ' ')).toContain(
    '::slotted([data-war-empty]) { display: none;',
  );
});
it('STAC-A02-F12: remaining items keep alignment, spacing and order', async () => {
  const el = await mount({
    axis: 'row',
    align: 'center',
    justify: 'end',
    gap: 'sm',
  });
  const placeholder = document.createElement('div');
  el.insertBefore(placeholder, el.children[1] ?? null);
  await slotChanged(el);
  expect(el.getItemCount()).toBe(3);
  expect(css(el, 'align-items')).toBe('center');
  expect(css(el, 'justify-content')).toBe('flex-end');
  expect(css(el, 'column-gap')).toContain('--war-space-sm');
  expect(ids(el)).toBe('c0,,c1,c2');
});
it('STAC-A02-F12: items that start empty render later and all-empty stacks recover', async () => {
  const a = document.createElement('div');
  const b = document.createElement('div');
  const el = new WarStack();
  el.append(a, b);
  document.body.append(el);
  await el.updateComplete;
  expect(el.getItemCount()).toBe(0);
  expect(a.hasAttribute('data-war-empty')).toBe(true);
  const seen: WarStackItemsChangeDetail[] = [];
  el.addEventListener('war-items-change', (e) =>
    seen.push((e as CustomEvent<WarStackItemsChangeDetail>).detail),
  );
  a.textContent = 'Now visible';
  await tick();
  expect(a.hasAttribute('data-war-empty')).toBe(false);
  expect(el.getItemCount()).toBe(1);
  expect(seen.at(-1)).toEqual({ count: 1, previousCount: 0 });
});
it('STAC-A02-F12: empty placeholders are removed from the layout and sized, kept or focusable ones stay', async () => {
  const el = await mount({}, 0);
  const placeholder = document.createElement('div');
  const spacer = document.createElement('div');
  spacer.style.blockSize = '1rem';
  const kept = document.createElement('div');
  kept.setAttribute('data-war-keep', '');
  const focusable = document.createElement('div');
  focusable.tabIndex = 0;
  el.append(placeholder, spacer, kept, focusable);
  await slotChanged(el);
  expect(placeholder.hasAttribute('data-war-empty')).toBe(true);
  expect(placeholder.hasAttribute('tabindex')).toBe(false);
  expect(spacer.hasAttribute('data-war-empty')).toBe(false);
  expect(kept.hasAttribute('data-war-empty')).toBe(false);
  expect(focusable.hasAttribute('data-war-empty')).toBe(false);
  expect(el.getItemCount()).toBe(3);
});
