import { render } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderChartLegend } from './chart-legend.js';

const entries = ['a', 'b'].map((label, index) => ({
  index,
  label,
  color: 'var(--war-color-primary)',
  hidden: index === 1,
}));

afterEach(() => document.body.replaceChildren());

describe('chart legend', () => {
  const mount = (isToggle: boolean) => {
    const actions = { select: vi.fn(), highlight: vi.fn() };
    const host = document.body.appendChild(document.createElement('div'));
    render(renderChartLegend(entries, { isToggle, isVertical: false, ...actions }), host);
    return actions;
  };

  it('toggles entries with named buttons and moves with the arrows', () => {
    const { select } = mount(true);
    const [first, second] = [...document.querySelectorAll('button')];
    expect(second!.getAttribute('aria-pressed')).toBe('false');
    first!.focus();
    first!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(document.activeElement).toBe(second);
    second!.click();
    expect(select).toHaveBeenCalledWith(1);
  });

  it('has no buttons when toggling is off', () => {
    mount(false);
    expect(document.querySelector('button')).toBeNull();
    expect(document.querySelectorAll('li')).toHaveLength(2);
  });
});
