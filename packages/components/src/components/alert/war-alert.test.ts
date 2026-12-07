import { afterEach, expect, test, vi } from 'vitest';
import { WarAlert, type WarAlertSeverity } from './war-alert.js';

async function make(
  properties: Partial<WarAlert> = {},
  parent: ParentNode = document.body,
) {
  const alert = document.createElement('war-alert');
  Object.assign(alert, properties);
  alert.textContent = 'Message for the reader.';
  parent.append(alert);
  await alert.updateComplete;
  return alert;
}

const part = (alert: WarAlert, name: string) =>
  alert.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('ALER-A01-F01 resolves all built-in levels, applies token families, and reacts to severity changes', async () => {
  const alert = await make({ severity: 'error' });
  expect(customElements.get('war-alert')).toBe(WarAlert);
  for (const [severity, tone] of Object.entries({
    success: 'success',
    info: 'info',
    warning: 'warning',
    error: 'danger',
    neutral: 'neutral',
  })) {
    alert.severity = severity;
    await alert.updateComplete;
    expect(part(alert, 'base')?.dataset.severity).toBe(severity);
    expect(part(alert, 'base')?.style.getPropertyValue('--alert-tone')).toBe(
      `var(--war-color-${tone})`,
    );
    expect(
      part(alert, 'icon')?.querySelector('path')?.getAttribute('d'),
    ).toBeTruthy();
  }
  alert.severity = 'unknown';
  await alert.updateComplete;
  expect(alert.effectiveSeverity).toBe('info');
  expect(part(alert, 'message')?.getAttribute('role')).toBe('status');
});

test('ALER-A01-F02 applies late registrations and rejects invalid and duplicate definitions', async () => {
  const critical: WarAlertSeverity = {
    tone: 'warning',
    icon: '‼',
    politeness: 'assertive',
    label: 'Critical',
  };
  const alert = await make({ severity: 'test-critical' });
  expect(alert.effectiveSeverity).toBe('info');
  expect(WarAlert.registerSeverity('test-critical', critical)).toBe(true);
  await alert.updateComplete;
  expect(alert.effectiveSeverity).toBe('test-critical');
  expect(part(alert, 'icon')?.textContent).toContain('‼');
  expect(part(alert, 'message')?.getAttribute('aria-live')).toBe('assertive');
  expect(part(alert, 'content')?.textContent).toContain('Critical');
  expect(WarAlert.registerSeverity('info', critical)).toBe(false);
  expect(WarAlert.registerSeverity('test-critical', critical)).toBe(false);
  expect(WarAlert.registerSeverity('', critical)).toBe(false);
  expect(
    WarAlert.registerSeverity('test-empty', { ...critical, icon: ' ' }),
  ).toBe(false);
  expect(
    WarAlert.registerSeverity('test-unknown-tone', {
      ...critical,
      tone: '',
    } as unknown as WarAlertSeverity),
  ).toBe(false);
  const snapshot = WarAlert.severityMap as Map<string, WarAlertSeverity>;
  snapshot.delete('test-critical');
  expect(WarAlert.severityMap.get('test-critical')).toEqual(critical);
});

test('ALER-A01-F03 reserves the decorative icon space and supports named, slotted and failed icons', async () => {
  const alert = await make({
    severity: 'warning',
    icon: '★',
    iconLabel: 'Featured',
  });
  const icon = part(alert, 'icon')!;
  expect(icon.getAttribute('role')).toBe('img');
  expect(icon.getAttribute('aria-label')).toBe('Featured');
  expect(icon.textContent).toContain('★');
  alert.setAttribute('show-icon', 'false');
  await alert.updateComplete;
  expect(part(alert, 'icon')).toBe(icon);
  expect(icon.hasAttribute('data-hidden')).toBe(true);
  expect(icon.getAttribute('aria-hidden')).toBe('true');
  alert.removeAttribute('show-icon');
  const picture = document.createElement('img');
  picture.alt = '';
  picture.slot = 'icon';
  alert.append(picture);
  const slot = icon.querySelector<HTMLSlotElement>('slot')!;
  slot.dispatchEvent(new Event('slotchange'));
  await alert.updateComplete;
  await alert.updateComplete;
  expect(slot.assignedElements()).toEqual([picture]);
  picture.dispatchEvent(new Event('error'));
  await alert.updateComplete;
  expect(slot.hidden).toBe(true);
  expect(icon.textContent).toContain('★');
  picture.dispatchEvent(new Event('load'));
  await alert.updateComplete;
  expect(slot.hidden).toBe(false);
  alert.icon = ' ';
  alert.iconLabel = '';
  await alert.updateComplete;
  expect(icon.querySelector('path')).toBeTruthy();
  expect(icon.getAttribute('aria-hidden')).toBe('true');
});

test('ALER-A01-F04 maps appearances per instance, with an explicit appearance before the variant alias', async () => {
  const first = await make({ variant: 'filled' });
  const second = await make({ appearance: 'outlined' });
  expect(part(first, 'base')?.dataset.appearance).toBe('filled');
  expect(part(second, 'base')?.dataset.appearance).toBe('outlined');
  first.appearance = 'soft';
  await first.updateComplete;
  expect(part(first, 'base')?.dataset.appearance).toBe('soft');
  second.setAttribute('appearance', 'unknown');
  await second.updateComplete;
  expect(part(second, 'base')?.dataset.appearance).toBe('soft');
});

test('ALER-A01-F05 keeps a multiline message, action slot and close button across density changes', async () => {
  const alert = await make({ density: 'compact', dismissible: true });
  const action = document.createElement('button');
  action.slot = 'actions';
  action.textContent = 'Review';
  alert.append(action);
  const close = part(alert, 'close');
  expect(close?.getAttribute('aria-label')).toBe('Dismiss alert');
  expect(part(alert, 'base')?.dataset.density).toBe('compact');
  alert.density = 'spacious';
  await alert.updateComplete;
  expect(part(alert, 'base')?.dataset.density).toBe('spacious');
  expect(part(alert, 'close')).toBe(close);
  expect(
    alert.shadowRoot
      ?.querySelector<HTMLSlotElement>('slot[name="actions"]')
      ?.assignedElements(),
  ).toEqual([action]);
  expect(alert.textContent).toContain('Message for the reader.');
  alert.setAttribute('density', 'wrong');
  await alert.updateComplete;
  expect(part(alert, 'base')?.dataset.density).toBe('comfortable');
});

test('ALER-A01-F06 renders a decorative severity accent on any logical edge', async () => {
  const alert = await make({
    severity: 'warning',
    accent: true,
    appearance: 'outlined',
  });
  expect(part(alert, 'accent')?.getAttribute('aria-hidden')).toBe('true');
  for (const position of ['start', 'end', 'top', 'bottom'] as const) {
    alert.accentPosition = position;
    await alert.updateComplete;
    expect(part(alert, 'accent')?.dataset.position).toBe(position);
  }
  alert.accent = false;
  await alert.updateComplete;
  expect(part(alert, 'accent')).toBeNull();
  expect(part(alert, 'base')?.dataset.appearance).toBe('outlined');
});

test('ALER-A01-F07 clamps elevation and can suppress its shadow', async () => {
  const alert = await make({ elevation: -3 });
  expect(part(alert, 'base')?.dataset.elevation).toBe('0');
  alert.elevation = 8;
  alert.shadow = false;
  await alert.updateComplete;
  expect(part(alert, 'base')?.dataset.elevation).toBe('2');
  expect(part(alert, 'base')?.dataset.shadow).toBe('false');
  alert.removeAttribute('shadow');
  alert.elevation = Number.NaN;
  await alert.updateComplete;
  expect(part(alert, 'base')?.dataset.elevation).toBe('0');
});

test('ALER-A01-F08 combines inverse and monochrome while retaining the severity and icon', async () => {
  const alert = await make({ severity: 'success', inverse: true });
  expect(part(alert, 'base')?.hasAttribute('data-inverse')).toBe(true);
  alert.monochrome = true;
  await alert.updateComplete;
  expect(part(alert, 'base')?.hasAttribute('data-monochrome')).toBe(true);
  expect(part(alert, 'base')?.dataset.severity).toBe('success');
  expect(part(alert, 'icon')?.querySelector('path')).toBeTruthy();
});

test('ALER-A01-F09 reflects severity-driven announcement timing and each override', async () => {
  const warn = await make({ severity: 'warning' });
  const success = await make({ severity: 'success' });
  expect(part(warn, 'message')?.getAttribute('aria-live')).toBe('assertive');
  expect(part(warn, 'message')?.getAttribute('role')).toBe('alert');
  expect(part(success, 'message')?.getAttribute('aria-live')).toBe('polite');
  success.politeness = 'assertive';
  warn.politeness = 'off';
  await Promise.all([warn.updateComplete, success.updateComplete]);
  expect(part(warn, 'message')?.getAttribute('aria-live')).toBe('off');
  expect(part(warn, 'message')?.hasAttribute('role')).toBe(false);
  expect(part(success, 'message')?.getAttribute('role')).toBe('alert');
  success.politeness = undefined;
  await success.updateComplete;
  expect(part(success, 'message')?.getAttribute('role')).toBe('status');
});

test('ALER-A01-F10 mirrors severity for multiple external dots and cleans up per alert', async () => {
  const host = document.createElement('section');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  const target = document.createElement('div');
  target.id = 'status';
  root.append(target);
  const first = await make(
    {
      statusIndicator: true,
      indicatorTarget: '#status',
      indicatorLabel: 'First status',
      collapsed: true,
      severity: 'error',
    },
    root,
  );
  const second = await make(
    { statusIndicator: true, indicatorTarget: target },
    root,
  );
  const dots = () => [
    ...target.querySelectorAll<HTMLElement>('[data-war-alert-indicator]'),
  ];
  expect(dots().map((dot) => dot.dataset.severity)).toEqual(['error', 'info']);
  expect(dots()[0]?.getAttribute('aria-label')).toBe('First status');
  expect(part(first, 'base')?.hasAttribute('data-inactive')).toBe(true);
  first.severity = 'success';
  await first.updateComplete;
  expect(dots()[0]?.dataset.severity).toBe('success');
  first.addEventListener('war-dismiss', (event) => event.preventDefault(), {
    once: true,
  });
  expect(first.dismiss()).toBe(false);
  expect(first.dismiss()).toBe(true);
  await first.updateComplete;
  expect(dots()).toHaveLength(1);
  second.remove();
  expect(dots()).toHaveLength(0);
  const third = await make({ statusIndicator: true, indicatorTarget: '[' });
  expect(part(third, 'indicator')?.getAttribute('aria-hidden')).toBe('true');
});

test('ALER-A01-F11 resolves the gradient alias and explicit flat treatment without changing the message', async () => {
  const alert = await make({
    severity: 'success',
    gradient: true,
    inverse: true,
  });
  expect(part(alert, 'base')?.dataset.surface).toBe('gradient');
  alert.surface = 'flat';
  await alert.updateComplete;
  expect(part(alert, 'base')?.dataset.surface).toBe('flat');
  expect(part(alert, 'base')?.hasAttribute('data-inverse')).toBe(true);
  alert.surface = undefined;
  alert.gradient = false;
  await alert.updateComplete;
  expect(part(alert, 'base')?.dataset.surface).toBe('flat');
});

test('ALER-A01-F12 inherits the nearest context, updates on removal, and respects explicit severity', async () => {
  const outer = document.createElement('section');
  const inner = document.createElement('section');
  outer.setAttribute('alert-severity', 'warning');
  inner.setAttribute('alert-severity', 'success');
  outer.append(inner);
  document.body.append(outer);
  const alert = await make({ inheritSeverity: true }, inner);
  expect(alert.effectiveSeverity).toBe('success');
  inner.removeAttribute('alert-severity');
  await vi.waitFor(() => expect(alert.effectiveSeverity).toBe('warning'));
  expect(part(alert, 'message')?.getAttribute('aria-live')).toBe('assertive');
  alert.severity = 'neutral';
  outer.setAttribute('alert-severity', 'error');
  await alert.updateComplete;
  expect(alert.effectiveSeverity).toBe('neutral');
  alert.severity = undefined;
  await alert.updateComplete;
  expect(alert.effectiveSeverity).toBe('error');
  alert.inheritSeverity = false;
  await alert.updateComplete;
  expect(alert.effectiveSeverity).toBe('info');
});

test('ALER-A01-F09 keeps one live region mounted through collapse, dismissal and reopening', async () => {
  const alert = await make({ severity: 'info', collapsed: true });
  const region = part(alert, 'message')!;
  expect(region.getAttribute('role')).toBe('status');
  expect(region.querySelector('slot')).toBeNull();
  alert.collapsed = false;
  await alert.updateComplete;
  expect(part(alert, 'message')).toBe(region);
  expect(region.querySelector('slot')).toBeTruthy();
  alert.dismiss();
  await alert.updateComplete;
  expect(region.querySelector('slot')).toBeNull();
  alert.open = true;
  await alert.updateComplete;
  expect(part(alert, 'message')).toBe(region);
  expect(alert.shadowRoot?.querySelectorAll('[aria-live]')).toHaveLength(1);
});

test('ALER-A02 composes title, description, media, meta, messages and clamping', async () => {
  const alert = await make({
    heading: 'Update',
    description: 'Details',
    media: 'https://example.com/a.png',
    mediaPosition: 'top',
    timestamp: '2026-12-07',
    meta: 'System',
    messages: ['one', 'two'],
    maxLines: 2,
    expandable: true,
    closable: true,
  });
  expect(part(alert, 'title')?.textContent).toBe('Update');
  expect(part(alert, 'description')?.textContent).toBe('Details');
  expect(part(alert, 'media')?.getAttribute('src')).toContain('a.png');
  expect(part(alert, 'content')?.getAttribute('data-media-position')).toBe(
    'top',
  );
  expect(part(alert, 'meta')?.textContent).toContain('System');
  expect(
    alert.shadowRoot?.querySelectorAll('[part="messages"] li'),
  ).toHaveLength(2);
  expect(part(alert, 'body')?.getAttribute('data-clamped')).toBe('true');
  part(alert, 'expand')?.click();
  await alert.updateComplete;
  expect(part(alert, 'body')?.hasAttribute('data-clamped')).toBe(false);
  expect(part(alert, 'close')).not.toBeNull();
  alert.closeButton = false;
  await alert.updateComplete;
  expect(part(alert, 'close')).toBeNull();
});

test('ALER-A02 loading shows a skeleton and priority collapses secondary content', async () => {
  const alert = await make({
    loading: true,
    priority: 'primary',
    compact: true,
    singleLine: true,
  });
  expect(part(alert, 'skeleton')).not.toBeNull();
  expect(part(alert, 'content')?.getAttribute('aria-busy')).toBe('true');
  expect(part(alert, 'base')?.getAttribute('data-density')).toBe('compact');
  alert.loading = false;
  await alert.updateComplete;
  expect(part(alert, 'secondary')?.hasAttribute('data-collapsed')).toBe(true);
  part(alert, 'details')?.click();
  await alert.updateComplete;
  expect(part(alert, 'secondary')?.hasAttribute('data-collapsed')).toBe(false);
});

test('ALER-A02 localizes the show more and show less labels', async () => {
  const alert = await make({ maxLines: 2, expandable: true });
  expect(part(alert, 'expand')?.textContent?.trim()).toBe('Show more');
  alert.showMoreLabel = 'More';
  await alert.updateComplete;
  expect(part(alert, 'expand')?.textContent?.trim()).toBe('More');
});

test('ALER-A03 auto-closes after the duration and pauses on hover', async () => {
  vi.useFakeTimers();
  try {
    const alert = await make({ autoClose: true, duration: 1000 });
    const closed = vi.fn();
    alert.addEventListener('war-close', closed);
    vi.advanceTimersByTime(400);
    alert.dispatchEvent(new Event('pointerenter'));
    vi.advanceTimersByTime(5000);
    expect(alert.open).toBe(true);
    expect(alert.remainingTime).toBe(600);
    alert.dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(600);
    await alert.updateComplete;
    expect(alert.open).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
    expect(alert.state).toBe('closed');
  } finally {
    vi.useRealTimers();
  }
});

test('ALER-A03 can prevent close, show, hide, toggle and restore', async () => {
  const alert = await make();
  alert.addEventListener('war-dismiss', (e) => e.preventDefault(), {
    once: true,
  });
  expect(alert.close()).toBe(false);
  expect(alert.open).toBe(true);
  expect(alert.hide()).toBe(true);
  await alert.updateComplete;
  expect(alert.state).toBe('closed');
  expect(alert.history).toContain(alert);
  expect(alert.restoreLast()).toBe(alert);
  await alert.updateComplete;
  expect(alert.open).toBe(true);
  alert.toggle();
  await alert.updateComplete;
  expect(alert.open).toBe(false);
  alert.show();
  await alert.updateComplete;
  expect(alert.state).toBe('open');
});

test('ALER-A03 uses a duration per severity and shows progress', async () => {
  vi.useFakeTimers();
  try {
    const alert = await make({
      severity: 'error',
      autoClose: true,
      duration: 1000,
      durationBySeverity: { error: 0, info: 200 },
      showProgress: true,
    });
    vi.advanceTimersByTime(5000);
    expect(alert.open).toBe(true);
    expect(part(alert, 'progress')).toBeNull();
    alert.severity = 'info';
    await alert.updateComplete;
    expect(part(alert, 'progress')).not.toBeNull();
    vi.advanceTimersByTime(250);
    await alert.updateComplete;
    expect(alert.open).toBe(false);
  } finally {
    vi.useRealTimers();
  }
});

test('ALER-A03 queues alerts one at a time by priority and persists dismissal', async () => {
  const a = await make({ queue: 'q' });
  const b = await make({ queue: 'q', queuePriority: 5 });
  await Promise.all([a.updateComplete, b.updateComplete]);
  expect(part(b, 'message')?.children.length).toBeGreaterThan(0);
  expect(part(a, 'message')?.children.length).toBe(0);
  b.dismiss();
  await Promise.all([a.updateComplete, b.updateComplete]);
  expect(part(a, 'message')?.children.length).toBeGreaterThan(0);
  const p = await make({ persistent: true, id: 'once' });
  p.dismiss();
  await p.updateComplete;
  const again = await make({ persistent: true, id: 'once' });
  expect(again.open).toBe(false);
  localStorage.clear();
});
