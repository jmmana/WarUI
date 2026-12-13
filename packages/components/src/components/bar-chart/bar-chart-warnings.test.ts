import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarWarning } from './bar-chart-warnings.js';
import { mount } from './bar-chart-test-kit.js';
import {
  DeprecationTracker,
  WarningHub,
  conflicts,
  migrateOptions,
  securityReport,
} from './bar-chart-warnings.js';

afterEach(() => document.body.replaceChildren());

describe('conflict rules', () => {
  it('names the winner of each conflict', () => {
    const codes = conflicts({
      layout: 'percent',
      valueAxis: { max: 5, type: 'log' },
      barPadding: 1.5,
      label: '',
    }).map((w) => w.code);
    expect(codes).toEqual(['BARC-W001', 'BARC-W002', 'BARC-W003', 'BARC-W004']);
    expect(conflicts({ label: 'x' })).toEqual([]);
  });
});

describe('hub', () => {
  const warning = conflicts({ barPadding: 2, label: 'x' });
  it('warns once, again after the conflict is resolved and returns', () => {
    const seen = vi.fn<(w: WarWarning) => void>();
    const hub = new WarningHub();
    hub.update(warning, { onWarning: seen });
    hub.update(warning, { onWarning: seen });
    expect(seen).toHaveBeenCalledTimes(1);
    hub.update([], { onWarning: seen });
    hub.update(warning, { onWarning: seen });
    expect(seen).toHaveBeenCalledTimes(2);
  });
  it('suppresses with a reason, meta-warns without, and survives a throwing handler', () => {
    const seen = vi.fn<(w: WarWarning) => void>();
    const hub = new WarningHub();
    hub.update(warning, {
      onWarning: seen,
      suppress: [{ code: 'BARC-W003', reason: 'accepted' }],
    });
    expect(seen).not.toHaveBeenCalled();
    expect(hub.suppressed.get('BARC-W003')).toBe('accepted');
    new WarningHub().update([], { onWarning: seen, suppress: [{ code: 'x' }] });
    expect(seen.mock.calls[0]![0].code).toBe('BARC-W900');
    expect(() =>
      new WarningHub().update(warning, {
        onWarning: () => {
          throw new Error('boom');
        },
      }),
    ).not.toThrow();
  });
  it('throws at level error in development', () => {
    expect(() =>
      new WarningHub().update(warning, { level: 'error', onWarning: () => {} }),
    ).toThrow(/BARC-W003/);
    expect(new WarningHub().update(warning, { level: 'off' })).toEqual([]);
  });
});

describe('deprecations', () => {
  it('warns once per symbol and migrates names', () => {
    const t = new DeprecationTracker();
    const first = t.check(new Set(['barRadius']), new Set());
    expect(first[0]!.details).toMatchObject({
      since: '0.2.0',
      removal: '1.0.0',
      replacement: 'cornerRadius',
    });
    expect(t.check(new Set(['barRadius']), new Set())).toEqual([]);
    expect(migrateOptions({ barRadius: 4 })).toEqual({
      options: { cornerRadius: 4 },
      changes: ['barRadius -> cornerRadius'],
    });
  });
  it('chart renders the alias like the replacement and warns once', async () => {
    const seen = vi.fn<(w: WarWarning) => void>();
    const a = await mount({ barRadius: 6, onWarning: seen });
    const b = await mount({ cornerRadius: 6 });
    const radius = (c: typeof a) =>
      c.shadowRoot!.querySelector('.bar')!.getAttribute('rx');
    expect(radius(a)).toBe(radius(b));
    a.barRadius = 7;
    await a.updateComplete;
    expect(
      seen.mock.calls.filter((c) => c[0].code === 'BARC-D001'),
    ).toHaveLength(1);
  });
});

describe('security report', () => {
  it('is serialisable and lists unsafe options and the network posture', async () => {
    const chart = await mount();
    const report = chart.getSecurityReport();
    expect(JSON.parse(JSON.stringify(report))).toEqual(report);
    expect(report).toMatchObject({
      schema: 1,
      networkAccess: 'none',
      sanitizer: 'none',
      unsafeOptions: [],
    });
    expect(
      securityReport(
        { dangerouslyAllowHtml: true, unsafeX: 1, remote: {} },
        '1',
      ).unsafeOptions,
    ).toHaveLength(2);
  });
});

describe('experimental opt-in', () => {
  it('warns once without the flag and stays silent with it', async () => {
    const seen = vi.fn<(w: WarWarning) => void>();
    await mount({
      transforms: [],
      remote: undefined,
      valueAxis: { domainMode: 'locked' },
      onWarning: seen,
    });
    expect(seen.mock.calls.map((c) => c[0].code)).toEqual(['BARC-X001']);
    const quiet = vi.fn<(w: WarWarning) => void>();
    await mount({
      valueAxis: { domainMode: 'locked' },
      experimental: true,
      onWarning: quiet,
    });
    expect(quiet).not.toHaveBeenCalled();
  });
});

describe('break merge warning', () => {
  it('warns when breaks overlap', () => {
    const w = conflicts({
      label: 'x',
      valueAxis: {
        breaks: [
          { from: 1, to: 5 },
          { from: 3, to: 9 },
        ],
      },
    });
    expect(w.map((x) => x.code)).toEqual(['BARC-W005']);
  });
});
