import { afterEach, expect, it } from 'vitest';
import { WarSkeleton } from './war-skeleton.js';

async function mount(props: Partial<WarSkeleton> = {}, child?: Node) {
  const el = new WarSkeleton();
  Object.assign(el, { loading: true }, props);
  if (child) el.append(child);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const root = (el: WarSkeleton) => el.shadowRoot!;
const all = (el: WarSkeleton, sel: string) => [
  ...root(el).querySelectorAll<HTMLElement>(sel),
];
const box = (el: WarSkeleton) =>
  root(el).querySelector<HTMLElement>('[part~=placeholder]')!;
const lines = (el: WarSkeleton) => all(el, '[part=line]');
const width = (node: HTMLElement) => node.style.getPropertyValue('inline-size');

afterEach(() => document.body.replaceChildren());

// F01
it('SKEL-A02-F01: renders `lines` horizontal text-line placeholders when variant="text"', async () => {
  const el = await mount({ variant: 'text', lines: 4 });
  expect(lines(el)).toHaveLength(4);
  expect(all(el, '.rect, .circle, .media')).toHaveLength(0);
});
it('SKEL-A02-F01: applies lastLineWidth to the final line only and keeps earlier lines full width', async () => {
  const el = await mount({ lines: 3, lastLineWidth: '65%' });
  expect(lines(el).map(width)).toEqual(['', '', '65%']);
});
it('SKEL-A02-F01: defaults the last line to 70% and ignores it for a single line', async () => {
  const el = await mount({ lines: 3 });
  expect(width(lines(el)[2]!)).toBe('70%');
  const one = await mount({ lines: 1, lastLineWidth: '50%' });
  expect(lines(one).map(width)).toEqual(['']);
});
it('SKEL-A02-F01: updates immediately when lines or lastLineWidth changes', async () => {
  const el = await mount({ lines: 2, lastLineWidth: '40%' });
  el.lines = 5;
  el.lastLineWidth = '90%';
  await el.updateComplete;
  expect(lines(el)).toHaveLength(5);
  expect(width(lines(el)[4]!)).toBe('90%');
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
});
it('SKEL-A02-F01: reads last-line-width from the attribute and keeps lines=6 in a narrow container', async () => {
  const el = await mount({ lines: 6 });
  el.setAttribute('last-line-width', '30%');
  await el.updateComplete;
  expect(lines(el)).toHaveLength(6);
  expect(width(lines(el)[5]!)).toBe('30%');
});

// F02
it('SKEL-A02-F02: renders a rectangular block with the configured width and height', async () => {
  const el = await mount({ variant: 'rect', width: '240px', height: '140px' });
  expect(all(el, '.rect')).toHaveLength(1);
  expect(box(el).style.getPropertyValue('--_w')).toBe('240px');
  expect(box(el).style.getPropertyValue('--_h')).toBe('140px');
});
it('SKEL-A02-F02: supports px, %, rem and auto dimension strings', async () => {
  for (const value of ['10px', '50%', '12rem', 'auto']) {
    const el = await mount({ variant: 'rect', width: value, height: value });
    expect(box(el).style.getPropertyValue('--_w')).toBe(value);
    expect(box(el).style.getPropertyValue('--_h')).toBe(value);
  }
});
it('SKEL-A02-F02: updates dimensions immediately and keeps width 100% with height 48px', async () => {
  const el = await mount({ variant: 'rect', width: '100%', height: '48px' });
  expect(box(el).style.getPropertyValue('--_w')).toBe('100%');
  el.height = '220px';
  await el.updateComplete;
  expect(box(el).style.getPropertyValue('--_h')).toBe('220px');
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
});

// F03
it('SKEL-A02-F03: renders a circular placeholder when variant="circle"', async () => {
  const el = await mount({ variant: 'circle', width: '48px', height: '48px' });
  expect(all(el, '.circle')).toHaveLength(1);
  expect(box(el).style.getPropertyValue('--_d')).toBe('min(48px, 48px)');
});
it('SKEL-A02-F03: derives the diameter from width or height when only one is set', async () => {
  const el = await mount({ variant: 'circle', width: '64px' });
  expect(box(el).style.getPropertyValue('--_d')).toBe('64px');
  el.width = undefined;
  el.height = '32px';
  await el.updateComplete;
  expect(box(el).style.getPropertyValue('--_d')).toBe('32px');
});
it('SKEL-A02-F03: keeps the circle geometry on a radius token and hides it from assistive tech', async () => {
  const el = await mount({ variant: 'circle' });
  expect(box(el).style.getPropertyValue('--_d')).toBe('');
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
  const css = (WarSkeleton.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  expect(css).toContain('border-radius: 50%');
});

// F04
it('SKEL-A02-F04: renders a structured card with a media block and text lines', async () => {
  const el = await mount({ variant: 'card' });
  expect(all(el, '.card .media')).toHaveLength(1);
  expect(lines(el)).toHaveLength(3);
});
it('SKEL-A02-F04: adapts the text line count to lines', async () => {
  const el = await mount({ variant: 'card', lines: 1 });
  expect(lines(el)).toHaveLength(1);
  el.lines = 4;
  await el.updateComplete;
  expect(lines(el)).toHaveLength(4);
});
it('SKEL-A02-F04: reveals the wrapped content when loading becomes false', async () => {
  const el = await mount(
    { variant: 'card', fadeDuration: 0 },
    document.createElement('p'),
  );
  el.loading = false;
  await el.updateComplete;
  expect(box(el).hidden).toBe(true);
  expect(root(el).querySelector<HTMLElement>('[part=content]')!.hidden).toBe(
    false,
  );
  expect(all(el, '.block')).toHaveLength(0);
});

// F05
it('SKEL-A02-F05: renders list rows with a leading circle and text lines', async () => {
  const el = await mount({ variant: 'list-item' });
  expect(all(el, '.list-item .media')).toHaveLength(1);
  expect(lines(el)).toHaveLength(3);
});
it('SKEL-A02-F05: repeats the row across count', async () => {
  const el = await mount({ variant: 'list-item', count: 4 });
  expect(all(el, '[part=item]')).toHaveLength(4);
  el.count = 1;
  await el.updateComplete;
  expect(all(el, '[part=item]')).toHaveLength(1);
});
it('SKEL-A02-F05: reveals loaded rows when loading ends and keeps rows aria-hidden', async () => {
  const el = await mount(
    { variant: 'list-item', count: 5, fadeDuration: 0 },
    document.createElement('ul'),
  );
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(all(el, '[part=item]')).toHaveLength(0);
});

// F06
it('SKEL-A02-F06: applies lineHeight and lineGap to multi-line text', async () => {
  const el = await mount({ lines: 3, lineHeight: '24px', lineGap: '10px' });
  expect(box(el).style.getPropertyValue('--_lh')).toBe('24px');
  expect(box(el).style.getPropertyValue('--_lg')).toBe('10px');
});
it('SKEL-A02-F06: supports px, rem and em strings and drops unsafe values', async () => {
  const el = await mount({ lineHeight: '1.5rem', lineGap: '0.5em' });
  expect(box(el).style.getPropertyValue('--_lh')).toBe('1.5rem');
  expect(box(el).style.getPropertyValue('--_lg')).toBe('0.5em');
  el.lineHeight = 'red; x';
  await el.updateComplete;
  expect(box(el).style.getPropertyValue('--_lh')).toBe('');
});
it('SKEL-A02-F06: updates immediately, accepts lineGap 0px and keeps lines aria-hidden', async () => {
  const el = await mount({ lineGap: '8px' });
  el.lineGap = '0px';
  await el.updateComplete;
  expect(box(el).style.getPropertyValue('--_lg')).toBe('0px');
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
});

// F07
it('SKEL-A02-F07: applies width and height across px, %, rem, em and auto', async () => {
  for (const value of ['120px', '100%', '12rem', '2em', 'auto']) {
    const el = await mount({ variant: 'rect', width: value, height: value });
    expect(box(el).style.getPropertyValue('--_w')).toBe(value);
    expect(box(el).style.getPropertyValue('--_h')).toBe(value);
  }
});
it('SKEL-A02-F07: clears the dimension for null, undefined or an empty string', async () => {
  const el = await mount({ variant: 'rect', width: '10px', height: '10px' });
  for (const empty of [null, undefined, '']) {
    el.width = '10px';
    await el.updateComplete;
    el.width = empty as unknown as string;
    await el.updateComplete;
    expect(box(el).style.getPropertyValue('--_w')).toBe('');
  }
});
it('SKEL-A02-F07: works across variants and keeps the geometry non-focusable', async () => {
  for (const variant of ['rect', 'text', 'circle', 'card', 'list-item']) {
    const el = await mount({ variant, width: '9rem', height: '3rem' });
    expect(box(el).style.getPropertyValue('--_w')).toBe('9rem');
    expect(box(el).getAttribute('aria-hidden')).toBe('true');
    expect(root(el).querySelector('[tabindex]')).toBeNull();
  }
});

// F08
it('SKEL-A02-F08: renders inline with surrounding text when inline is set', async () => {
  const el = await mount({ inline: true, width: '80px', height: '1em' });
  expect(el.hasAttribute('inline')).toBe(true);
  expect(box(el).style.getPropertyValue('--_w')).toBe('80px');
});
it('SKEL-A02-F08: renders as a block container by default and when inline="false"', async () => {
  const el = await mount();
  expect(el.inline).toBe(false);
  expect(el.hasAttribute('inline')).toBe(false);
  el.setAttribute('inline', 'false');
  await el.updateComplete;
  expect(el.inline).toBe(false);
});
it('SKEL-A02-F08: normalizes lines to one when inline and keeps the placeholder aria-hidden', async () => {
  const el = await mount({ inline: true, lines: 4 });
  expect(lines(el)).toHaveLength(1);
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
  el.inline = false;
  await el.updateComplete;
  expect(lines(el)).toHaveLength(4);
});

// F09
function shape(): HTMLElement {
  const div = document.createElement('div');
  div.slot = 'placeholder';
  return div;
}
it('SKEL-A02-F09: shows custom composed placeholder shapes while loading', async () => {
  const el = await mount({}, shape());
  el.append(shape());
  await el.updateComplete;
  expect(all(el, '[part=item]')).toHaveLength(0);
  expect(root(el).querySelector('slot[name=placeholder]')).not.toBeNull();
  expect(box(el).hidden).toBe(false);
});
it('SKEL-A02-F09: hides placeholders and reveals loaded content when loading is false, and again when back to true', async () => {
  const content = document.createElement('p');
  const el = await mount({ fadeDuration: 0 }, shape());
  el.append(content);
  el.loading = false;
  await el.updateComplete;
  expect(box(el).hidden).toBe(true);
  expect(root(el).querySelector<HTMLElement>('[part=content]')!.hidden).toBe(
    false,
  );
  el.loading = true;
  await el.updateComplete;
  expect(box(el).hidden).toBe(false);
  expect(root(el).querySelector<HTMLElement>('[part=content]')!.hidden).toBe(
    true,
  );
});
it('SKEL-A02-F09: shares shimmer styling with slotted shapes and keeps them aria-hidden', async () => {
  const el = await mount({}, shape());
  const css = (WarSkeleton.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  expect(css).toContain("::slotted([slot='placeholder'])");
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
  expect(
    box(el).contains(root(el).querySelector('slot[name=placeholder]')),
  ).toBe(true);
});

// F10
it('SKEL-A02-F10: applies aspect-ratio when aspectRatio is provided', async () => {
  const el = await mount({
    variant: 'rect',
    width: '100%',
    aspectRatio: '16/9',
  });
  expect(box(el).style.getPropertyValue('--_ar')).toBe('16/9');
  expect(all(el, '.rect.ratio')).toHaveLength(1);
});
it('SKEL-A02-F10: clears the ratio when omitted, "none" or invalid', async () => {
  const el = await mount({ variant: 'rect', aspectRatio: '1/1' });
  for (const empty of [undefined, 'none', '', 'x; y']) {
    el.aspectRatio = '4/3';
    await el.updateComplete;
    el.aspectRatio = empty;
    await el.updateComplete;
    expect(box(el).style.getPropertyValue('--_ar')).toBe('');
    expect(all(el, '.ratio')).toHaveLength(0);
  }
});
it('SKEL-A02-F10: follows responsive widths, keeps a fixed height and stays aria-hidden', async () => {
  const el = await mount({
    variant: 'rect',
    width: '50%',
    height: '40px',
    aspectRatio: '4/3',
  });
  expect(box(el).style.getPropertyValue('--_w')).toBe('50%');
  expect(box(el).style.getPropertyValue('--_h')).toBe('40px');
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
  const card = await mount({ variant: 'card', aspectRatio: '1' });
  expect(all(card, '.card .ratio.media')).toHaveLength(1);
});

// F11
it('SKEL-A02-F11: applies individual widths from lineWidths', async () => {
  const el = await mount({
    lines: 4,
    lineWidths: ['100%', '92%', '78%', '55%'],
  });
  expect(lines(el).map(width)).toEqual(['100%', '92%', '78%', '55%']);
});
it('SKEL-A02-F11: falls back to full width and lastLineWidth beyond the array', async () => {
  const el = await mount({
    lines: 4,
    lineWidths: ['90%'],
    lastLineWidth: '40%',
  });
  expect(lines(el).map(width)).toEqual(['90%', '', '', '40%']);
  el.lineWidths = [];
  await el.updateComplete;
  expect(lines(el).map(width)).toEqual(['', '', '', '40%']);
});
it('SKEL-A02-F11: updates immediately, parses the attribute and keeps lines aria-hidden', async () => {
  const el = await mount({ lines: 2 });
  el.setAttribute('line-widths', '["60%","30%"]');
  await el.updateComplete;
  expect(lines(el).map(width)).toEqual(['60%', '30%']);
  el.setAttribute('line-widths', '50%, 20%');
  await el.updateComplete;
  expect(lines(el).map(width)).toEqual(['50%', '20%']);
  el.setAttribute('line-widths', '[broken');
  await el.updateComplete;
  expect(lines(el).map(width)).toEqual(['', '70%']);
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
});

// F12
it('SKEL-A02-F12: switches across every variant at runtime', async () => {
  const el = await mount({ lines: 2 });
  const seen: Record<string, string> = {
    text: '.line',
    rect: '.rect',
    circle: '.circle',
    card: '.card',
    'list-item': '.list-item',
  };
  for (const [variant, selector] of Object.entries(seen)) {
    el.variant = variant;
    await el.updateComplete;
    expect(all(el, selector).length).toBeGreaterThan(0);
  }
});
it('SKEL-A02-F12: removes the previous variant markup, including card to circle', async () => {
  const el = await mount({ variant: 'card', lines: 4 });
  el.variant = 'circle';
  await el.updateComplete;
  expect(lines(el)).toHaveLength(0);
  expect(all(el, '.card, .media')).toHaveLength(0);
  expect(all(el, '[part=item]')).toHaveLength(1);
});
it('SKEL-A02-F12: preserves loading and animation across variant changes and keeps aria-hidden', async () => {
  const el = await mount({ animation: 'pulse', variant: 'rect' });
  el.variant = 'list-item';
  await el.updateComplete;
  expect(el.loading).toBe(true);
  expect(el.animation).toBe('pulse');
  expect(el.getAttribute('animation')).toBe('pulse');
  expect(box(el).getAttribute('aria-hidden')).toBe('true');
});
