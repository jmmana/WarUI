import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  autoCompleteMirror,
  getAutoCompletePosition,
} from './autocomplete-position.js';
import { WarAutocomplete } from './war-autocomplete.js';

const boundary = { top: 0, left: 0, right: 1000, bottom: 600 };
const anchor = (top: number) => ({
  top,
  bottom: top + 30,
  left: 100,
  right: 300,
});

describe('autoCompletePosition', () => {
  it('F01/F06 opens below, flips up when below lacks room', () => {
    const low = getAutoCompletePosition({
      anchor: anchor(100),
      popup: { width: 200, height: 200 },
      boundary,
    });
    expect(low.placement).toBe('bottom-start');
    expect(low.flipped).toBe(false);
    const near = getAutoCompletePosition({
      anchor: anchor(520),
      popup: { width: 200, height: 200 },
      boundary,
    });
    expect(near.placement).toBe('top-start');
    expect(near.flipped).toBe(true);
    const noflip = getAutoCompletePosition({
      anchor: anchor(520),
      popup: { width: 200, height: 200 },
      boundary,
      flip: false,
    });
    expect(noflip.placement).toBe('bottom-start');
  });
  it('F07 shifts sideways to stay inside', () => {
    const r = getAutoCompletePosition({
      anchor: { top: 0, bottom: 30, left: 900, right: 990 },
      popup: { width: 300, height: 50 },
      boundary,
      padding: 8,
    });
    expect(r.shifted).toBe(true);
    expect(r.shiftX).toBeLessThan(0);
  });
  it('F08/F09 custom boundary and fit to available space', () => {
    const r = getAutoCompletePosition({
      anchor: anchor(100),
      popup: { width: 100, height: 400 },
      boundary: { top: 0, left: 0, right: 500, bottom: 250 },
      fitToAvailableSpace: true,
      minHeight: 40,
      maxHeight: 300,
      flip: false,
    });
    expect(r.maxHeight).toBeLessThan(120);
    expect(r.maxHeight).toBeGreaterThanOrEqual(40);
  });
  it('F21 mirrors start/end in rtl', () => {
    expect(autoCompleteMirror('bottom-start', true)).toBe('bottom-end');
    expect(autoCompleteMirror('top-end', true)).toBe('top-start');
  });
});

describe('A12 element positioning', () => {
  afterEach(() => document.body.replaceChildren());
  it('F24 sets data-placement and emits position-update on open', async () => {
    const el = new WarAutocomplete();
    el.options = ['a', 'b'];
    document.body.append(el);
    await el.updateComplete;
    const base = el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
    vi.spyOn(base, 'getBoundingClientRect').mockReturnValue({
      top: 5000,
      bottom: 5030,
      left: 0,
      right: 100,
      width: 100,
      height: 30,
      x: 0,
      y: 5000,
      toJSON: () => ({}),
    });
    const seen: unknown[] = [];
    el.addEventListener('war-placement-change', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    el.show();
    await el.updateComplete;
    el.reposition();
    expect(el.hasAttribute('data-placement')).toBe(true);
    expect(seen.length).toBeGreaterThan(0);
  });
  it('F12 scrollBehavior close closes the list on page scroll', async () => {
    const el = new WarAutocomplete();
    el.options = ['a'];
    el.scrollBehavior = 'close';
    document.body.append(el);
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    window.dispatchEvent(new Event('scroll'));
    await el.updateComplete;
    expect(
      el
        .shadowRoot!.querySelector('[part=input]')
        ?.getAttribute('aria-expanded'),
    ).toBe('false');
  });
  it('F17 zIndex sets the layer variable', async () => {
    const el = new WarAutocomplete();
    el.zIndex = 1500;
    document.body.append(el);
    await el.updateComplete;
    expect(el.style.getPropertyValue('--war-autocomplete-z')).toBe('1500');
  });
});
