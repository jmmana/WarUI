import { describe, expect, test } from 'vitest';
import { ManualAnimationClock } from '@warlockcode/warui-core/diagram/animation';
import { WarDiagram } from './war-diagram.js';

async function mount(): Promise<WarDiagram> {
  const element = new WarDiagram();
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const label = (el: WarDiagram, name: string) => el.shadowRoot?.querySelector(`[aria-label="${name}"]`);

describe('localisation', () => {
  test('locale switching re-renders chrome and sets lang, dir and the event', async () => {
    const el = await mount();
    const events: unknown[] = [];
    el.addEventListener('war-locale-change', (e) => events.push((e as CustomEvent).detail));
    expect(label(el, 'Zoom in')).not.toBeNull();
    el.extras.setLocale('es');
    await el.updateComplete;
    expect(label(el, 'Acercar')).not.toBeNull();
    expect(el.getAttribute('lang')).toBe('es');
    expect(el.getAttribute('dir')).toBe('ltr');
    expect(events).toEqual([{ previous: 'en', next: 'es' }]);
    el.locale = 'ar';
    await el.updateComplete;
    expect(el.getAttribute('dir')).toBe('rtl');
    el.textDirection = 'ltr';
    await el.updateComplete;
    expect(el.getAttribute('dir')).toBe('ltr');
  });

  test('overrides, key mode and missing-key reporting', async () => {
    const el = await mount();
    el.messages = { 'toolbar.zoomIn': 'Bigger' };
    await el.updateComplete;
    expect(label(el, 'Bigger')).not.toBeNull();
    expect(label(el, 'Zoom out')).not.toBeNull();
    el.showMessageKeys = true;
    await el.updateComplete;
    expect(label(el, 'toolbar.zoomOut')).not.toBeNull();
    const missing: unknown[] = [];
    el.addEventListener('war-missing-message', (e) => missing.push((e as CustomEvent).detail));
    el.showMessageKeys = false;
    el.messages = {};
    el.locale = 'es-MX';
    await el.updateComplete;
    expect(missing).toContainEqual({ key: 'toolbar.redo', locale: 'es-MX', resolvedFrom: 'es' });
    const count = missing.length;
    el.requestUpdate();
    await el.updateComplete;
    expect(missing).toHaveLength(count);
    expect(el.extras.t('nope.key')).toBe('nope.key');
  });
});

describe('animation', () => {
  test('disabling snaps in-flight node tweens and fires config change once', async () => {
    const el = await mount();
    const clock = new ManualAnimationClock();
    el.extras.clock = clock;
    el.model.addNode({ id: 'a', type: 'process', x: 0, y: 0, width: 10, height: 10, data: {} });
    el.animation = { duration: 100, easing: 'linear' };
    await el.updateComplete;
    const changes: unknown[] = [];
    el.addEventListener('war-animation-config-change', (e) => changes.push((e as CustomEvent).detail));
    void el.extras.animateNodes(new Map([['a', { x: 100, y: 0 }]]));
    clock.advance(50);
    expect(el.model.getNode('a')?.x).toBeCloseTo(50, 0);
    el.extras.setAnimationEnabled(false);
    await el.updateComplete;
    expect(el.model.getNode('a')?.x).toBe(100);
    expect(el.extras.isAnimationEnabled()).toBe(false);
    expect(changes).toHaveLength(1);
  });

  test('tokens follow the configuration', async () => {
    const el = await mount();
    el.animation = { duration: 123, easing: 'linear' };
    await el.updateComplete;
    expect(el.style.getPropertyValue('--war-diagram-motion-duration')).toBe('123ms');
    expect(el.extras.getResolvedAnimation('layout').duration).toBe(123);
  });
});
