import { canvas, check, choice, scroll } from './scroll-area-example.js';

const shown = { scrollbarVisibility: 'always' as const };
const sheet = (
  doc: Document,
  target: HTMLElement,
  element: HTMLElement,
  css: string,
) => {
  element.classList.add('styled-demo');
  const style = doc.createElement('style');
  style.textContent = css;
  target.append(style);
};

export const f01 = scroll({
  id: 'SCRO-A06-F01',
  title: 'Semantic --war-scroll-* tokens',
  expected: 'Each token changes its piece: size, thumb, track and radius.',
  controls: [
    choice('size', '--war-scroll-size', '14px', ['6px', '14px', '22px']),
    choice('radius', '--war-scroll-radius', '2px', ['2px', '999px']),
    check('tint', 'Tinted track and thumb', true),
  ],
  props: shown,
  setup({ element, values }) {
    element.style.setProperty('--war-scroll-size', String(values.size));
    element.style.setProperty('--war-scroll-radius', String(values.radius));
    if (values.tint) {
      element.style.setProperty(
        '--war-scroll-thumb-bg',
        'var(--war-color-primary)',
      );
      element.style.setProperty(
        '--war-scroll-track-bg',
        'var(--war-color-warning)',
      );
    }
  },
});

export const f02 = scroll({
  id: 'SCRO-A06-F02',
  title: 'Light and dark theme synchronization',
  expected: 'auto follows the page tokens; light and dark force a scheme.',
  controls: [choice('theme', 'Theme', 'dark', ['auto', 'light', 'dark'])],
  from: (v) => ({ theme: v.theme }),
  props: shown,
});

export const f03 = scroll({
  id: 'SCRO-A06-F03',
  title: 'CSS shadow parts styling',
  expected: 'Rules on ::part() restyle viewport, bars, thumbs and corner.',
  controls: [check('styled', 'Apply parts', true)],
  props: { ...shown, orientation: 'both' },
  content: canvas(),
  setup({ element, doc, target, values }) {
    if (values.styled)
      sheet(
        doc,
        target,
        element,
        `.styled-demo::part(viewport){padding:8px}.styled-demo::part(thumb-y){background:var(--war-color-danger)}.styled-demo::part(thumb-x){background:var(--war-color-success)}.styled-demo::part(corner){background:var(--war-color-primary)}`,
      );
  },
});

export const f04 = scroll({
  id: 'SCRO-A06-F04',
  title: 'Visual style presets',
  expected:
    'overlay floats, classic reserves a gutter, minimal is a hairline, hidden draws none.',
  controls: [
    choice('variant', 'Variant', 'classic', [
      'overlay',
      'classic',
      'minimal',
      'hidden',
    ]),
  ],
  from: (v) => ({ variant: v.variant }),
});

export const f05 = scroll({
  id: 'SCRO-A06-F05',
  title: 'Brand and accent thumb colour',
  expected:
    'The thumb takes the primary, accent or custom --war-scroll-accent colour.',
  controls: [
    choice('color', 'Colour', 'primary', ['neutral', 'primary', 'accent']),
    check('custom', 'Custom accent', false),
  ],
  from: (v) => ({ color: v.color }),
  props: { ...shown, size: 'lg' },
  setup({ element, values }) {
    if (values.custom)
      element.style.setProperty(
        '--war-scroll-accent',
        'var(--war-color-danger)',
      );
  },
});

export const f06 = scroll({
  id: 'SCRO-A06-F06',
  title: 'Shadow DOM encapsulation',
  expected:
    'A hostile page rule for .thumb and divs does not reach the bars; the native bar is suppressed.',
  controls: [check('hostile', 'Add page CSS', true)],
  props: shown,
  setup({ element, doc, target, values, panel }) {
    if (values.hostile)
      sheet(
        doc,
        target,
        element,
        `.styled-demo ~ * [part], [part~="thumb"] { display: none }`,
      );
    const viewport = element.shadowRoot!.querySelector('[part~="viewport"]')!;
    panel('Styles').textContent =
      `adopted sheets ${element.shadowRoot!.adoptedStyleSheets?.length ?? 0}, native scrollbar-width ${getComputedStyle(viewport).scrollbarWidth || 'none'}`;
  },
});

export const f07 = scroll({
  id: 'SCRO-A06-F07',
  title: 'Fade and shadow indicator customization',
  expected: 'Colour and size tokens change the edge cue.',
  controls: [
    choice('mode', 'Indicator', 'shadow', ['auto', 'shadow', 'fade', 'none']),
    choice('size', 'Size', '2rem', ['1rem', '2rem', '4rem']),
  ],
  from: (v) => ({ scrollShadows: v.mode }),
  setup({ element, values }) {
    element.style.setProperty('--war-scroll-shadow-size', String(values.size));
    element.style.setProperty(
      '--war-scroll-shadow-color',
      'var(--war-color-primary)',
    );
    element.scrollTo({ top: 150 });
  },
});

export const f08 = scroll({
  id: 'SCRO-A06-F08',
  title: 'Track inset and corner tokens',
  expected:
    'The inset moves the tracks from the border; the corner takes its colour.',
  controls: [choice('inset', 'Track inset', '6px', ['0px', '6px', '12px'])],
  props: { ...shown, orientation: 'both', size: 'lg' },
  content: canvas(),
  setup({ element, values }) {
    element.style.setProperty('--war-scroll-track-inset', String(values.inset));
    element.style.setProperty(
      '--war-scroll-corner-bg',
      'var(--war-color-warning)',
    );
  },
});

export const f09 = scroll({
  id: 'SCRO-A06-F09',
  title: 'Auto-hide delay and reveal transition',
  expected: 'The bar fades out after the delay using the fade duration token.',
  controls: [
    choice('delay', 'Hide delay', '800', ['200', '800', '2000']),
    choice('fade', 'Fade duration', '600ms', ['0ms', '200ms', '600ms']),
  ],
  from: (v) => ({
    scrollbarVisibility: 'scroll',
    autoHideDelay: Number(v.delay),
  }),
  setup(c) {
    c.element.style.setProperty(
      '--war-scroll-fade-duration',
      String(c.values.fade),
    );
    c.button('Scroll a bit', () => c.element.scrollBy({ top: 60 }));
  },
});

export const f10 = scroll({
  id: 'SCRO-A06-F10',
  title: 'Content padding and gutter tokens',
  expected: 'Padding insets the content; stable reserves room for the bar.',
  controls: [
    choice('padding', '--war-scroll-padding', '1rem', ['0px', '1rem', '2rem']),
    choice('gutter', 'Gutter', 'stable', ['auto', 'stable', 'both']),
  ],
  from: (v) => ({ gutter: v.gutter }),
  setup({ element, values }) {
    element.style.setProperty('--war-scroll-padding', String(values.padding));
  },
});

export const f11 = scroll({
  id: 'SCRO-A06-F11',
  title: 'Size presets',
  expected: 'sm is slim, md the default and lg touch friendly.',
  controls: [choice('size', 'Size', 'lg', ['sm', 'md', 'lg'])],
  from: (v) => ({ size: v.size }),
  props: shown,
});

export const f12 = scroll({
  id: 'SCRO-A06-F12',
  title: 'Print media auto-expansion',
  expected: 'The preview applies the print rules: expand, clip or hide.',
  controls: [
    choice('mode', 'Print mode', 'expand', ['expand', 'clip', 'hide']),
    check('preview', 'Print preview', true),
  ],
  from: (v) => ({ printMode: v.mode, printPreview: v.preview }),
});
