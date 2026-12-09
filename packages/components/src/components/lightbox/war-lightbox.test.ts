import { afterEach, describe, expect, it } from 'vitest';
import './war-lightbox.js';
import {
  clampPan,
  detectType,
  initialView,
  renderWarLightboxSsr,
  safeUrl,
  stepIndex,
} from './lightbox-model.js';
import type { WarLightbox } from './war-lightbox.js';

async function mount(
  attributes: Record<string, string> = {},
): Promise<WarLightbox> {
  const element = document.createElement('war-lightbox') as WarLightbox;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  element.items = [
    { src: '/a.png', title: 'A' },
    { src: '/b.png', title: 'B' },
    { src: '/c.png', title: 'C' },
  ];
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const press = (element: WarLightbox, key: string) =>
  element
    .shadowRoot!.querySelector('dialog')!
    .dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );

afterEach(() => document.body.replaceChildren());

describe('lightbox model', () => {
  it('detects types and refuses unsafe addresses', () => {
    expect(detectType({ src: '/x.mp4' })).toBe('video');
    expect(detectType({ src: '/x.pdf?v=1' })).toBe('document');
    expect(detectType({ lat: 1, lng: 2 })).toBe('map');
    expect(safeUrl('javascript:alert(1)')).toBe('');
    expect(safeUrl('data:text/html,x')).toBe('');
    expect(safeUrl('/ok.png')).toBe('/ok.png');
    expect(renderWarLightboxSsr([{ src: 'javascript:1', title: '<i>' }])).toBe(
      '<war-lightbox><a href="">&lt;i&gt;</a></war-lightbox>',
    );
  });

  it('wraps or stops, and keeps the pan inside', () => {
    expect(stepIndex(2, 1, 3, true)).toBe(0);
    expect(stepIndex(2, 1, 3, false)).toBe(2);
    const view = { ...initialView(), zoom: 2, x: 999 };
    expect(clampPan(view, 100, 100).x).toBe(50);
  });
});

describe('<war-lightbox>', () => {
  it('opens, moves with the keyboard and closes with a cause', async () => {
    const element = await mount();
    const causes: string[] = [];
    element.addEventListener('war-close', (event) =>
      causes.push((event as CustomEvent<{ cause: string }>).detail.cause),
    );
    element.open(0);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('dialog')!.open).toBe(true);
    press(element, 'ArrowRight');
    expect(element.index).toBe(1);
    press(element, 'End');
    expect(element.index).toBe(2);
    press(element, 'Escape');
    await element.updateComplete;
    expect(element.opened).toBe(false);
    expect(causes).toEqual(['keyboard']);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('can cancel opening and limits zoom', async () => {
    const element = await mount({ 'max-zoom': '3' });
    element.addEventListener('war-before-open', (e) => e.preventDefault(), {
      once: true,
    });
    expect(element.open(0)).toBe(false);
    element.open(0);
    element.zoomTo(10);
    expect(element.zoomLevel).toBe(3);
    element.next();
    expect(element.zoomLevel).toBe(1);
  });

  it('removes scripts from HTML slides', async () => {
    const element = await mount();
    element.items = [
      {
        html: '<b>ok</b><script>x</script><img src="x" onerror="bad()"><a href="javascript:1">l</a>',
      },
    ];
    element.open(0);
    await element.updateComplete;
    const slide = element.shadowRoot!.querySelector('.html')!;
    expect(slide.querySelector('b')).not.toBeNull();
    expect(slide.innerHTML).not.toMatch(/script|onerror|javascript:/);
  });

  it('reports the detected type of each item, honouring typeRules', async () => {
    const element = await mount();
    element.typeRules = [{ pattern: '/embed/', type: 'iframe' }];
    expect(element.items.map((item) => element.typeOf(item))).toEqual([
      'image',
      'image',
      'image',
    ]);
    expect(element.typeOf({ src: '/manual.pdf' })).toBe('document');
    expect(element.typeOf({ src: '/embed/room-42' })).toBe('iframe');
  });

  it('reads links and exports a contact sheet', async () => {
    const element = await mount();
    const host = document.createElement('div');
    host.innerHTML = '<a href="/z.png">Zed</a>';
    expect(element.fromLinks(host)).toHaveLength(1);
    expect(element.exportSet()).toContain('<figure>');
  });
});
