import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-popover.js';
import type { WarPopover } from './war-popover.js';
import '../tooltip/war-tooltip.js';
import { modalCoreStyles } from '../modal/modal-core-styles.js';
import { drawerCoreStyles } from '../drawer/drawer-core-styles.js';
import { popoverPanelStyles } from './popover-panel-styles.js';
import { getMotionDuration } from '../../functions/popup/get-motion-duration.js';

const text = (styles: unknown) => String(styles).replace(/\s+/g, ' ');

const createPopover = () => document.createElement('war-popover') as WarPopover;

/** The private duration the popover really uses. */
const getUsedDuration = (popover: WarPopover) =>
  (popover as unknown as { effectiveDuration(): number }).effectiveDuration();

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('style');
  vi.restoreAllMocks();
});

describe('overlay motion', () => {
  it('reads the shared duration token and keeps the default without it', () => {
    expect(getMotionDuration(document.body, 150)).toBe(150);
    document.body.style.setProperty('--war-duration-normal', '0.4s');
    expect(getMotionDuration(document.body, 150)).toBe(400);
    document.body.style.removeProperty('--war-duration-normal');
  });

  it('modal and drawer keep their own duration as the fallback of the token', () => {
    expect(text(modalCoreStyles)).toContain(
      'var(--war-duration-normal, 160ms)',
    );
    expect(text(drawerCoreStyles)).toContain(
      'var(--war-duration-normal, 220ms)',
    );
    expect(text(modalCoreStyles)).toContain('scale(0.95)');
    expect(text(drawerCoreStyles)).toContain('scale(0.95)');
    expect(text(popoverPanelStyles)).toContain('scale(0.95)');
  });

  it('modal turns all motion off under reduced motion', () => {
    expect(text(modalCoreStyles)).toMatch(
      /prefers-reduced-motion: reduce\) \{ dialog:not\(\[data-motion='full'\]\).{0,120}transition: none !important/,
    );
  });

  it('drawer turns all motion off under reduced motion', () => {
    expect(text(drawerCoreStyles)).toMatch(
      /prefers-reduced-motion: reduce\) \{ \.panel, \.scrim \{ transition: none/,
    );
  });

  it('popover uses no duration under reduced motion', async () => {
    const view = window as Window;
    vi.spyOn(view, 'matchMedia').mockImplementation(
      (query) => ({ matches: query.includes('reduce') }) as MediaQueryList,
    );
    const popover = createPopover();
    document.body.append(popover);
    await popover.updateComplete;
    expect(getUsedDuration(popover)).toBe(0);
  });

  async function openWith(setup: (popover: WarPopover) => void) {
    const popover = createPopover();
    popover.style.setProperty('--war-duration-normal', '300ms');
    setup(popover);
    document.body.append(popover);
    popover.open = true;
    await popover.updateComplete;
    return popover;
  }

  it('popover takes the token when it opens and keeps it while closing', async () => {
    const popover = await openWith(() => {});
    expect(getUsedDuration(popover)).toBe(300);
    popover.style.setProperty('--war-duration-normal', '900ms');
    popover.open = false;
    await popover.updateComplete;
    expect(getUsedDuration(popover)).toBe(300);
    popover.open = true;
    await popover.updateComplete;
    expect(getUsedDuration(popover)).toBe(900);
  });

  it('popover keeps an app duration set by property or attribute, even the default 150', async () => {
    for (const value of [90, 150]) {
      const byProperty = await openWith(
        (popover) => (popover.duration = value),
      );
      expect(getUsedDuration(byProperty)).toBe(value);
      const byAttribute = await openWith((popover) =>
        popover.setAttribute('duration', String(value)),
      );
      expect(getUsedDuration(byAttribute)).toBe(value);
    }
  });

  it('popover does not read styles while it mounts closed', async () => {
    const read = vi.spyOn(window, 'getComputedStyle');
    const popover = createPopover();
    document.body.append(popover);
    await popover.updateComplete;
    expect(popover.duration).toBe(150);
    expect(
      read.mock.calls.filter(([element]) => element === popover),
    ).toHaveLength(0);
  });

  it('tooltip stays without animation by default and animates none under reduced motion', async () => {
    const animate = vi.fn();
    HTMLElement.prototype.animate = animate;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) => ({ matches: query.includes('reduce') }) as MediaQueryList,
    );
    const tooltip = document.createElement('war-tooltip');
    tooltip.content = 'Help';
    tooltip.append(document.createElement('button'));
    document.body.append(tooltip);
    expect(tooltip.animation).toBe('none');
    tooltip.animation = 'slide';
    tooltip.show();
    await tooltip.updateComplete;
    await new Promise((done) => setTimeout(done, 20));
    expect(animate).not.toHaveBeenCalled();
    delete (HTMLElement.prototype as { animate?: unknown }).animate;
  });
});
