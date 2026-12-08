import { key } from './scroll-area-a05.js';
import {
  cards,
  check,
  choice,
  position,
  rows,
  scroll,
  shadow,
  watch,
  type Context,
} from './scroll-area-example.js';

const direction = choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']);
const arabic = rows(30, 'عنصر');
const row = {
  orientation: 'horizontal' as const,
  height: undefined,
  scrollbarVisibility: 'always' as const,
};
const setDir = (c: Context) => {
  c.element.dir = String(c.values.dir);
  c.element.requestUpdate();
};
const live = (c: Context) => {
  const out = c.panel('Live region');
  const node = c.element.shadowRoot!.querySelector('[role="status"].sr')!;
  new MutationObserver(
    () => (out.textContent = node.textContent!.trim()),
  ).observe(node, { subtree: true, childList: true, characterData: true });
};

export const f01 = scroll({
  id: 'SCRO-A07-F01',
  title: 'RTL vertical scrollbar on the left',
  expected: 'In RTL the vertical bar moves to the left edge.',
  controls: [direction],
  props: { scrollbarVisibility: 'always' },
  content: arabic,
  setup: setDir,
});

export const f02 = scroll({
  id: 'SCRO-A07-F02',
  title: 'RTL horizontal position normalization',
  expected: 'left starts at 0 on the right edge and grows leftwards in RTL.',
  controls: [direction],
  props: row,
  content: cards(),
  setup(c) {
    setDir(c);
    c.button('scrollTo left 200', () => c.element.scrollTo({ left: 200 }));
    watch(
      c,
      'State',
      (s) =>
        `${position(s)}, progressX ${c.element.scrollProgressX.toFixed(2)}`,
    );
  },
});

export const f03 = scroll({
  id: 'SCRO-A07-F03',
  title: 'Localized labels and announcements',
  expected: 'Region name, arrows and edge announcements follow the locale.',
  controls: [choice('locale', 'Locale', 'es', ['en', 'es', 'ar'])],
  from: (v) => ({
    locale: v.locale,
    label: '',
    announceBoundaries: true,
    arrows: true,
    scrollbarVisibility: 'always',
  }),
  setup(c) {
    live(c);
    c.button('Bottom', () => c.element.scrollToBottom());
    watch(c, 'Region name', () =>
      shadow(c.element, 'viewport')!.getAttribute('aria-label')!,
    );
  },
});

export const f04 = scroll({
  id: 'SCRO-A07-F04',
  title: 'RTL edge shadows and fades mirroring',
  expected: 'The cue sits on the side that still hides content.',
  controls: [direction, choice('mode', 'Cue', 'shadow', ['shadow', 'fade'])],
  from: (v) => ({ scrollShadows: v.mode }),
  props: row,
  content: cards(),
  setup(c) {
    setDir(c);
    c.button('Move 200', () => c.element.scrollTo({ left: 200 }));
  },
});

export const f05 = scroll({
  id: 'SCRO-A07-F05',
  title: 'RTL arrow, Home and End keys',
  expected: 'In RTL, ArrowLeft moves forward and ArrowRight back.',
  controls: [direction],
  props: row,
  content: cards(),
  setup(c) {
    setDir(c);
    for (const name of ['ArrowLeft', 'ArrowRight', 'End', 'Home'])
      c.button(name, () => key(c, name));
    watch(c, 'State', position);
  },
});

export const f06 = scroll({
  id: 'SCRO-A07-F06',
  title: 'Runtime lang and dir changes',
  expected: 'Flipping lang and dir updates labels and keeps the position.',
  props: { label: '' },
  setup(c) {
    c.element.scrollTo({ top: 120 });
    const update = watch(
      c,
      'State',
      (s) =>
        `${shadow(c.element, 'viewport')!.getAttribute('aria-label')}; ${position(s)}`,
    );
    c.button('Toggle Arabic RTL', () => {
      const rtl = c.element.dir !== 'rtl';
      c.element.dir = rtl ? 'rtl' : 'ltr';
      c.element.lang = rtl ? 'ar' : 'en';
      setTimeout(update, 50);
    });
  },
});

export const f07 = scroll({
  id: 'SCRO-A07-F07',
  title: 'Locale-formatted percentage and item counts',
  expected: 'Announcements use the locale digits and percent format.',
  controls: [
    choice('locale', 'Locale', 'es', ['en', 'es', 'ar']),
    choice('digits', 'Digits', 'latn', ['latn', 'arab']),
    check('items', 'Count items', true),
  ],
  from: (v) => ({
    locale: v.locale,
    numberingSystem: v.digits,
    itemSelector: v.items ? '[id^="row-"]' : '',
    announceBoundaries: true,
    autoHideDelay: 100,
  }),
  setup(c) {
    live(c);
    c.button('Scroll 180', () => c.element.scrollBy({ top: 180 }));
  },
});

export const f08 = scroll({
  id: 'SCRO-A07-F08',
  title: 'Bidirectional text isolation',
  expected:
    'Arabic labels are wrapped in isolate marks and announcements in <bdi>.',
  controls: [check('isolate', 'Isolate', true)],
  from: (v) => ({ isolateBidi: v.isolate, label: 'قائمة (A-1)' }),
  setup(c) {
    c.element.announce('وصل الملف report.pdf');
    watch(c, 'Markup', () => {
      const label = shadow(c.element, 'viewport')!.getAttribute('aria-label')!;
      const bdi = !!c.element.shadowRoot!.querySelector('.sr bdi');
      return `label starts with U+2068: ${label.startsWith('⁨')}; bdi: ${bdi}`;
    });
  },
});

export const f09 = scroll({
  id: 'SCRO-A07-F09',
  title: 'CJK and Arabic typography safety',
  expected: 'Tall scripts are not clipped and scrolling reveals whole lines.',
  controls: [choice('padding', 'Padding', '0.5rem', ['0.5rem', '1rem'])],
  content: `<div style="line-height:1.8">${'<p lang="ja">日本語の長い段落は折り返して表示されます。</p><p lang="ar" dir="rtl">النص العربي يظهر كاملاً دون قص.</p><p lang="th">ข้อความภาษาไทยมีสระบนและล่าง</p>'.repeat(4)}</div>`,
  setup({ element, values }) {
    element.style.setProperty('--war-scroll-padding', String(values.padding));
  },
});

export const f10 = scroll({
  id: 'SCRO-A07-F10',
  title: 'Logical scrolling and edge methods',
  expected: 'scrollToStart/End work along the main axis in either direction.',
  controls: [direction],
  props: row,
  content: cards(),
  setup(c) {
    setDir(c);
    c.button('scrollToEnd()', () => c.element.scrollToEnd());
    c.button('scrollToStart()', () => c.element.scrollToStart());
    watch(c, 'State', (s) => `atStart ${s.atStart}, atEnd ${s.atEnd}`);
  },
});

export const f11 = scroll({
  id: 'SCRO-A07-F11',
  title: 'Direction-aware wheel normalization',
  expected:
    'Shift + wheel down moves forward in reading direction in LTR and RTL.',
  controls: [direction, check('shift', 'Shift wheel horizontal', true)],
  from: (v) => ({ shiftWheelHorizontal: v.shift }),
  props: row,
  content: cards(),
  setup(c) {
    setDir(c);
    c.button('Shift + wheel 120', () =>
      shadow(c.element, 'viewport')!.dispatchEvent(
        new WheelEvent('wheel', {
          deltaY: 120,
          shiftKey: true,
          cancelable: true,
        }),
      ),
    );
    watch(c, 'State', position);
  },
});

export const f12 = scroll({
  id: 'SCRO-A07-F12',
  title: 'Localized position tooltip while dragging',
  expected: 'Dragging the thumb shows a tooltip in the locale or your format.',
  controls: [
    choice('locale', 'Locale', 'es', ['en', 'es', 'ar']),
    check('custom', 'Custom format', false),
  ],
  from: (v) => ({
    locale: v.locale,
    showPositionTooltip: true,
    formatTooltip: v.custom
      ? (progress: number) => `row ${Math.round(progress * 29) + 1}`
      : undefined,
    scrollbarVisibility: 'always',
    size: 'lg',
  }),
});
