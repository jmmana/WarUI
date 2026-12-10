import { describe, expect, it } from 'vitest';
import {
  createToastFormatters,
  readingTime,
  relativeTimeLabel,
  shouldMirrorIcon,
} from './toast-i18n.js';
import { createToaster } from './toast-store.js';
import './war-toaster.js';
import type { WarToaster } from './war-toaster.js';

let n = 0;
async function mount(attrs: Record<string, string> = {}) {
  const id = `i18n${++n}`;
  const store = createToaster({
    id,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
  });
  const region = document.createElement('war-toaster') as WarToaster;
  region.toasterId = id;
  for (const [k, v] of Object.entries(attrs)) region.setAttribute(k, v);
  document.body.append(region);
  await region.updateComplete;
  const q = <T extends Element>(s: string) =>
    region.shadowRoot!.querySelector<T>(s);
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await region.updateComplete;
  };
  return { store, region, q, settle };
}

describe('formatting helpers', () => {
  it('formats in the locale and lets any formatter be overridden', () => {
    const en = createToastFormatters('en-US');
    expect(en.number(1234.5)).toBe('1,234.5');
    expect(en.currency(1234.56, 'USD')).toBe('$1,234.56');
    expect(en.list(['a', 'b', 'c'])).toBe('a, b, and c');
    expect(createToastFormatters('de-DE').number(1234.5)).toBe('1.234,5');
    const custom = createToastFormatters('en', { number: (v) => `#${v}` });
    expect(custom.number(5)).toBe('#5');
    expect(custom.currency(1, 'USD')).toBe('$1.00');
  });

  it('labels relative time and switches units', () => {
    const now = 1_000_000_000_000;
    expect(relativeTimeLabel(now - 2000, now, 'en')).toBe('just now');
    expect(relativeTimeLabel(now - 30_000, now, 'en')).toBe('30 seconds ago');
    expect(relativeTimeLabel(now - 5 * 60_000, now, 'en')).toBe(
      '5 minutes ago',
    );
    expect(relativeTimeLabel(now - 3 * 3_600_000, now, 'en', 'short')).toBe(
      '3 hr. ago',
    );
    expect(relativeTimeLabel(now - 5 * 60_000, now, 'es')).toBe(
      'hace 5 minutos',
    );
  });

  it('estimates reading time per script', () => {
    const latin = readingTime(
      'one two three four five six seven eight nine ten',
    );
    expect(latin).toBe(3000);
    expect(readingTime('これは日本語の文章です')).toBeGreaterThan(1000);
    expect(readingTime('', {})).toBe(0);
    expect(readingTime('a b', { wpm: 60 })).toBe(2000);
  });

  it('mirrors only directional icons in rtl', () => {
    expect(shouldMirrorIcon('auto', '→', undefined, true)).toBe(true);
    expect(shouldMirrorIcon('auto', '✓', undefined, true)).toBe(false);
    expect(shouldMirrorIcon('auto', '→', undefined, false)).toBe(false);
    expect(shouldMirrorIcon('auto', 'x', true, true)).toBe(true);
    expect(shouldMirrorIcon('never', '→', undefined, true)).toBe(false);
    expect(shouldMirrorIcon('always', '✓', undefined, true)).toBe(true);
  });
});

describe('duration auto', () => {
  it('uses reading time with a floor, clamps and honours a custom hook', () => {
    const store = createToaster({ id: `auto${++n}`, bufferBeforeMount: false });
    store.show('Hi', { duration: 'auto' });
    expect(store.getSnapshot()[0]?.duration).toBe(2000);
    store.show('word '.repeat(100), { duration: 'auto' });
    expect(store.getSnapshot()[1]?.duration).toBe(31500);
    store.configure({ maxDuration: 10000 });
    store.show('word '.repeat(100), { duration: 'auto' });
    expect(store.getSnapshot()[2]?.duration).toBe(10000);
    const hooked = createToaster({
      id: `auto${++n}`,
      bufferBeforeMount: false,
      computeDuration: (text) => text.length * 10,
    });
    hooked.show('abcde', { duration: 'auto' });
    expect(hooked.getSnapshot()[0]?.duration).toBe(2000);
  });
});

describe('toaster i18n rendering', () => {
  it('mirrors a directional icon in rtl and leaves others', async () => {
    const { store, q, settle, region } = await mount({ dir: 'rtl' });
    store.show('Next', { icon: '→', iconMirror: 'auto', dir: 'rtl' });
    store.show('Done', { icon: '✓', dir: 'rtl' });
    await settle();
    const icons = region.shadowRoot!.querySelectorAll('[part=icon]');
    expect(icons[0]!.hasAttribute('data-mirror')).toBe(true);
    expect(icons[1]!.hasAttribute('data-mirror')).toBe(false);
    void q;
  });

  it('separates content and chrome direction and sets writing mode', async () => {
    const { store, q, settle } = await mount();
    store.show('שלום', {
      contentDir: 'rtl',
      chromeDir: 'ltr',
      lang: 'he',
      writingMode: 'vertical-rl',
    });
    await settle();
    expect(q('[part=toast]')!.getAttribute('dir')).toBe('ltr');
    expect(q('.body')!.getAttribute('dir')).toBe('rtl');
    expect(q('[part=toast]')!.getAttribute('lang')).toBe('he');
    expect(q('[part=toast]')!.getAttribute('data-writing-mode')).toBe(
      'vertical-rl',
    );
  });

  it('shows a relative timestamp with the absolute time in a time element', async () => {
    const { store, q, settle } = await mount();
    store.show('Synced', {
      timestamp: Date.now() - 5 * 60_000,
      showRelativeTime: true,
    });
    await settle();
    const time = q<HTMLTimeElement>('time[part=timestamp]')!;
    expect(time.textContent).toBe('5 minutes ago');
    expect(time.getAttribute('datetime')).toMatch(/^\d{4}-/);
    expect(time.getAttribute('title')).toBeTruthy();
  });

  it('resolves logical swipe directions, mirrored by direction', async () => {
    const { region, store, q, settle } = await mount({
      'swipe-directions': 'toward-edge',
      swipe: '',
    });
    region.setAttribute('position', 'bottom-end');
    store.show('x');
    await settle();
    const log: string[] = [];
    region.addEventListener('war-toast-swipe', (e) =>
      log.push(
        (e as CustomEvent<{ direction: string; phase: string }>).detail
          .direction,
      ),
    );
    const privateApi = region as unknown as { directions(): string[] };
    expect(privateApi.directions()).toEqual(['right']);
    region.setAttribute('swipe-directions', 'inline-start');
    expect(privateApi.directions()).toEqual(['left']);
    region.setAttribute('swipe-directions', 'none');
    expect(privateApi.directions()).toEqual([]);
    void q;
  });

  it('fills the countdown and anchors it physically when asked', async () => {
    const { store, q, settle } = await mount({
      progress: 'bar',
      'progress-direction': 'fill',
      'progress-axis': 'physical-ltr',
    });
    store.show('x', { duration: 10000 });
    await settle();
    const bar = q<HTMLElement>('[data-progress=bar]')!;
    expect(bar.getAttribute('data-axis')).toBe('physical');
    expect(bar.getAttribute('style')).toContain('inline-size: 0%');
  });
});
