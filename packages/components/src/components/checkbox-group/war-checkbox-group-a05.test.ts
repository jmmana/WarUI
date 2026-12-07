import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCheckboxGroup } from './war-checkbox-group.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const componentStyles = (): string =>
  String(
    (WarCheckboxGroup as unknown as { styles: { cssText?: string } }).styles
      .cssText,
  );

async function mount(props: Partial<WarCheckboxGroup> = {}) {
  const group = new WarCheckboxGroup();
  group.label = 'Notification preferences';
  group.options = [
    {
      value: 'email',
      label: 'Email updates',
      description: 'Product news',
      tooltip: 'Monthly product notes',
    },
    { value: 'security', label: 'Security alerts' },
  ];
  Object.assign(group, props);
  document.body.append(group);
  await group.updateComplete;
  return group;
}

describe('WarCheckboxGroup CHECK-A05 accessibility', () => {
  it('CHECK-A05-F01 forwards accessible name and description to the fieldset', async () => {
    const group = new WarCheckboxGroup();
    group.label = 'Notification preferences';
    group.options = [{ value: 'email', label: 'Email updates' }];
    group.setAttribute('aria-label', 'Updates');
    group.setAttribute('aria-describedby', 'help-text');
    document.body.append(group);
    await group.updateComplete;
    expect(
      group.shadowRoot?.querySelector('fieldset')?.getAttribute('aria-label'),
    ).toBe('Updates');
    expect(
      group.shadowRoot
        ?.querySelector('fieldset')
        ?.getAttribute('aria-describedby'),
    ).toContain('help-text');
  });

  it('CHECK-A05-F02 publishes a keyboard map and supports Home and End focus', async () => {
    const group = await mount();
    expect(group.keymap.Space).toContain('Toggle');
    const first = group.shadowRoot?.querySelector<HTMLInputElement>(
      '[data-value-index="0"] input',
    );
    first?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    expect(group.shadowRoot?.activeElement).toBe(
      group.shadowRoot?.querySelector('[data-value-index="1"] input'),
    );
  });

  it('CHECK-A05-F03 focuses the first enabled checkbox without trapping focus', async () => {
    const group = await mount();
    group.focus();
    expect(group.shadowRoot?.activeElement).toBe(
      group.shadowRoot?.querySelector('[data-value-index="0"] input'),
    );
  });

  it('CHECK-A05-F04 batches selection announcements in one live region', async () => {
    vi.useFakeTimers();
    const group = await mount({ announce: true, announceLevel: 'polite' });
    group.selectWhere(() => true);
    await vi.advanceTimersByTimeAsync(81);
    await group.updateComplete;
    expect(
      group.shadowRoot?.querySelectorAll('[part="announcement"]'),
    ).toHaveLength(1);
    expect(
      group.shadowRoot?.querySelector('[part="announcement"]')?.textContent,
    ).toContain('2 added');
  });

  it('CHECK-A05-F05 describes the full selection as text', async () => {
    const group = await mount({ textAlternative: 'sr-only' });
    expect(group.describe()).toContain('Email updates');
    expect(
      group.shadowRoot?.querySelector('[part="visually-hidden"]')?.textContent,
    ).toContain('Security alerts');
    expect(
      group.shadowRoot
        ?.querySelector('fieldset')
        ?.getAttribute('aria-describedby'),
    ).toContain('text-alternative');
  });

  it('CHECK-A05-F06 exposes each native checkbox position in the set', async () => {
    const group = await mount();
    const second = group.shadowRoot?.querySelector(
      '[data-value-index="1"] input',
    );
    expect(second?.getAttribute('aria-posinset')).toBe('2');
    expect(second?.getAttribute('aria-setsize')).toBe('2');
  });

  it('CHECK-A05-F07 provides keyboard accessible select-all alternatives', async () => {
    const group = await mount({ keyboardAlternatives: true });
    const selectAll = group.shadowRoot?.querySelector(
      '[part="select-all"] input',
    );
    expect(selectAll).not.toBeNull();
    (selectAll as HTMLInputElement | null)?.click();
    expect(group.selectionState).toBe('all');
  });

  it('CHECK-A05-F08 links option tooltips with their controls', async () => {
    const group = await mount({ showOnFocus: true });
    const input = group.shadowRoot?.querySelector(
      '[data-value-index="0"] input',
    );
    expect(input?.getAttribute('aria-describedby')).toContain('tooltip');
    expect(
      group.shadowRoot?.querySelector('[part="tooltip"][role="tooltip"]')
        ?.textContent,
    ).toContain('Monthly product notes');
  });

  it('CHECK-A05-F09 supports forced-colour system styling', async () => {
    await mount();
    expect(componentStyles()).toContain('forced-colors');
    expect(componentStyles()).toContain('CanvasText');
  });

  it('CHECK-A05-F10 supports an explicit reduced-motion preference', async () => {
    const group = await mount({ motion: 'reduce' });
    expect(group.getAttribute('motion')).toBe('reduce');
    expect(componentStyles()).toContain("motion='reduce'");
  });

  it('CHECK-A05-F11 enforces touch-sized option targets when enabled', async () => {
    const group = await mount({ touchTargets: true });
    expect(group.getAttribute('touch-targets')).not.toBeNull();
    expect(componentStyles()).toContain('44px');
  });

  it('CHECK-A05-F12 summarizes additions and removals in plain text', async () => {
    const group = await mount({ changeSummary: true });
    group.selectWhere(() => true);
    await group.updateComplete;
    expect(group.describeChanges([], group.selectedValues)).toContain(
      '2 added',
    );
    expect(
      group.shadowRoot?.querySelector('[part="change-summary"]')?.textContent,
    ).toContain('2 selected');
  });
});
