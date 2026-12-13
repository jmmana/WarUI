import { describe, expect, it } from 'vitest';
import './war-drawer.js';
import {
  assertWarDrawerA11y,
  createWarDrawerHarness,
  registerWarDrawerCommands,
  warDrawerApiReference,
  warDrawerAuditContrast,
  warDrawerBatcher,
  warDrawerBindOpen,
  warDrawerChangelogBetween,
  warDrawerCheckBudget,
  warDrawerCompound,
  warDrawerContrastRatio,
  warDrawerCoordinator,
  warDrawerDeprecations,
  warDrawerFindNetworkApis,
  warDrawerFormatMessage,
  warDrawerInertExclusions,
  warDrawerInertTargets,
  warDrawerInitTheme,
  warDrawerLayerCss,
  warDrawerListenerOptions,
  warDrawerLocators,
  warDrawerMigrateProps,
  warDrawerResolveContainer,
  warDrawerResolveInitialMode,
  warDrawerResolveTemplates,
  warDrawerRunConformance,
  warDrawerSnapshotCss,
  warDrawerSourceFor,
  warDrawerSsrId,
  warDrawerToastLayer,
} from './drawer-support.js';

describe('inert exclusions and live regions', () => {
  it('keeps live regions and excluded elements out of the inert set', () => {
    document.body.innerHTML =
      '<main id="m"></main><div id="toasts" data-war-live-region></div><nav id="tb"></nav>';
    const ex = warDrawerInertExclusions(document.body, ['#tb']);
    expect(ex.map((e) => e.id).sort()).toEqual(['tb', 'toasts']);
    const targets = warDrawerInertTargets(document.body, ex);
    expect(targets.map((e) => e.id)).toEqual(['m']);
    expect(warDrawerToastLayer(10)).toBe(11);
    expect(warDrawerToastLayer(10, 5)).toBe(5);
  });
});

describe('compound wiring', () => {
  it('links trigger, title, description and close', () => {
    const drawer = document.createElement('div') as unknown as HTMLElement & {
      open: boolean;
    };
    const trigger = document.createElement('button');
    const close = document.createElement('button');
    const title = document.createElement('h2');
    const stop = warDrawerCompound(drawer, { trigger, close, title });
    trigger.click();
    expect(drawer.open).toBe(true);
    expect(trigger.getAttribute('aria-controls')).toBe(drawer.id);
    expect(drawer.getAttribute('aria-labelledby')).toBe(title.id);
    close.click();
    expect(drawer.open).toBe(false);
    stop();
    trigger.click();
    expect(drawer.open).toBe(false);
  });

  it('merges templates', () => {
    expect(
      warDrawerResolveTemplates({ header: 'a', empty: 'e' }, { header: 'b' }),
    ).toEqual({
      header: 'b',
      empty: 'e',
    });
    expect(
      warDrawerResolveTemplates({ header: 'a' }, { footer: 'f' }, false),
    ).toEqual({
      footer: 'f',
    });
  });
});

describe('modes and messages', () => {
  it('resolves the initial mode', () => {
    const map = { 0: 'temporary', 900: 'permanent' } as const;
    expect(
      warDrawerResolveInitialMode(map, 1200, 'temporary', 'viewport'),
    ).toBe('permanent');
    expect(warDrawerResolveInitialMode(map, 1200)).toBe('temporary');
    expect(warDrawerResolveInitialMode(undefined, 1200, 'persistent')).toBe(
      'persistent',
    );
  });

  it('interpolates, pluralises and formats numbers', () => {
    expect(warDrawerFormatMessage('Hi {name}', { name: 'Ana' })).toBe('Hi Ana');
    const t = '{n, plural, one {# item} other {# items}}';
    expect(warDrawerFormatMessage(t, { n: 1 })).toBe('1 item');
    expect(warDrawerFormatMessage(t, { n: 1500 })).toBe('1,500 items');
    expect(warDrawerFormatMessage('{n, number}', { n: 1234.5 }, 'de')).toBe(
      '1.234,5',
    );
    expect(warDrawerFormatMessage('{x}', {})).toBe('{x}');
  });
});

describe('theme', () => {
  it('layers css and applies stored theme', () => {
    expect(warDrawerLayerCss('a{}', 'war.base')).toContain('@layer war.base');
    expect(warDrawerLayerCss('a{}', null)).toBe('a{}');
    const root = document.createElement('html');
    expect(warDrawerInitTheme(root, { getItem: () => 'dark' })).toBe('dark');
    expect(root.getAttribute('data-war-theme')).toBe('dark');
    expect(
      warDrawerInitTheme(root, {
        getItem: () => {
          throw new Error('blocked');
        },
      }),
    ).toBe('light');
  });

  it('audits contrast', () => {
    expect(warDrawerContrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(
      21,
      0,
    );
    const report = warDrawerAuditContrast(
      [
        { name: 'strong', foreground: [0, 0, 0], background: [255, 255, 255] },
        {
          name: 'weak',
          foreground: [200, 200, 200],
          background: [255, 255, 255],
        },
      ],
      'AA',
    );
    expect(report.pass).toBe(false);
    expect(report.results.map((r) => r.pass)).toEqual([true, false]);
    expect(JSON.parse(JSON.stringify(report))).toEqual(report);
  });
});

describe('performance and ssr', () => {
  it('uses passive listeners unless cancelling', () => {
    expect(warDrawerListenerOptions().passive).toBe(true);
    expect(warDrawerListenerOptions(true).passive).toBe(false);
  });

  it('runs all reads before writes in one flush', () => {
    const jobs: (() => void)[] = [];
    const b = warDrawerBatcher((cb) => jobs.push(cb));
    const order: string[] = [];
    b.mutate(() => order.push('w1'));
    b.measure(() => order.push('r1'));
    b.mutate(() => order.push('w2'));
    expect(jobs).toHaveLength(1);
    jobs[0]!();
    expect(order).toEqual(['r1', 'w1', 'w2']);
  });

  it('checks budgets', () => {
    expect(
      warDrawerCheckBudget([{ entry: 'core', bytes: 10, limit: 20 }]).pass,
    ).toBe(true);
    expect(
      warDrawerCheckBudget([{ entry: 'core', bytes: 30, limit: 20 }]).failures,
    ).toEqual(['core']);
  });

  it('resolves containers safely without a document', () => {
    expect(warDrawerResolveContainer('#x', null)).toBeUndefined();
    expect(warDrawerResolveContainer('#x', null, 'inline')).toBe('inline');
    expect(warDrawerResolveContainer(undefined)).toBe(document.body);
    const next = warDrawerSsrId('p');
    expect([next(), next()]).toEqual(['p-1', 'p-2']);
  });
});

describe('coordination and adapters', () => {
  it('shares a registry and reports foreign drawers', () => {
    const scope: Record<string, unknown> = {};
    const a = warDrawerCoordinator(scope);
    const b = warDrawerCoordinator(scope);
    a.open('a');
    let foreign: string[] = [];
    b.open('b', (ids) => (foreign = ids));
    expect(foreign).toEqual(['a']);
    expect(b.ownsScrollLock('b')).toBe(false);
    a.close('a');
    expect(b.ownsScrollLock('b')).toBe(true);
    const iso = warDrawerCoordinator(scope, 'war-drawer-registry', 'isolated');
    expect(iso.stack).toEqual([]);
  });

  it('runs conformance and binds open', async () => {
    let open = false;
    const report = await warDrawerRunConformance({
      open: () => void (open = true),
      close: () => void (open = false),
      isOpen: () => open,
    });
    expect(report.pass).toBe(true);
    const el = document.createElement('div') as unknown as HTMLElement & {
      open: boolean;
    };
    let value = false;
    const off = warDrawerBindOpen(
      el,
      () => true,
      (v) => (value = v),
    );
    expect(el.open).toBe(true);
    el.dispatchEvent(
      new CustomEvent('war-open-change', { detail: { open: false } }),
    );
    expect(value).toBe(false);
    off();
  });
});

describe('test tooling', () => {
  it('drives a real drawer through the harness and a11y rules', async () => {
    const drawer = document.createElement('war-drawer');
    drawer.setAttribute('label', 'Settings');
    drawer.innerHTML = '<p>Body</p>';
    document.body.append(drawer);
    await drawer.updateComplete;
    const h = createWarDrawerHarness(drawer);
    expect(h.isOpen()).toBe(false);
    await h.open();
    expect(h.isOpen()).toBe(true);
    expect(h.getCloseButton()).not.toBeNull();
    expect(h.getTitle()).not.toBeUndefined();
    const results = assertWarDrawerA11y(drawer);
    expect(results.find((r) => r.rule === 'name')?.pass).toBe(true);
    expect(results.map((r) => r.rule)).toContain('inert-background');
    await h.close();
    expect(h.isOpen()).toBe(false);
    drawer.remove();
  });

  it('builds locators, commands and snapshot css', () => {
    expect(warDrawerLocators('d').expectOpen).toBe('[data-testid="d"][open]');
    const names: string[] = [];
    expect(registerWarDrawerCommands({ add: (n) => names.push(n) })).toEqual(
      names,
    );
    expect(warDrawerSnapshotCss({ snapshotMode: false })).toBe('');
    expect(warDrawerSnapshotCss({ snapshotMode: true })).toContain(
      'animation:none',
    );
    expect(
      warDrawerSnapshotCss({ snapshotMode: true, hideCaret: false }),
    ).not.toContain('caret');
  });
});

describe('docs tooling', () => {
  it('builds source, api reference, migration and deprecations', () => {
    expect(
      warDrawerSourceFor({ placement: 'left', modal: true, size: undefined }),
    ).toBe('<war-drawer placement="left" modal></war-drawer>');
    expect(
      warDrawerApiReference({ open: {} }, ['war-open-change']).map(
        (e) => e.kind,
      ),
    ).toEqual(['property', 'event']);
    expect(warDrawerMigrateProps({ visible: true, size: 'm' })).toEqual({
      props: { open: true, size: 'm' },
      renamed: [['visible', 'open']],
    });
    const seen: string[] = [];
    expect(
      warDrawerDeprecations(
        { side: 'left' },
        { side: 'placement' },
        { onDevWarning: (m) => seen.push(m) },
      ),
    ).toHaveLength(1);
    expect(seen).toHaveLength(1);
    expect(
      warDrawerDeprecations(
        { side: 1 },
        { side: 'placement' },
        { suppressWarnings: true },
      ),
    ).toEqual([]);
  });

  it('compares versions and finds network APIs', () => {
    const log = [
      { version: '0.1.0', changes: ['a'] },
      { version: '0.2.0', changes: ['b'] },
      { version: '0.10.0', changes: ['c'] },
    ];
    expect(
      warDrawerChangelogBetween(log, '0.1.0', '0.10.0').map((e) => e.version),
    ).toEqual(['0.10.0', '0.2.0']);
    expect(
      warDrawerFindNetworkApis('const x = fetch(u); new WebSocket(s)'),
    ).toEqual(['fetch', 'WebSocket']);
    expect(warDrawerFindNetworkApis('const x = 1')).toEqual([]);
  });
});
