import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyCompat,
  codemodToastSource,
  migrationTable,
} from './toast-deprecations.js';
import {
  decodePlayground,
  enableDevOverlay,
  encodePlayground,
  playgroundToCode,
  playgroundToTest,
} from './toast-devtools.js';
import { runToastAxe } from './toast-axe.js';
import {
  fixtureSnapshotName,
  renderToastFixture,
  toastVisualFixtures,
} from './toast-fixtures.js';
import {
  toBeOpenToast,
  toHaveAnnounced,
  toHaveBeenDismissedWith,
  toHaveToastVariant,
} from './toast-matchers.js';
import {
  createToaster,
  getToastDebugState,
  resetWarToast,
} from './toast-store.js';
import { configureWarToast, warnOnce, WARNINGS } from './toast-warnings.js';
import { createAnnouncementRecorder } from './toast-announce.js';
import './war-toaster.js';

let n = 0;
const make = (config: Record<string, unknown> = {}) =>
  createToaster({
    id: `tool${++n}`,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
    ...config,
  });

afterEach(() => {
  configureWarToast({
    warnings: 'console',
    ignoreWarnings: [],
    onWarning: undefined,
  });
  resetWarToast();
});

describe('warnings', () => {
  it('has a unique message per code and routes to a handler once', () => {
    expect(
      Object.keys(WARNINGS).filter((c) => c.startsWith('WT-W')),
    ).toHaveLength(13);
    const handler = vi.fn();
    configureWarToast({ warnings: handler });
    warnOnce('WT-W001', 'x');
    warnOnce('WT-W001', 'x');
    warnOnce('WT-W001', 'y');
    expect(handler).toHaveBeenCalledTimes(2);
    expect(handler).toHaveBeenCalledWith({ code: 'WT-W001', message: 'x' });
  });

  it('can throw, stay silent or ignore codes', () => {
    configureWarToast({ warnings: 'error' });
    expect(() => warnOnce('WT-W002', 'bad')).toThrow('[WT-W002] bad');
    configureWarToast({ warnings: 'error', ignoreWarnings: ['WT-W002'] });
    expect(() => warnOnce('WT-W002', 'bad')).not.toThrow();
    const seen = vi.fn();
    configureWarToast({
      warnings: 'silent',
      ignoreWarnings: [],
      onWarning: seen,
    });
    warnOnce('WT-W003', 'quiet');
    expect(seen).toHaveBeenCalledOnce();
  });

  it('does nothing in production builds', () => {
    const handler = vi.fn();
    configureWarToast({ warnings: handler });
    vi.stubEnv('NODE_ENV', 'production');
    warnOnce('WT-W001', 'prod');
    vi.unstubAllEnvs();
    expect(handler).not.toHaveBeenCalled();
  });

  it('reports real misuse through the handler', () => {
    const handler = vi.fn();
    configureWarToast({ warnings: handler });
    make().show('x', { type: 'nonsense' });
    make({ devWarnings: true }).show('x', {
      style: '--a:1',
      actions: [{ id: 'a', label: 'A', href: 'http://example.com' }],
    });
    const codes = handler.mock.calls.map(
      (c) => (c[0] as { code: string }).code,
    );
    expect(codes).toEqual(
      expect.arrayContaining(['WT-W001', 'WT-S001', 'WT-S003']),
    );
  });
});

describe('deprecations and codemod', () => {
  it('maps old options with compat and reports them', () => {
    const handler = vi.fn();
    configureWarToast({ warnings: handler });
    const store = make({ compat: true });
    const seen: string[] = [];
    store.onSecurity((e) => seen.push(`${e.type}:${String(e.detail)}`));
    store.show('x', { timeout: 1234, closable: false, kind: 'error' } as never);
    const [t] = store.getSnapshot();
    expect(t).toMatchObject({
      duration: 1234,
      closeButton: 'never',
      type: 'error',
    });
    expect(seen).toEqual([
      'deprecated:timeout',
      'deprecated:closable',
      'deprecated:kind',
    ]);
    expect(handler).toHaveBeenCalledTimes(3);
    expect(applyCompat({ sticky: true }, () => undefined).options).toEqual({
      persistent: true,
    });
    expect(migrationTable()).toHaveLength(5);
  });

  it('rewrites old keys inside toast calls only', () => {
    const source = `toast('a', { timeout: 100, closable: true });\nconst other = { timeout: 1 };\ntoast.error("b", { sticky: true });`;
    const { code, changes } = codemodToastSource(source);
    expect(changes).toBe(3);
    expect(code).toContain("toast('a', { duration: 100, closeButton: true })");
    expect(code).toContain('const other = { timeout: 1 }');
    expect(code).toContain('persistent: true');
  });
});

describe('test mode and isolation', () => {
  it('makes animations instant and forces reduced motion', () => {
    const store = make({
      enterDuration: 500,
      exitDuration: 500,
      testMode: { animations: 'none', reducedMotion: true },
    });
    store.show('x', { duration: 0 });
    expect(store.getSnapshot()[0]?.state).toBe('visible');
    expect(store.isReducedMotion()).toBe(true);
    store.dismissAll();
    expect(store.getSnapshot()).toHaveLength(0);
  });

  it('reports debug state and detects leaks on reset', () => {
    const store = make();
    store.show('x', { duration: 5000 });
    expect(getToastDebugState().find((s) => s.id === store.id)?.timers).toBe(1);
    expect(() => resetWarToast({ assertClean: true })).toThrow(/leak/);
    expect(getToastDebugState()).toHaveLength(0);
    expect(resetWarToast({ assertClean: true })).toMatchObject({
      toasts: 0,
      timers: 0,
    });
  });
});

describe('matchers', () => {
  it('check open state, variant, dismissal reason and announcements', async () => {
    const store = make();
    const recorder = createAnnouncementRecorder(store);
    const handle = store.show('Saved', { variant: 'outlined', duration: 0 });
    expect(toBeOpenToast(handle).pass).toBe(true);
    expect(toBeOpenToast(store, 'nope').pass).toBe(false);
    expect(toHaveToastVariant(store, handle.id, 'outlined').pass).toBe(true);
    expect(toHaveAnnounced(recorder.entries, /Saved/).pass).toBe(true);
    expect(toHaveAnnounced(recorder.entries, 'Saved', 'assertive').pass).toBe(
      false,
    );
    expect((await toHaveBeenDismissedWith(handle, 'user')).pass).toBe(false);
    handle.dismiss({ reason: 'user' });
    expect((await toHaveBeenDismissedWith(handle, 'user')).pass).toBe(true);
  });
});

describe('axe helper and fixtures', () => {
  it('runs axe once per scenario and applies the allowlist', async () => {
    const run = vi.fn().mockResolvedValue({
      violations: [
        { id: 'color-contrast', help: 'c', nodes: [1] },
        { id: 'aria-x', help: 'a', nodes: [1, 2] },
      ],
    });
    const host = document.createElement('div');
    document.body.append(host);
    const results = await runToastAxe({ run }, host, {
      scenarios: [{ name: 'one', message: 'Hi', options: {} }],
      allowlist: { 'color-contrast': 'jsdom cannot compute colours' },
    });
    expect(run).toHaveBeenCalledOnce();
    expect(results[0]?.violations).toEqual([
      { id: 'aria-x', help: 'a', nodes: 2 },
    ]);
    expect(host.children).toHaveLength(0);
  });

  it('renders fixtures with stable names', async () => {
    const ids = toastVisualFixtures.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    const host = document.createElement('div');
    document.body.append(host);
    const region = await renderToastFixture(host, toastVisualFixtures[0]!, {
      theme: 'dark',
      dir: 'rtl',
    });
    expect(region.getAttribute('theme')).toBe('dark');
    expect(fixtureSnapshotName(toastVisualFixtures[0]!, 'dark', 'rtl')).toBe(
      'toast-type-neutral-dark-rtl',
    );
  });
});

describe('devtools', () => {
  it('shows toasts with pause reasons and cleans up', () => {
    const store = make();
    const overlay = enableDevOverlay(document, store.id);
    const handle = store.show('x', { duration: 0 });
    store.pause(handle.id, 'hover');
    expect(overlay.element.textContent).toContain('paused=[hover]');
    overlay.destroy();
    expect(document.querySelector('[data-war-toast-overlay]')).toBeNull();
  });

  it('round-trips the playground state and exports code and a test', () => {
    const config = { message: 'Saved ✓', type: 'success', duration: 3000 };
    const encoded = encodePlayground(config);
    expect(encoded).toMatch(/^[\w-]+$/);
    expect(decodePlayground(encoded)).toEqual(config);
    expect(decodePlayground('garbage')).toBeUndefined();
    expect(playgroundToCode(config)).toContain(
      'toast("Saved ✓", { type: "success", duration: 3000 });',
    );
    expect(playgroundToTest(config)).toContain('store.show("Saved ✓"');
  });
});

describe('governance data', () => {
  it('verifies subresource integrity strings', async () => {
    const { integrityOf, verifyIntegrity } =
      await import('./toast-governance.js');
    const sri = await integrityOf('hello');
    expect(sri.startsWith('sha384-')).toBe(true);
    expect(await verifyIntegrity('hello', sri)).toBe(true);
    expect(await verifyIntegrity('hello!', sri)).toBe(false);
    expect(await verifyIntegrity('hello', `sha1-abc ${sri}`)).toBe(true);
  });

  it('keeps the threat model and the AT matrix well formed', async () => {
    const { toastThreatModel } = await import('./toast-governance.js');
    const { toastAtMatrix, filterMatrix } =
      await import('./toast-at-matrix.js');
    expect(new Set(toastThreatModel.map((t) => t.id)).size).toBe(
      toastThreatModel.length,
    );
    for (const threat of toastThreatModel) {
      expect(threat.mitigations.length).toBeGreaterThan(0);
      for (const m of threat.mitigations)
        expect(m.featureId).toMatch(/^TOAS-A\d\d-F\d\d$/);
    }
    expect(new Set(toastAtMatrix.map((s) => s.scenarioId)).size).toBe(
      toastAtMatrix.length,
    );
    for (const scenario of toastAtMatrix)
      for (const result of scenario.results)
        expect(
          result.status === 'untested'
            ? result.verified === ''
            : /^\d{4}-\d\d-\d\d$/.test(result.verified),
        ).toBe(true);
    expect(filterMatrix({ at: 'TalkBack' })[0]?.results).toHaveLength(1);
  });
});

describe('browser test adapters', () => {
  it('drives hooks through a playwright-like page and a cypress-like window', async () => {
    const {
      installToastTestHooks,
      playwrightToastPage,
      cypressToastPage,
      mountToaster,
    } = await import('./toast-test-adapters.js');
    const installed = installToastTestHooks({ id: 'adapters' });
    const { store } = installed;
    const uninstall = () => installed.uninstall();
    const page = playwrightToastPage({
      evaluate: (fn, arg) => Promise.resolve(fn(arg)),
    });
    const id = await page.show('From the page', { duration: 1000 });
    expect(id).toBeTruthy();
    expect((await page.toasts())[0]?.state).toBe('visible');
    await page.advance(999);
    expect(await page.toasts()).toHaveLength(1);
    await page.waitForIdle();
    expect(store.getSnapshot()).toHaveLength(0);
    const cypress = cypressToastPage(() =>
      Promise.resolve(globalThis as never),
    );
    await cypress.show('Again', { duration: 0 });
    expect(await cypress.dismissAll()).toBe(1);
    uninstall();
    await expect(cypress.flush()).rejects.toThrow(/installToastTestHooks/);
    const host = document.createElement('div');
    const mounted = mountToaster(host, { id: 'mounted' });
    expect(host.querySelector('war-toaster')?.getAttribute('toaster-id')).toBe(
      'mounted',
    );
    mounted.unmount();
    expect(host.children).toHaveLength(0);
  });
});
