import { afterEach, expect, it } from 'vitest';
import { WarSkeleton } from './war-skeleton.js';

async function mount(props: Partial<WarSkeleton> = {}, ...kids: Node[]) {
  const el = new WarSkeleton();
  Object.assign(el, { loading: true }, props);
  el.append(...kids);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const tag = (name: string, text = '') => {
  const node = document.createElement(name);
  node.textContent = text;
  return node;
};
const root = (el: WarSkeleton) => el.shadowRoot!;
const q = (el: WarSkeleton, sel: string) =>
  root(el).querySelector<HTMLElement>(sel)!;
const qa = (el: WarSkeleton, sel: string) => [
  ...root(el).querySelectorAll<HTMLElement>(sel),
];
const placeholder = (el: WarSkeleton) => q(el, '[part~=placeholder]');
const content = (el: WarSkeleton) => q(el, '[part=content]');
const toggle = async (el: WarSkeleton, loading: boolean) => {
  el.loading = loading;
  await el.updateComplete;
};

afterEach(() => document.body.replaceChildren());

// F01
it('SKEL-A03-F01: displays placeholders while loading and reveals slotted content when loading="false"', async () => {
  const el = await mount({}, tag('article', 'Hi'));
  expect(placeholder(el).hidden).toBe(false);
  expect(content(el).hidden).toBe(true);
  await toggle(el, false);
  expect(placeholder(el).hidden).toBe(true);
  expect(content(el).hidden).toBe(false);
});
it('SKEL-A03-F01: keeps slotted content intact and functional after loading ends', async () => {
  const button = tag('button', 'Go');
  const input = document.createElement('input');
  let clicks = 0;
  button.addEventListener('click', () => clicks++);
  const el = await mount({}, button, input, tag('war-skeleton'));
  input.value = 'draft';
  await toggle(el, false);
  button.click();
  expect(clicks).toBe(1);
  expect(input.value).toBe('draft');
  expect([...el.children]).toContain(button);
  expect(button.parentElement).toBe(el);
});
it('SKEL-A03-F01: updates immediately on loading changes and exposes placeholders as aria-hidden only while loading', async () => {
  const el = await mount({}, tag('p', 'x'));
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
  expect(el.getAttribute('aria-busy')).toBe('true');
  await toggle(el, false);
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(content(el).getAttribute('aria-hidden')).toBeNull();
  await toggle(el, true);
  expect(content(el).hidden).toBe(true);
});

// F02
it('SKEL-A03-F02: preserves slotted child DOM state across loading refresh cycles when keepMounted', async () => {
  const input = document.createElement('input');
  const el = await mount({ keepMounted: true }, input);
  input.value = 'draft';
  await toggle(el, false);
  await toggle(el, true);
  expect(input.isConnected).toBe(true);
  expect(input.value).toBe('draft');
  expect(content(el).hidden).toBe(false);
  expect(content(el).classList.contains('kept')).toBe(true);
});
it('SKEL-A03-F02: defaults to keepMounted=false and replaces the content with display none', async () => {
  const el = await mount({}, tag('input'));
  expect(el.keepMounted).toBe(false);
  expect(el.hasAttribute('keep-mounted')).toBe(false);
  expect(content(el).hidden).toBe(true);
  expect(content(el).classList.contains('kept')).toBe(false);
  el.setAttribute('keep-mounted', '');
  expect(el.keepMounted).toBe(true);
  el.setAttribute('keep-mounted', 'false');
  expect(el.keepMounted).toBe(false);
});
it('SKEL-A03-F02: keeps placeholders aria-hidden and kept content inert so it adds no tab stops', async () => {
  const el = await mount({ keepMounted: true }, tag('button', 'Go'));
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
  expect(content(el).hasAttribute('inert')).toBe(true);
  await toggle(el, false);
  expect(content(el).hasAttribute('inert')).toBe(false);
  expect(content(el).classList.contains('kept')).toBe(false);
});
it('SKEL-A03-F02: toggling keepMounted while loading switches between hidden and kept immediately', async () => {
  const input = document.createElement('input');
  const el = await mount({}, input);
  input.value = 'a';
  el.keepMounted = true;
  await el.updateComplete;
  expect(content(el).hidden).toBe(false);
  el.keepMounted = false;
  await el.updateComplete;
  expect(content(el).hidden).toBe(true);
  expect(input.value).toBe('a');
  expect(content(el).hasAttribute('inert')).toBe(true);
});

// F03
function table() {
  const t = tag('table');
  const body = tag('tbody');
  for (let r = 0; r < 5; r++) {
    const row = tag('tr');
    for (let c = 0; c < 4; c++) {
      const cell = tag('td');
      const sk = new WarSkeleton();
      sk.loading = true;
      sk.variant = 'text';
      sk.width = c === 0 ? '4rem' : '50%';
      sk.lines = 1;
      cell.append(sk, tag('span', `r${r}c${c}`));
      row.append(cell);
    }
    body.append(row);
  }
  t.append(body);
  document.body.append(t);
  return [...t.querySelectorAll('war-skeleton')] as WarSkeleton[];
}
it('SKEL-A03-F03: renders a placeholder in every cell of a 5x4 table while loading', async () => {
  const cells = table();
  await Promise.all(cells.map((c) => c.updateComplete));
  expect(cells).toHaveLength(20);
  expect(cells.every((c) => qa(c, '[part=line]').length === 1)).toBe(true);
  expect(cells.every((c) => c.parentElement!.tagName === 'TD')).toBe(true);
});
it('SKEL-A03-F03: transitions to the real cell content when loading="false"', async () => {
  const cells = table();
  await Promise.all(cells.map((c) => c.updateComplete));
  for (const c of cells) c.loading = false;
  await Promise.all(cells.map((c) => c.updateComplete));
  expect(cells.every((c) => placeholder(c).hidden)).toBe(true);
  expect(cells.every((c) => qa(c, '[part=line]').length === 0)).toBe(true);
});
it('SKEL-A03-F03: keeps cell placeholders aria-hidden, themed by tokens, and compact in narrow columns', async () => {
  const cells = table();
  await Promise.all(cells.map((c) => c.updateComplete));
  expect(placeholder(cells[0]!).getAttribute('aria-hidden')).toBe('true');
  expect(placeholder(cells[0]!).style.getPropertyValue('--_w')).toBe('4rem');
  const css = (WarSkeleton.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  expect(css).toContain(
    'var(--war-skeleton-color, var(--war-color-border-subtle))',
  );
  expect(document.querySelector('table')!.rows).toHaveLength(5);
});

// F04
async function profile(loading = true) {
  const head = tag('header');
  const avatar = new WarSkeleton();
  Object.assign(avatar, { loading, variant: 'circle', width: '48px' });
  const bio = new WarSkeleton();
  Object.assign(bio, { loading, variant: 'text', lines: 3 });
  bio.append(tag('p', 'A very long biography '.repeat(10)));
  head.append(avatar, bio);
  document.body.append(head);
  await Promise.all([avatar.updateComplete, bio.updateComplete]);
  return { avatar, bio };
}
it('SKEL-A03-F04: combines a circular avatar and multi-line text skeletons in a profile layout', async () => {
  const { avatar, bio } = await profile();
  expect(avatar.getVariant()).toBe('circle');
  expect(qa(avatar, '.circle')).toHaveLength(1);
  expect(qa(bio, '[part=line]')).toHaveLength(3);
});
it('SKEL-A03-F04: reveals the profile content when loading="false", even with long bios', async () => {
  const { avatar, bio } = await profile();
  await toggle(avatar, false);
  await toggle(bio, false);
  expect(qa(bio, '[part=line]')).toHaveLength(0);
  expect(content(bio).hidden).toBe(false);
  expect(bio.textContent).toContain('biography');
});
it('SKEL-A03-F04: marks all profile placeholders aria-hidden and uses theme tokens only', async () => {
  const { avatar, bio } = await profile();
  expect(placeholder(avatar).getAttribute('aria-hidden')).toBe('true');
  expect(placeholder(bio).getAttribute('aria-hidden')).toBe('true');
  expect(placeholder(bio).outerHTML).not.toMatch(/#[0-9a-f]{3,6}|rgb\(/i);
});

// F05
it('SKEL-A03-F05: renders updated slotted content immediately when children mutate while loaded', async () => {
  const p = tag('p', 'one');
  const el = await mount({ loading: false }, p);
  p.textContent = 'two';
  expect(el.textContent).toBe('two');
  expect(content(el).hidden).toBe(false);
  expect(el.hasContent).toBe(true);
});
it('SKEL-A03-F05: keeps placeholders hidden while loaded and children change', async () => {
  const el = await mount({ loading: false }, tag('p', 'a'));
  el.append(tag('p', 'b'));
  await el.updateComplete;
  expect(placeholder(el).hidden).toBe(true);
  expect(qa(el, '[part=item]')).toHaveLength(0);
  expect(el.getPlaceholderCount()).toBe(0);
});
it('SKEL-A03-F05: handles adding, removing and replacing all slotted nodes', async () => {
  const first = tag('p', 'a');
  const el = await mount({ loading: false }, first);
  first.remove();
  el.dispatchEvent(new Event('x'));
  await el.updateComplete;
  expect(el.hasContent).toBe(false);
  el.replaceChildren(tag('b', 'x'), tag('i', 'y'));
  expect(el.hasContent).toBe(true);
  expect(el.children).toHaveLength(2);
  expect(content(el).hidden).toBe(false);
});
it('SKEL-A03-F05: leaves updated content exposed to assistive technology', async () => {
  const el = await mount({ loading: false }, tag('p', 'a'));
  expect(content(el).getAttribute('aria-hidden')).toBeNull();
  expect(content(el).hasAttribute('inert')).toBe(false);
  expect(el.getAttribute('aria-busy')).toBe('false');
});

// F06
it('SKEL-A03-F06: getVariant returns the normalized variant', async () => {
  const el = await mount({ variant: 'card' });
  expect(el.getVariant()).toBe('card');
  el.variant = 'bogus';
  expect(el.getVariant()).toBe('text');
  el.variant = undefined as unknown as string;
  expect(el.getVariant()).toBe('text');
});
it('SKEL-A03-F06: getLineCount returns the normalized count for invalid, negative and large values', async () => {
  const el = await mount({ lines: 4 });
  expect(el.getLineCount()).toBe(4);
  el.lines = -3;
  expect(el.getLineCount()).toBe(1);
  el.lines = 0;
  expect(el.getLineCount()).toBe(1);
  el.lines = Number.NaN;
  expect(el.getLineCount()).toBe(3);
  el.lines = 99;
  expect(el.getLineCount()).toBe(20);
  el.lines = 2.7;
  expect(el.getLineCount()).toBe(2);
  el.lines = 5;
  el.inline = true;
  expect(el.getLineCount()).toBe(1);
});
it('SKEL-A03-F06: getters update immediately and are passive', async () => {
  const el = await mount({ variant: 'rect', lines: 2 });
  const before = root(el).innerHTML;
  el.variant = 'circle';
  el.lines = 6;
  expect([el.getVariant(), el.getLineCount(), el.isLoading()]).toEqual([
    'circle',
    6,
    true,
  ]);
  el.loading = false;
  expect(el.isLoading()).toBe(false);
  expect(before).toBe(root(el).innerHTML);
  expect(el.getAttribute('aria-live')).toBeNull();
});

// F07
async function article(loading: boolean) {
  const view = tag('article');
  const hero = new WarSkeleton();
  Object.assign(hero, { loading, variant: 'rect', aspectRatio: '16/9' });
  const title = new WarSkeleton();
  Object.assign(title, { loading, variant: 'text', lines: 1, width: '60%' });
  const body = new WarSkeleton();
  Object.assign(body, {
    loading,
    variant: 'text',
    lines: 4,
    lastLineWidth: '40%',
  });
  body.append(tag('p', 'Body'));
  view.append(hero, title, body);
  document.body.append(view);
  await Promise.all([hero, title, body].map((s) => s.updateComplete));
  return { hero, title, body };
}
it('SKEL-A03-F07: renders hero, headline and four paragraph lines while loading', async () => {
  const { hero, title, body } = await article(true);
  expect(qa(hero, '.rect')).toHaveLength(1);
  expect(qa(title, '[part=line]')).toHaveLength(1);
  expect(qa(body, '[part=line]')).toHaveLength(4);
  expect(
    qa(body, '[part=line]')[3]!.style.getPropertyValue('inline-size'),
  ).toBe('40%');
});
it('SKEL-A03-F07: transitions to the article when loading="false"', async () => {
  const { hero, title, body } = await article(true);
  for (const s of [hero, title, body]) await toggle(s, false);
  expect([hero, title, body].map((s) => placeholder(s).hidden)).toEqual([
    true,
    true,
    true,
  ]);
  expect(body.textContent).toBe('Body');
});
it('SKEL-A03-F07: keeps article placeholders aria-hidden and fluid for a 360px viewport', async () => {
  const { hero, body } = await article(true);
  expect(placeholder(hero).getAttribute('aria-hidden')).toBe('true');
  expect(placeholder(hero).style.getPropertyValue('--_ar')).toBe('16/9');
  expect(placeholder(body).style.getPropertyValue('--_w')).toBe('');
});

// F08
async function tiles(loading: boolean) {
  const grid = tag('div');
  const list: WarSkeleton[] = [];
  for (const value of ['12', '34', '56']) {
    const tile = new WarSkeleton();
    Object.assign(tile, {
      loading,
      variant: 'rect',
      height: '2.5rem',
      width: '50%',
    });
    tile.append(tag('strong', value));
    grid.append(tile);
    list.push(tile);
  }
  document.body.append(grid);
  await Promise.all(list.map((t) => t.updateComplete));
  return list;
}
it('SKEL-A03-F08: renders balanced value placeholders for each KPI tile while loading', async () => {
  const list = await tiles(true);
  const sizes = list.map((t) => placeholder(t).style.cssText);
  expect(new Set(sizes).size).toBe(1);
  expect(list.every((t) => qa(t, '.rect').length === 1)).toBe(true);
});
it('SKEL-A03-F08: reveals metric values with a reserved height so the grid does not shift', async () => {
  const list = await tiles(true);
  for (const t of list) await toggle(t, false);
  expect(list.map((t) => t.textContent)).toEqual(['12', '34', '56']);
  expect(content(list[0]!).style.getPropertyValue('--_h')).toBe('2.5rem');
});
it('SKEL-A03-F08: keeps KPI placeholders aria-hidden and values visible once loaded', async () => {
  const list = await tiles(true);
  expect(placeholder(list[0]!).getAttribute('aria-hidden')).toBe('true');
  await toggle(list[0]!, false);
  expect(content(list[0]!).hidden).toBe(false);
  expect(content(list[0]!).getAttribute('aria-hidden')).toBeNull();
});

// F09
async function gallery(loading: boolean) {
  const el = new WarSkeleton();
  Object.assign(el, { loading, variant: 'rect', aspectRatio: '1/1', count: 6 });
  el.append(tag('img'));
  document.body.append(el);
  await el.updateComplete;
  return el;
}
it('SKEL-A03-F09: renders six proportional media placeholders with the given aspect ratio', async () => {
  const el = await gallery(true);
  expect(qa(el, '.rect.ratio')).toHaveLength(6);
  expect(placeholder(el).style.getPropertyValue('--_ar')).toBe('1/1');
  el.aspectRatio = '4/3';
  await el.updateComplete;
  expect(placeholder(el).style.getPropertyValue('--_ar')).toBe('4/3');
});
it('SKEL-A03-F09: reveals the gallery when loading="false"', async () => {
  const el = await gallery(true);
  await toggle(el, false);
  expect(qa(el, '.rect')).toHaveLength(0);
  expect(content(el).hidden).toBe(false);
  expect(el.getPlaceholderCount()).toBe(0);
});
it('SKEL-A03-F09: marks media placeholders aria-hidden and ignores unsafe ratios', async () => {
  const el = await gallery(true);
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
  el.aspectRatio = 'calc(1/0)';
  await el.updateComplete;
  expect(placeholder(el).style.getPropertyValue('--_ar')).toBe('');
});

// F10
it('SKEL-A03-F10: clears placeholders when loading="false" even with no slotted children', async () => {
  const el = await mount({});
  expect(el.hasContent).toBe(false);
  expect(qa(el, '[part=item]').length).toBeGreaterThan(0);
  await toggle(el, false);
  expect(qa(el, '[part=item]')).toHaveLength(0);
  expect(placeholder(el).hidden).toBe(true);
  expect(content(el).hasAttribute('data-empty')).toBe(true);
});
it('SKEL-A03-F10: toggling loading without children never throws and mounting loaded is clean', async () => {
  const loaded = await mount({ loading: false });
  expect(qa(loaded, '[part=item]')).toHaveLength(0);
  expect(loaded.getPlaceholderCount()).toBe(0);
  await expect(
    (async () => {
      for (let i = 0; i < 4; i++) await toggle(loaded, i % 2 === 0);
    })(),
  ).resolves.toBeUndefined();
});
it('SKEL-A03-F10: restores placeholders when loading returns to true and keeps aria-busy accurate', async () => {
  const el = await mount({ loading: false });
  expect(el.getAttribute('aria-busy')).toBe('false');
  await toggle(el, true);
  expect(qa(el, '[part=item]')).toHaveLength(1);
  expect(el.getAttribute('aria-busy')).toBe('true');
  await toggle(el, false);
  expect(el.getAttribute('aria-busy')).toBe('false');
});

// F11
async function form(loading: boolean) {
  const label = new WarSkeleton();
  Object.assign(label, { loading, variant: 'text', lines: 1, width: '30%' });
  const field = new WarSkeleton();
  Object.assign(field, { loading, variant: 'rect', height: '2.5rem' });
  const real = tag('label', 'Name');
  const input = document.createElement('input');
  real.append(input);
  field.append(real);
  document.body.append(label, field);
  await Promise.all([label.updateComplete, field.updateComplete]);
  return { label, field, input, real };
}
it('SKEL-A03-F11: renders label and input placeholders while loading', async () => {
  const { label, field } = await form(true);
  expect(qa(label, '[part=line]')).toHaveLength(1);
  expect(qa(field, '.rect')).toHaveLength(1);
  expect(content(field).hidden).toBe(true);
});
it('SKEL-A03-F11: reveals the labeled form control when loading="false"', async () => {
  const { field, input, real } = await form(true);
  await toggle(field, false);
  expect(content(field).hidden).toBe(false);
  expect(input.closest('label')).toBe(real);
  expect(real.textContent).toBe('Name');
});
it('SKEL-A03-F11: keeps decorative placeholders aria-hidden and the hidden input out of the tab order', async () => {
  const { label, field } = await form(true);
  expect(placeholder(label).getAttribute('aria-hidden')).toBe('true');
  expect(placeholder(field).getAttribute('aria-hidden')).toBe('true');
  expect(content(field).hasAttribute('inert')).toBe(true);
});

// F12
it('SKEL-A03-F12: hides placeholder elements when loading becomes false', async () => {
  const el = await mount({ variant: 'card', count: 3 }, tag('p', 'x'));
  expect(el.getPlaceholderCount()).toBe(3);
  await toggle(el, false);
  expect(el.getPlaceholderCount()).toBe(0);
  expect(placeholder(el).hidden).toBe(true);
});
it('SKEL-A03-F12: leaves zero placeholder shapes in the shadow tree once loaded', async () => {
  const el = await mount({ variant: 'list-item', count: 4 });
  await toggle(el, false);
  expect(qa(el, '.block, [part=item], [part=line], [part=media]')).toHaveLength(
    0,
  );
  const custom = tag('div');
  custom.slot = 'placeholder';
  const wrap = await mount({}, custom);
  expect(wrap.getPlaceholderCount()).toBe(1);
  await toggle(wrap, false);
  expect(wrap.getPlaceholderCount()).toBe(0);
});
it('SKEL-A03-F12: restores placeholders on loading=true and keeps aria-busy right across rapid wave toggles', async () => {
  const el = await mount({ animation: 'wave', count: 2 });
  for (let i = 0; i < 5; i++) await toggle(el, i % 2 === 0);
  expect(el.loading).toBe(true);
  expect(el.getPlaceholderCount()).toBe(2);
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
  await toggle(el, false);
  expect(el.getPlaceholderCount()).toBe(0);
  expect(el.getAttribute('aria-busy')).toBe('false');
});
