import { setDevMode } from '@warlockcode/warui';
import {
  check,
  choice,
  position,
  rows,
  scroll,
  shadow,
  watch,
  type Context,
} from './scroll-area-example.js';

const attribute = (c: Context, part: string, name: string) =>
  shadow(c.element, part)!.getAttribute(name) ?? 'none';
export const key = (c: Context, name: string) =>
  shadow(c.element, 'viewport')!.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, cancelable: true }),
  );

export const f01 = scroll({
  id: 'SCRO-A05-F01',
  title: 'Keyboard-focusable viewport when content overflows',
  expected:
    'The viewport has tabindex="0" only while there is something to scroll.',
  controls: [choice('count', 'Rows', '30', ['2', '30'])],
  setup(c) {
    c.element.innerHTML = rows(Number(c.values.count));
    c.element.recalculate();
    watch(
      c,
      'Viewport',
      () => `tabindex = ${attribute(c, 'viewport', 'tabindex')}`,
    );
  },
});

export const f02 = scroll({
  id: 'SCRO-A05-F02',
  title: 'Full keyboard scroll navigation',
  expected:
    'Arrows, PageUp/PageDown, Home, End and Space move the focused list.',
  controls: [choice('ratio', 'Page step ratio', '0.9', ['0.5', '0.9'])],
  from: (v) => ({ pageStepRatio: Number(v.ratio) }),
  content: rows(60),
  setup(c) {
    for (const name of ['ArrowDown', 'PageDown', 'End', 'Home'])
      c.button(name, () => key(c, name));
    watch(c, 'State', position);
  },
});

export const f03 = scroll({
  id: 'SCRO-A05-F03',
  title: 'Decorative tracks or role="scrollbar" mode',
  expected:
    'By default the bars are aria-hidden; accessibleScrollbars exposes role, value and orientation.',
  controls: [check('accessible', 'Accessible scrollbars', true)],
  from: (v) => ({ accessibleScrollbars: v.accessible }),
  setup(c) {
    c.button('Middle', () => c.element.scrollTo({ top: 200 }));
    watch(c, 'Vertical bar', () =>
      ['role', 'aria-hidden', 'aria-valuenow', 'aria-controls']
        .map((name) => `${name}=${attribute(c, 'scrollbar-y', name)}`)
        .join(' '),
    );
  },
});

export const f04 = scroll({
  id: 'SCRO-A05-F04',
  title: 'High-contrast focus ring on the viewport',
  expected: 'Focus the list: the ring uses the colour and width tokens.',
  controls: [choice('width', 'Ring width', '3px', ['2px', '3px', '6px'])],
  setup(c) {
    c.element.style.setProperty(
      '--war-scroll-focus-ring-width',
      String(c.values.width),
    );
    c.button('Focus list', () =>
      shadow(c.element, 'viewport')!.focus({
        focusVisible: true,
      } as FocusOptions),
    );
  },
});

export const f05 = scroll({
  id: 'SCRO-A05-F05',
  title: 'Reduced motion: instant scroll and no fades',
  expected:
    'With the system setting on, smooth moves become instant unless respect is turned off.',
  controls: [check('respect', 'Respect reduced motion', true)],
  from: (v) => ({ respectReducedMotion: v.respect, smooth: true }),
  setup(c) {
    c.button('Go to bottom', () => c.element.scrollToBottom());
    const system = matchMedia('(prefers-reduced-motion: reduce)').matches;
    watch(
      c,
      'Motion',
      () =>
        `system reduce: ${system}; ${c.element.hasAttribute('data-reduced-motion') ? 'instant' : 'animated'}`,
    );
  },
});

export const f06 = scroll({
  id: 'SCRO-A05-F06',
  title: 'Windows High Contrast scrollbar adaptation',
  expected:
    'forcedColors applies the same system-colour rules used under forced-colors: active.',
  controls: [check('forced', 'Forced colours preview', true)],
  from: (v) => ({ forcedColors: v.forced, scrollbarVisibility: 'always' }),
});

export const f07 = scroll({
  id: 'SCRO-A05-F07',
  title: 'Non-text contrast on thumbs and shadows',
  expected:
    'The default thumb mixes the text colour so it stays visible; tokens override it.',
  controls: [choice('theme', 'Theme', 'light', ['light', 'dark'])],
  from: (v) => ({
    theme: v.theme,
    scrollbarVisibility: 'always',
    variant: 'classic',
    scrollShadows: 'shadow',
  }),
});

export const f08 = scroll({
  id: 'SCRO-A05-F08',
  title: 'Polite boundary and progress announcements',
  expected: 'The live region announces the edges and the scrolled percentage.',
  controls: [check('announce', 'Announce boundaries', true)],
  from: (v) => ({ announceBoundaries: v.announce, autoHideDelay: 200 }),
  setup(c) {
    const out = c.panel('Live region');
    const live = c.element.shadowRoot!.querySelector('[role="status"].sr')!;
    new MutationObserver(
      () => (out.textContent = live.textContent!.trim()),
    ).observe(live, { subtree: true, childList: true, characterData: true });
    c.button('Middle', () => c.element.scrollTo({ top: 200 }));
    c.button('Bottom', () => c.element.scrollToBottom());
    c.button('announce()', () => c.element.announce('Custom message'));
  },
});

export const f09 = scroll({
  id: 'SCRO-A05-F09',
  title: 'Focus follows into view',
  expected: 'Focusing an off-screen button scrolls it in, clear of the inset.',
  controls: [choice('inset', 'Inset', '40', ['0', '40'])],
  from: (v) => ({ insetTop: Number(v.inset), insetBottom: Number(v.inset) }),
  content: `${rows(14)}<button type="button" id="far">Far button</button>${rows(10)}`,
  setup(c) {
    c.button('Focus the far button', () => {
      const far = c.element.querySelector<HTMLElement>('#far')!;
      far.focus({ preventScroll: true });
      c.element.scrollToElement(far, { block: 'nearest' });
    });
    watch(c, 'State', position);
  },
});

export const f10 = scroll({
  id: 'SCRO-A05-F10',
  title: 'Larger thumb hit target',
  expected:
    'A thin bar widens on hover and its thumb catches the pointer beyond what is drawn.',
  controls: [choice('hit', 'Hit size', '2rem', ['1rem', '2rem'])],
  props: { thickness: 4, hoverSize: 14, scrollbarVisibility: 'always' },
  setup(c) {
    c.element.style.setProperty('--war-scroll-hit-size', String(c.values.hit));
  },
});

export const f11 = scroll({
  id: 'SCRO-A05-F11',
  title: 'Text zoom and 320px reflow safety',
  expected:
    'At 200% text and 320px width the text wraps, nothing is clipped sideways and bars update.',
  controls: [
    choice('font', 'Text size', '200%', ['100%', '200%']),
    choice('width', 'Width', '320px', ['320px', '480px']),
  ],
  content: `<p style="padding:0.5rem">${'Long paragraphs wrap instead of forcing a horizontal bar. '.repeat(8)}</p>`,
  setup(c) {
    c.element.style.fontSize = String(c.values.font);
    c.element.style.inlineSize = String(c.values.width);
    watch(c, 'Metrics', () => JSON.stringify(c.element.getMetrics()));
  },
});

export const f12 = scroll({
  id: 'SCRO-A05-F12',
  title: 'Development accessibility diagnostics',
  expected:
    'In development mode a scrolling region without a label logs a warning.',
  controls: [check('labelled', 'Has a label', false)],
  async setup(c) {
    const out = c.panel('Console');
    const warn = console.warn;
    const seen = new Set<string>();
    console.warn = (...args: unknown[]) => seen.add(args.join(' '));
    try {
      setDevMode(true);
      c.element.label = c.values.labelled ? 'Feed' : '';
      c.element.requestUpdate();
      await c.element.updateComplete;
    } finally {
      setDevMode(false);
      console.warn = warn;
    }
    out.textContent = [...seen].join('\n') || 'no warnings';
  },
});
