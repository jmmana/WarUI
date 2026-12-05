import { afterEach, describe, expect, test, vi } from 'vitest';
import { WarUITestMode, setDevMode } from '../../base/dev-warn.js';
import {
  auditSpinnerCsp,
  createSpinnerController,
  createSpinnerDriver,
  createSpinnerFakeClock,
  validateSpinnerConfig,
  type WarSpinnerDiagnosticsEventDetail,
  type WarSpinnerStallDetail,
} from './spinner-reliability.js';
import { WarSpinner } from './war-spinner.js';

async function add(
  attributes: Record<string, string> = {},
  props: Record<string, unknown> = {},
  parent: Element = document.body,
): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes)) {
    spinner.setAttribute(name, value);
  }
  Object.assign(spinner, props);
  parent.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

function setVisibilityState(state: DocumentVisibilityState): () => void {
  const descriptor = Object.getOwnPropertyDescriptor(
    Document.prototype,
    'visibilityState',
  );
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  });
  document.dispatchEvent(new Event('visibilitychange'));
  return () => {
    if (descriptor) {
      Object.defineProperty(document, 'visibilityState', descriptor);
    } else {
      delete (document as unknown as Record<string, unknown>).visibilityState;
    }
  };
}

function collectStyleText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarSpinner.styles);
}

afterEach(() => {
  document.body.replaceChildren();
  WarSpinner.development = false;
  WarSpinner.diagnosticsEnabled = false;
  setDevMode(false);
  WarUITestMode.silentWarnings = false;
  WarUITestMode.instantTransitions = false;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SPIN-A09-F01: zero-idle-CPU GPU-composited animations & visibility optimization', () => {
  test('suspends animation cycles when spinning is false and uses GPU-composited rules', async () => {
    const cssText = collectStyleText();
    expect(cssText).toContain("data-war-spinning='false'");
    expect(cssText).toContain('animation-name: none');
    expect(cssText).toContain('data-page-hidden');

    const spinner = await add({ spinning: 'false' });
    expect(spinner.getAttribute('data-war-spinning')).toBe('false');
    expect(spinner.activeTimerCount).toBe(0);
    const stage = spinner.shadowRoot?.querySelector<HTMLElement>('.stage');
    expect(stage?.style.getPropertyValue('--war-spinner-play-state')).toBe(
      'paused',
    );
  });

  test('pauses slow-hint and stall timers when document is hidden and resumes on visible', async () => {
    vi.useFakeTimers();
    const stalls: WarSpinnerStallDetail[] = [];
    const spinner = await add({
      'show-elapsed-after-ms': '1000',
      'stall-timeout-ms': '2000',
    });
    spinner.addEventListener('war-spinner-stall', (event) => {
      stalls.push((event as CustomEvent<WarSpinnerStallDetail>).detail);
    });

    vi.advanceTimersByTime(600);
    expect(spinner.shadowRoot?.querySelector('[part="hint"]')?.textContent?.trim()).toBe('');
    expect(stalls).toHaveLength(0);

    const restoreHidden = setVisibilityState('hidden');
    try {
      await spinner.updateComplete;
      expect(spinner.hasAttribute('data-page-hidden')).toBe(true);
      expect(spinner.activeTimerCount).toBe(0);

      // Time passes while tab is backgrounded: timers must NOT fire.
      vi.advanceTimersByTime(5000);
      await spinner.updateComplete;
      expect(spinner.shadowRoot?.querySelector('[part="hint"]')?.textContent?.trim()).toBe('');
      expect(stalls).toHaveLength(0);

      // Return to foreground: remaining 400ms for slow-hint and 1400ms for stall resume.
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'visible',
      });
      document.dispatchEvent(new Event('visibilitychange'));
      await spinner.updateComplete;
      expect(spinner.hasAttribute('data-page-hidden')).toBe(false);

      vi.advanceTimersByTime(450);
      await spinner.updateComplete;
      expect(
        spinner.shadowRoot?.querySelector('[part="hint"]')?.textContent?.trim(),
      ).not.toBe('');
      expect(stalls).toHaveLength(0);

      vi.advanceTimersByTime(1000);
      expect(stalls).toHaveLength(1);
    } finally {
      restoreHidden();
    }
  });

  test('rapidly toggling spinning every 50ms never leaks timers', async () => {
    vi.useFakeTimers();
    const spinner = await add({
      type: 'text',
      'show-elapsed-after-ms': '500',
      'stall-timeout-ms': '1000',
    });
    for (let i = 0; i < 20; i += 1) {
      spinner.spinning = i % 2 === 0;
      await spinner.updateComplete;
      vi.advanceTimersByTime(50);
    }
    spinner.spinning = false;
    await spinner.updateComplete;
    expect(spinner.activeTimerCount).toBe(0);
    expect(spinner.getAttribute('data-war-spinning')).toBe('false');
  });
});

describe('SPIN-A09-F02: high-density multi-instance rendering (100+ concurrent spinners)', () => {
  test('mounts 120 concurrent spinners with shared stylesheets and lightweight Shadow DOM', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    const spinners: WarSpinner[] = [];
    for (let i = 0; i < 120; i += 1) {
      const el = new WarSpinner();
      el.label = `Row ${i + 1}`;
      spinners.push(el);
      container.append(el);
    }
    await Promise.all(spinners.map((el) => el.updateComplete));

    const firstSheets = spinners[0]?.shadowRoot?.adoptedStyleSheets ?? [];
    expect(firstSheets.length).toBeGreaterThan(0);
    for (const el of spinners) {
      const root = el.shadowRoot;
      expect(root).not.toBeNull();
      expect(root?.querySelectorAll('*').length).toBeLessThanOrEqual(12);
      expect(root?.adoptedStyleSheets[0]).toBe(firstSheets[0]);
      expect(el.getAttribute('role')).toBe('status');
    }

    container.replaceChildren();
    for (const el of spinners) {
      expect(el.isConnected).toBe(false);
      expect(el.activeTimerCount).toBe(0);
    }
  });

  test('100 concurrent determinate spinners update value cleanly without ID collisions', async () => {
    const spinners = await Promise.all(
      Array.from({ length: 100 }, (_, index) =>
        add({
          determinate: '',
          gradient: '',
          value: String(index),
          label: `Job ${index}`,
        }),
      ),
    );
    const gradientIds = new Set<string>();
    for (let i = 0; i < spinners.length; i += 1) {
      const el = spinners[i]!;
      expect(el.getAttribute('role')).toBe('progressbar');
      expect(el.getAttribute('aria-valuenow')).toBe(String(i));
      const gradId = el.shadowRoot?.querySelector('linearGradient')?.id;
      if (gradId) gradientIds.add(gradId);
    }
    expect(gradientIds.size).toBe(100);
  });
});

describe('SPIN-A09-F03: deterministic lifecycle cleanup & inert / timer disposal', () => {
  test('clears all timers, Escape listener and inert attributes on forceful unmount and destroy', async () => {
    vi.useFakeTimers();
    const sibling = document.createElement('main');
    sibling.textContent = 'Page content';
    document.body.append(sibling);

    const spinner = await add({
      mode: 'fullscreen',
      'block-interaction': 'true',
      cancelable: 'true',
      'show-elapsed-after-ms': '3000',
      'stall-timeout-ms': '4000',
      timeout: '5000',
    });

    expect(sibling.hasAttribute('inert')).toBe(true);
    expect(spinner.activeTimerCount).toBeGreaterThanOrEqual(3);

    const cancels: number[] = [];
    spinner.addEventListener('war-cancel', () => cancels.push(1));

    // Forceful unmount while Escape listener and timers are live.
    spinner.remove();
    expect(sibling.hasAttribute('inert')).toBe(false);
    expect(spinner.activeTimerCount).toBe(0);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(cancels).toHaveLength(0);

    // Re-attaching re-initializes cleanly without duplicating listeners.
    document.body.append(spinner);
    await spinner.updateComplete;
    expect(sibling.hasAttribute('inert')).toBe(true);

    spinner.destroy();
    expect(spinner.isConnected).toBe(false);
    expect(sibling.hasAttribute('inert')).toBe(false);
    expect(spinner.activeTimerCount).toBe(0);

    // Calling destroy() a second time is safe and idempotent.
    expect(() => spinner.destroy()).not.toThrow();
  });
});

describe('SPIN-A09-F04: fault-tolerant value & prop clamping', () => {
  test('clamps out-of-range values, handles NaN/Infinity/null/undefined and parses numeric strings', async () => {
    const spinner = await add({ determinate: '', value: '50' });
    expect(spinner.resolvedValue).toBe(50);
    expect(spinner.getAttribute('aria-valuenow')).toBe('50');
    expect(spinner.getAttribute('aria-valuemin')).toBe('0');
    expect(spinner.getAttribute('aria-valuemax')).toBe('100');

    const cases: readonly [unknown, number][] = [
      [-25, 0],
      [145, 100],
      [Number.NaN, 0],
      [Number.POSITIVE_INFINITY, 0],
      [Number.NEGATIVE_INFINITY, 0],
      [null, 0],
      [undefined, 0],
      ['72', 72],
    ];
    for (const [input, expected] of cases) {
      (spinner as unknown as { value: unknown }).value = input;
      await spinner.updateComplete;
      expect(spinner.resolvedValue).toBe(expected);
      expect(spinner.getAttribute('aria-valuenow')).toBe(String(expected));
    }
  });

  test('falls back invalid size, variant, color, type and mode strings safely', async () => {
    const spinner = await add({
      size: 'giant',
      variant: 'unknown-variant',
      color: 'invalid-tone',
      type: 'spiral',
      mode: 'floating',
    });
    expect(spinner.size).toBe('md');
    expect(spinner.variant).toBe('primary');
    expect(spinner.color).toBeUndefined();
    expect(spinner.resolvedKind).toBe('ring');
    expect(spinner.mode).toBe('inline');
    expect(spinner.getAttribute('data-war-mode')).toBe('inline');
    expect(spinner.getAttribute('data-war-variant')).toBe('primary');
  });
});

describe('SPIN-A09-F05: deterministic testing hooks (data-war-* & WarUITestMode)', () => {
  test('reflects data-war-* state attributes synchronously and honors WarUITestMode', async () => {
    WarUITestMode.instantTransitions = true;
    const spinner = await add({
      determinate: '',
      value: '40',
      variant: 'success',
      label: 'Syncing records',
    });

    expect(spinner.getAttribute('data-war-spinning')).toBe('true');
    expect(spinner.getAttribute('data-war-mode')).toBe('inline');
    expect(spinner.getAttribute('data-war-variant')).toBe('success');
    expect(spinner.getAttribute('data-war-determinate')).toBe('true');
    expect(spinner.hasAttribute('data-instant-transitions')).toBe(true);
    expect(spinner.getAttribute('role')).toBe('progressbar');
    expect(spinner.getAttribute('aria-label')).toBe('Syncing records');

    const stage = spinner.shadowRoot?.querySelector<HTMLElement>('.stage');
    expect(stage?.style.getPropertyValue('--war-spinner-transition')).toBe(
      '0ms',
    );

    spinner.spinning = false;
    spinner.determinate = false;
    await spinner.updateComplete;
    expect(spinner.getAttribute('data-war-spinning')).toBe('false');
    expect(spinner.getAttribute('data-war-determinate')).toBe('false');
    expect(spinner.getAttribute('role')).toBe('status');

    // Reference states all mount cleanly.
    expect(WarSpinner.referenceStates.length).toBeGreaterThanOrEqual(6);
    for (const ref of WarSpinner.referenceStates) {
      const sample = await add({}, { ...ref.props });
      expect(sample.getState().connected).toBe(true);
      sample.remove();
    }
  });

  test('operates cleanly when window.matchMedia is unavailable', async () => {
    vi.stubGlobal('matchMedia', undefined);
    const spinner = await add({ label: 'Safe fallback' });
    expect(spinner.getState().connected).toBe(true);
    expect(spinner.getAttribute('role')).toBe('status');
  });
});

describe('SPIN-A09-F06: ergonomic test driver (createSpinnerDriver)', () => {
  test('pierces Shadow DOM to inspect progress, label, slow hint and trigger cancel', async () => {
    vi.useFakeTimers();
    const first = await add({ id: 'first-spinner', label: 'Idle task' });
    const second = await add({
      id: 'upload-spinner',
      determinate: '',
      value: '60',
      label: 'Uploading archive',
      cancelable: 'true',
      'show-elapsed-after-ms': '1000',
    });

    const cancels: number[] = [];
    second.addEventListener('war-cancel', () => cancels.push(1));

    const driver = createSpinnerDriver('#upload-spinner');
    expect(driver.element).toBe(second);
    expect(driver.isSpinning()).toBe(true);
    expect(driver.isDeterminate()).toBe(true);
    expect(driver.getMode()).toBe('inline');
    expect(driver.getRole()).toBe('progressbar');
    expect(driver.getValue()).toBe(60);
    expect(driver.getValueText()).toContain('60%');
    expect(driver.getLabel()).toBe('Uploading archive');
    expect(driver.hasSlowHint()).toBe(false);

    vi.advanceTimersByTime(1000);
    await second.updateComplete;
    expect(driver.hasSlowHint()).toBe(true);
    driver.assertSpinning(true);
    driver.assertValue(60);
    driver.assertValueText('60%');
    driver.assertLabel('Uploading');
    driver.assertSlowHint(true);

    expect(driver.cancel()).toBe(true);
    expect(cancels).toHaveLength(1);

    expect(() => driver.assertValue(90)).toThrow(
      /spinning=true, value=60, mode="inline", label="Uploading archive"/,
    );

    const defaultDriver = createSpinnerDriver();
    expect(defaultDriver.element).toBe(first);
  });
});

describe('SPIN-A09-F07: strict Content Security Policy (CSP) compliance', () => {
  test('injects zero inline style tags and updates progress arc via CSSOM', async () => {
    const violations: Event[] = [];
    const onViolation = (event: Event): void => {
      violations.push(event);
    };
    document.addEventListener('securitypolicyviolation', onViolation);
    try {
      const spinner = await add({ determinate: '', value: '25' });
      const audit = auditSpinnerCsp(spinner);
      expect(audit.inlineStyleTags).toBe(0);
      expect(audit.adoptedStyleSheets).toBeGreaterThan(0);
      expect(audit.cspCompliant).toBe(true);

      const arc = spinner.shadowRoot?.querySelector<SVGElement>('[part="progress-arc"]');
      expect(arc?.style.getPropertyValue('stroke-dasharray')).toBe('25 100');
      expect(arc?.style.getPropertyValue('--war-spinner-dash-offset')).toBe('75');

      spinner.value = 80;
      await spinner.updateComplete;
      expect(arc?.style.getPropertyValue('stroke-dasharray')).toBe('80 100');
      expect(arc?.style.getPropertyValue('--war-spinner-dash-offset')).toBe('20');
      expect(violations).toHaveLength(0);
      expect(spinner.diagnostics().cspCompliant).toBe(true);
    } finally {
      document.removeEventListener('securitypolicyviolation', onViolation);
    }
  });
});

describe('SPIN-A09-F08: container-scoped overlay boundary clamping (mode="overlay")', () => {
  test('scopes overlay and inert strictly to Card A while Card B stays clear and restores position', async () => {
    const wrapper = document.createElement('div');
    const cardA = document.createElement('section');
    const cardAContent = document.createElement('button');
    cardAContent.textContent = 'Card A Action';
    cardA.append(cardAContent);

    const cardB = document.createElement('section');
    const cardBButton = document.createElement('button');
    cardBButton.textContent = 'Card B Action';
    cardB.append(cardBButton);

    wrapper.append(cardA, cardB);
    document.body.append(wrapper);

    const spinner = await add({ mode: 'overlay', label: 'Loading chart' }, {}, cardA);

    expect(cardA.style.position).toBe('relative');
    expect(cardA.getAttribute('aria-busy')).toBe('true');
    expect(cardAContent.hasAttribute('inert')).toBe(true);
    expect(cardB.hasAttribute('inert')).toBe(false);
    expect(cardBButton.hasAttribute('inert')).toBe(false);
    expect(cardB.getAttribute('aria-busy')).toBeNull();

    // Deactivating restores parent inline position and inert cleanly.
    spinner.spinning = false;
    await spinner.updateComplete;
    expect(cardA.style.position).toBe('');
    expect(cardAContent.hasAttribute('inert')).toBe(false);
    expect(cardA.getAttribute('aria-busy')).toBeNull();

    // auto-position-parent="false" leaves parent position untouched.
    spinner.autoPositionParent = false;
    spinner.spinning = true;
    await spinner.updateComplete;
    expect(cardA.style.position).toBe('');
  });

  test('adapts compactly inside very short containers (height < 120px)', async () => {
    const shortCard = document.createElement('div');
    shortCard.getBoundingClientRect = () => ({
      width: 240,
      height: 80,
      top: 0,
      left: 0,
      right: 240,
      bottom: 80,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    document.body.append(shortCard);

    const spinner = await add({ mode: 'overlay', 'show-card': '' }, {}, shortCard);
    const layer = spinner.shadowRoot?.querySelector('.layer');
    expect(layer?.hasAttribute('data-compact-overlay')).toBe(true);
  });
});

describe('SPIN-A09-F09: smooth determinate progress interpolation (smoothProgress)', () => {
  test('uses transition by default, snaps on smoothProgress=false, reduced-motion or test mode, and handles backward jumps', async () => {
    const spinner = await add({ determinate: '', value: '10' });
    const stage = spinner.shadowRoot?.querySelector<HTMLElement>('.stage');
    expect(spinner.smoothProgress).toBe(true);
    expect(stage?.style.getPropertyValue('--war-spinner-transition')).toBe(
      '300ms',
    );

    spinner.value = 80;
    await spinner.updateComplete;
    expect(spinner.getAttribute('aria-valuenow')).toBe('80');

    // Backward jump (retry scenario)
    spinner.value = 20;
    await spinner.updateComplete;
    expect(spinner.getAttribute('aria-valuenow')).toBe('20');
    expect(spinner.getAttribute('aria-valuetext')).toContain('20%');

    // Disable smooth progress -> instant 0ms snap
    spinner.smoothProgress = false;
    await spinner.updateComplete;
    expect(stage?.style.getPropertyValue('--war-spinner-transition')).toBe(
      '0ms',
    );

    // Re-enable smoothProgress but turn on reduced motion -> instant 0ms snap
    spinner.smoothProgress = true;
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    spinner.value = 60;
    await spinner.updateComplete;
    expect(stage?.style.getPropertyValue('--war-spinner-transition')).toBe(
      '0ms',
    );
  });
});

describe('SPIN-A09-F10: watchdog / stall timeout event (stallTimeoutMs, war-spinner-stall)', () => {
  test('emits war-spinner-stall once after timeout and resets when progress advances or stops', async () => {
    vi.useFakeTimers();
    const events: WarSpinnerStallDetail[] = [];
    const spinner = await add({
      determinate: '',
      value: '25',
      'stall-timeout-ms': '2000',
    });
    spinner.addEventListener('war-spinner-stall', (event) => {
      events.push((event as CustomEvent<WarSpinnerStallDetail>).detail);
    });

    vi.advanceTimersByTime(1500);
    expect(events).toHaveLength(0);

    // Advancing progress resets the stall timer.
    spinner.value = 50;
    await spinner.updateComplete;

    vi.advanceTimersByTime(1500);
    expect(events).toHaveLength(0);

    // Full 2000ms without progress -> emits once.
    vi.advanceTimersByTime(600);
    expect(events).toHaveLength(1);
    expect(events[0]?.value).toBe(50);
    expect(events[0]?.elapsedMs).toBeGreaterThanOrEqual(2000);

    // Does not emit a second time while still stalled at same value.
    vi.advanceTimersByTime(4000);
    expect(events).toHaveLength(1);

    // Stopping spinning clears stall state; restarting arms a new stall window.
    spinner.spinning = false;
    await spinner.updateComplete;
    expect(spinner.activeTimerCount).toBe(0);

    spinner.spinning = true;
    await spinner.updateComplete;
    vi.advanceTimersByTime(2000);
    expect(events).toHaveLength(2);
  });

  test('omitted or zero stallTimeoutMs creates zero extra timers', async () => {
    const a = await add();
    const b = await add({ 'stall-timeout-ms': '0' });
    expect(a.activeTimerCount).toBe(0);
    expect(b.activeTimerCount).toBe(0);
  });
});

describe('SPIN-A09-F11: dev-mode configuration diagnostics', () => {
  test('warns on determinate value with non-ring types, inline blockInteraction and invalid stallTimeoutMs', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    WarSpinner.development = true;
    WarSpinner.diagnosticsEnabled = true;

    const events: WarSpinnerDiagnosticsEventDetail[] = [];
    const spinner = new WarSpinner();
    spinner.setAttribute('type', 'dots');
    spinner.setAttribute('value', '50');
    spinner.setAttribute('block-interaction', 'true');
    spinner.setAttribute('stall-timeout-ms', '-100');
    spinner.addEventListener('war-spinner-diagnostics', (event) => {
      events.push(
        (event as CustomEvent<WarSpinnerDiagnosticsEventDetail>).detail,
      );
    });
    document.body.append(spinner);
    await spinner.updateComplete;

    const codes = events.map((entry) => entry.code);
    expect(codes).toContain('value-on-indeterminate-type');
    expect(codes).toContain('block-interaction-inline');
    expect(codes).toContain('invalid-stall-timeout');
    expect(warnSpy).toHaveBeenCalled();
    expect(spinner.diagnostics().warnings.length).toBeGreaterThanOrEqual(3);
  });

  test('respects WarUITestMode.silentWarnings and pure validator returns empty for valid config', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    WarSpinner.development = true;
    WarUITestMode.silentWarnings = true;

    await add({ type: 'bars', value: '40' });
    expect(warnSpy).not.toHaveBeenCalled();

    const clean = validateSpinnerConfig({
      type: 'ring',
      mode: 'inline',
      size: 'md',
      value: 50,
      hasValueAttr: true,
      determinate: true,
      blockInteraction: true,
      hasBlockInteractionAttr: false,
      stallTimeoutMs: 5000,
      hasStallTimeoutAttr: true,
      decorative: false,
      cancelable: false,
      announce: false,
      roleMode: 'auto',
    });
    expect(clean).toEqual([]);
  });
});

describe('SPIN-A09-F12: headless spinner state, progress & ARIA engine (createSpinnerController)', () => {
  test('manages clamped progress, ARIA prop getters, stall watchdog, cancel and cleanup', () => {
    const clock = createSpinnerFakeClock(1000);
    const stalls: WarSpinnerStallDetail[] = [];
    const cancels: number[] = [];
    const updates: number[] = [];

    const controller = createSpinnerController({
      determinate: true,
      value: 120,
      label: 'Importing contacts',
      cancelable: true,
      cancelLabel: 'Stop import',
      stallTimeoutMs: 3000,
      showElapsedAfterMs: 1500,
      clock,
      onStall: (detail) => stalls.push(detail),
      onCancel: (detail) => cancels.push(detail.elapsed),
    });

    const unsub = controller.subscribe((state) => updates.push(state.value));

    expect(controller.getState().value).toBe(100);
    expect(controller.getSpinnerProps()).toMatchObject({
      role: 'progressbar',
      'aria-label': 'Importing contacts',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': '100',
      'aria-valuetext': '100%',
      'aria-busy': 'true',
      'data-war-spinning': 'true',
      'data-war-determinate': 'true',
    });
    expect(controller.getLabelProps()).toMatchObject({
      'aria-hidden': 'true',
      textContent: 'Importing contacts',
    });

    controller.setValue(40);
    expect(controller.getState().value).toBe(40);
    expect(controller.getSpinnerProps()['aria-valuenow']).toBe('40');

    clock.tick(1500);
    expect(controller.getState().slowHintShown).toBe(true);
    expect(stalls).toHaveLength(0);

    clock.tick(1500);
    expect(stalls).toHaveLength(1);
    expect(stalls[0]?.value).toBe(40);

    const cancelProps = controller.getCancelButtonProps();
    expect(cancelProps.hidden).toBe(false);
    expect(cancelProps.disabled).toBe(false);
    cancelProps.onClick();
    expect(cancels).toHaveLength(1);
    expect(controller.getCancelButtonProps().disabled).toBe(true);

    unsub();
    controller.destroy();
    expect(clock.pending).toBe(0);
    expect(controller.getState().destroyed).toBe(true);
    expect(updates.length).toBeGreaterThan(0);
  });

  test('supports SSR instantiation safely when window is undefined', () => {
    vi.stubGlobal('window', undefined);
    const controller = createSpinnerController({ label: 'SSR Loading' });
    expect(controller.getState()).toMatchObject({
      spinning: true,
      determinate: false,
      role: 'status',
      reducedMotion: false,
      label: 'SSR Loading',
    });
    expect(controller.getSpinnerProps()).toMatchObject({
      role: 'status',
      'aria-label': 'SSR Loading',
      'aria-busy': 'true',
    });
    controller.destroy();
  });
});
