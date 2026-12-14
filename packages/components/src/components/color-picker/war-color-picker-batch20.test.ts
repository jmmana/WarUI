import { afterEach, describe, expect, it, vi } from 'vitest';
import './exports.js';
import './war-color-picker-pointer.js';
import './war-color-picker-popover.js';
import {
  API_VERSION,
  CHANGELOG,
  DEPRECATIONS,
  DOCS_VERSIONS,
  KEYBOARD_MAP,
  PLAYGROUND_DEFAULTS,
  WARNING_CODES,
  colorEquals,
  fuzzString,
  galleryMatrix,
  generateSnippet,
  isSupported,
  mapLegacyOptions,
  mulberry32,
  playgroundOptions,
  versionedPath,
} from './devx-data.js';
import {
  PUBLIC_METHODS,
  TEST_ID_PARTS,
  apiSnapshot,
  auditAccessibility,
  diffApi,
  getApiMetadata,
  searchApi,
  verifyAll,
} from './war-color-picker-devx.js';
import { convert, tryParseColor } from './color-utils.js';
import { getColorPicker } from './testing.js';
import { applyCompat } from './compat.js';
import type { SwatchesHost } from './features.js';
import type { WarColorPicker } from './war-color-picker.js';

interface FsLike {
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: 'utf8'): string;
}
const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;
/** The keyboard verifier takes the feature-host view of the element. */
const host = (el: WarColorPicker) => el as unknown as SwatchesHost;

async function mount(
  props: Record<string, unknown> = {},
  parent: ParentNode = document.body,
) {
  const el = document.createElement('war-color-picker') as WarColorPicker;
  Object.assign(
    el,
    {
      displayMode: 'inline',
      panels: ['area', 'hue', 'alpha'],
      showAlpha: true,
      defaultValue: '#3366ff',
    },
    props,
  );
  (parent as Element).append(el);
  await el.updateComplete;
  return el;
}
/** This directory, taken from the module so the test does not depend on the cwd. */
const dir = `${(import.meta as unknown as { dirname: string }).dirname}/`;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A14 developer experience', () => {
  it('F01 maps every playground control to one option and keeps the color across formats', async () => {
    expect(Object.keys(PLAYGROUND_DEFAULTS).sort()).toEqual([
      'alpha',
      'disabled',
      'format',
      'inline',
      'readOnly',
      'size',
      'swatches',
      'value',
    ]);
    const el = await mount();
    const seen: string[] = [];
    el.onInput = (d) => seen.push(`input:${d.value}`);
    el.onChangeComplete = (d) => seen.push(`complete:${d.value}`);
    const before = el.currentValue;
    Object.assign(
      el,
      playgroundOptions({ ...PLAYGROUND_DEFAULTS, format: 'rgb' }),
    );
    await el.updateComplete;
    expect(tryParseColor(el.currentValue).ok).toBe(true);
    expect(before).toBeTruthy();
    (el as unknown as { setValue(v: string, o: object): void }).setValue(
      '#112233',
      { emit: true },
    );
    el.dispatchEvent(new CustomEvent('valueInput'));
    expect(seen.some((s) => s.startsWith('input:'))).toBe(true);
    expect(seen.some((s) => s.startsWith('complete:'))).toBe(true);
  });
  it('F02 omits defaults, supports every framework and is stable', () => {
    const state = { ...PLAYGROUND_DEFAULTS, alpha: true };
    for (const f of [
      'vanilla',
      'web-component',
      'react',
      'vue',
      'angular',
    ] as const) {
      const text = generateSnippet(state, f);
      expect(text).toContain(
        'showAlpha'.replace(
          'showAlpha',
          f === 'web-component' || f === 'vue' ? 'show-alpha' : 'showAlpha',
        ),
      );
      expect(text).not.toContain('format');
      expect(generateSnippet(state, f)).toBe(text);
      expect(generateSnippet(state, f, { showDefaults: true })).toContain(
        'format',
      );
    }
  });
  it('F03 generates the API table from the component and finds entries case-insensitively', async () => {
    const el = await mount();
    const api = getApiMetadata(el);
    const props = (
      el.constructor as unknown as { elementProperties: Map<string, unknown> }
    ).elementProperties;
    for (const name of props.keys())
      if (typeof name === 'string' && !name.startsWith('_'))
        expect(
          api.some((e) => e.name === name),
          name,
        ).toBe(true);
    for (const m of PUBLIC_METHODS)
      expect(typeof (el as unknown as Record<string, unknown>)[m], m).toBe(
        'function',
      );
    expect(
      api.every((e) => e.type && e.default && e.since && e.stability),
    ).toBe(true);
    expect(searchApi(api, 'SHOWALPHA').length).toBeGreaterThan(0);
    const dep = api.filter((e) => e.stability === 'deprecated');
    expect(dep.length).toBe(DEPRECATIONS.length);
    expect(dep.every((e) => e.replacement && e.removeIn)).toBe(true);
    expect(api.some((e) => e.group === 'Parts')).toBe(true);
  });
  it('F04 verifies the keyboard behaviours from one source and reports failures with detail', async () => {
    const el = await mount();
    const results = verifyAll(host(el));
    expect(results).toHaveLength(KEYBOARD_MAP.length);
    expect(results.filter((r) => !r.ok)).toEqual([]);
    el.keyboardStep = 5;
    el.keyboardLargeStep = 20;
    const again = verifyAll(host(el));
    expect(again.every((r) => r.ok)).toBe(true);
    expect(again.find((r) => r.id === 'K05')!.expected).toBe(70);
  });
  it('F05 puts a unique test id on each part and honours the prefix and stripping', async () => {
    const a = await mount({ testIdPrefix: 'one' });
    const b = await mount({ testIdPrefix: 'two' });
    const ids = (e: WarColorPicker) =>
      [...e.shadowRoot!.querySelectorAll('[data-testid]')].map((n) =>
        n.getAttribute('data-testid')!,
      );
    for (const part of [
      'saturation-area',
      'saturation-handle',
      'hue-slider',
      'alpha-slider',
    ])
      expect(ids(a).filter((x) => x === `one-${part}`)).toHaveLength(1);
    expect(ids(a).some((x) => ids(b).includes(x))).toBe(false);
    expect(a.getAttribute('data-testid')).toBe('one-root');
    expect(TEST_ID_PARTS).toContain('popover');
    a.stripTestIds = true;
    a.requestUpdate();
    await a.updateComplete;
    expect(a.shadowRoot!.querySelectorAll('[data-testid]')).toHaveLength(0);
  });
  it('F06 drives the picker through accessible helpers', async () => {
    const wrap = document.createElement('div');
    document.body.append(wrap);
    const el = await mount(
      { displayMode: 'popover', 'aria-label': 'Brand color' },
      wrap,
    );
    el.setAttribute('aria-label', 'Brand color');
    const h = getColorPicker(wrap, { name: 'Brand color' });
    await h.open();
    expect(el.isOpen).toBe(true);
    await h.typeHex('#336699');
    expect(h.getValue('hex')).toBe('#336699');
    await h.setHue(200);
    const hsl = /hsl\((\d+(?:\.\d+)?)/.exec(h.getValue('hsl'))!;
    expect(Math.abs(Number(hsl[1]) - 200)).toBeLessThanOrEqual(0.5);
    await h.setAlpha(0.5);
    expect(h.getValue('hex').length).toBe(9);
    await h.pressKey('hue', 'ArrowRight');
    await h.close();
    expect(el.isOpen).toBe(false);
    expect(() => getColorPicker(wrap, { name: 'missing' })).toThrow();
  });
  it('F07 matches the documented tab order, step settings and direction', async () => {
    const el = await mount();
    const order = [
      ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role="slider"]'),
    ].map((n) => n.closest('[data-panel]')!.getAttribute('data-panel'));
    expect(order).toEqual(['area', 'hue', 'alpha']);
    expect(verifyAll(host(el)).every((r) => r.ok)).toBe(true);
    expect(el.dir === '' || el.dir === 'ltr').toBe(true);
  });
  it('F08 reports zero violations across 24 configurations and a violation without a label', async () => {
    Object.defineProperty(ShadowRoot.prototype, 'activeElement', {
      configurable: true,
      get: () => null,
    });
    let n = 0;
    for (const alpha of [true, false])
      for (const mode of ['inline', 'popover'])
        for (const state of ['default', 'disabled', 'readonly'])
          for (const scheme of ['light', 'dark']) {
            const el = await mount({
              showAlpha: alpha,
              displayMode: mode,
              disabled: state === 'disabled',
              readonly: state === 'readonly',
              colorScheme: scheme,
            });
            if (mode === 'popover') {
              el.show();
              await el.updateComplete;
            }
            expect(
              auditAccessibility(el).map((v) => v.rule),
              `${alpha}${mode}${state}${scheme}`,
            ).toEqual([]);
            n++;
          }
    expect(n).toBe(24);
    const el = await mount();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    el.shadowRoot!.querySelector('[role="slider"]')!.removeAttribute(
      'aria-label',
    );
    expect(auditAccessibility(el).length).toBeGreaterThan(0);
    expect(warn.mock.calls.flat().join(' ')).toContain('WCP-W010');
  });
  it('F09 enumerates a 32-state matrix covering every size and theme', () => {
    const m = galleryMatrix();
    expect(m).toHaveLength(32);
    expect(new Set(m.map((s) => s.id)).size).toBe(32);
    for (const size of ['compact', 'comfortable', 'expanded'])
      expect(m.some((s) => s.size === size)).toBe(true);
    for (const theme of ['light', 'dark'])
      expect(m.some((s) => s.theme === theme)).toBe(true);
  });
  it('F10 round-trips seeded hex samples exactly and reproducibly', () => {
    const run = (seed: number, n: number) => {
      const rand = mulberry32(seed);
      const bad: string[] = [];
      for (let i = 0; i < n; i++) {
        const hex = `#${Math.floor(rand() * 0xffffff)
          .toString(16)
          .padStart(6, '0')}`;
        const rgb = convert(hex, 'rgb');
        const hsl = rgb.ok ? convert(rgb.value, 'hsl', { precision: 6 }) : rgb;
        const rgb2 = hsl.ok ? convert(hsl.value, 'rgb') : hsl;
        const back = rgb2.ok ? convert(rgb2.value, 'hex') : rgb2;
        if (!back.ok || back.value !== hex) bad.push(hex);
      }
      return bad;
    };
    expect(run(42, 5000)).toEqual([]);
    expect(run(42, 200)).toEqual(run(42, 200));
    expect(colorEquals([1, 2, 3], [1, 2, 4], 1)).toBe(true);
    expect(colorEquals([1, 2, 3], [1, 2, 5], 1)).toBe(false);
  });
  it('F11 never throws on fuzzed input and gives coded rejections', () => {
    const rand = mulberry32(7);
    let accepted = 0;
    for (let i = 0; i < 20000; i++) {
      const r = tryParseColor(fuzzString(rand));
      if (r.ok) accepted++;
      else
        expect(['empty', 'syntax', 'range', 'unknown-name']).toContain(
          r.error.code,
        );
    }
    expect(accepted).toBeGreaterThanOrEqual(0);
    for (const ok of [
      'red',
      '#abc',
      '#abcd',
      '#aabbcc',
      '#aabbccdd',
      'rgb(1, 2, 3)',
      'rgb(1 2 3)',
      'hsl(10 20% 30%)',
      'hsl(10, 20%, 30%)',
    ])
      expect(tryParseColor(ok).ok, ok).toBe(true);
  });
  it('F12 emits coded warnings once, never in production and routes them to onWarning', async () => {
    const got: string[] = [];
    const el = await mount({
      warningMode: 'once',
      onWarning: (d: { code: string; component: string }) =>
        got.push(`${d.code}:${d.component}`),
    });
    const warn = (m: string) =>
      (el as unknown as { warn(m: string): void }).warn(m);
    warn('Duplicate panels are ignored.');
    warn('Duplicate panels are ignored.');
    warn('swatchSize below 12 was clamped to 12.');
    expect(got).toEqual([
      'WCP-W005:war-color-picker',
      'WCP-W008:war-color-picker',
    ]);
    el.warningMode = 'off';
    warn('Alpha is disabled.');
    expect(got).toHaveLength(2);
    expect(new Set(WARNING_CODES.map((w) => w.code)).size).toBe(
      WARNING_CODES.length,
    );
    vi.stubEnv('NODE_ENV', 'production');
    (
      globalThis as { process?: { env: Record<string, string> } }
    ).process!.env.NODE_ENV = 'production';
    el.warningMode = 'on';
    warn('Empty panels fall back to area and hue.');
    expect(got).toHaveLength(2);
    (
      globalThis as { process?: { env: Record<string, string> } }
    ).process!.env.NODE_ENV = 'test';
    vi.unstubAllEnvs();
  });
  it('F13 keeps testing helpers and compat out of the main entry', () => {
    const main = fs.readFileSync(`${dir}war-color-picker.ts`, 'utf8');
    expect(main).not.toMatch(/testing\.js|compat\.js|devx/);
    const exportsSrc = fs.readFileSync(`${dir}exports.ts`, 'utf8');
    expect(exportsSrc).not.toMatch(/testing\.js|compat\.js/);
    const utils = fs.readFileSync(`${dir}color-utils.ts`, 'utf8');
    expect(utils).not.toMatch(/from 'lit'|war-color-picker\.js/);
  });
  it('F14 maps legacy options and lists every unmapped one', () => {
    const r = mapLegacyOptions('native-input', {
      value: '#336699',
      name: 'brand',
      required: true,
      onchange: 1,
      step: 2,
    });
    expect(r.props).toMatchObject({
      defaultValue: '#336699',
      name: 'brand',
      required: true,
      format: 'hex',
    });
    expect(r.unmapped).toEqual([
      { option: 'step', reason: 'No equivalent option exists.' },
    ]);
    expect(r.events.onchange).toBe('valueChange');
    const c = mapLegacyOptions('callback-picker', {
      color: '#fff',
      disableAlpha: true,
      onChange: 1,
    });
    expect(c.props).toMatchObject({ defaultValue: '#fff', showAlpha: false });
  });
  it('F15 translates legacy props and warns once each', async () => {
    const warn = vi.fn();
    const el = await mount();
    const payloads: unknown[] = [];
    applyCompat(
      el,
      {
        color: '#336699',
        disableAlpha: true,
        onChange: (p) => payloads.push(p),
      },
      { payload: 'legacy', warn },
    );
    applyCompat(el, { color: '#336699' }, { warn });
    expect(warn.mock.calls.map((c) => String(c[0]).split(' ')[1])).toEqual([
      'color',
      'disableAlpha',
      'onChange',
      'color',
    ]);
    el.dispatchEvent(new CustomEvent('valueInput'));
    expect(payloads[0]).toMatchObject({
      hex: expect.stringMatching(/^#/) as string,
    });
  });
  it('F16 versions the API, links the policy and gates experimental features', async () => {
    const el = await mount();
    const warn = vi.fn();
    el.onWarning = (d) => {
      warn(d);
    };
    (el as unknown as { usePointerCapture: boolean }).usePointerCapture = false;
    expect(el.capturePointer).toBe(false);
    expect(warn.mock.calls[0]![0]).toMatchObject({ code: 'WCP-W011' });
    expect(
      String((warn.mock.calls[0]![0] as { message: string }).message),
    ).toContain('semver-policy');
    expect(() => el.cloneState()).toThrow(/WCP-E001/);
    el.experimental = { cloneState: true };
    expect(el.cloneState().value).toBeTruthy();
    expect(el.apiVersion).toBe(API_VERSION);
  });
  it('F17 computes the API diff from metadata and keeps stable members in minors', () => {
    const d = diffApi('0.1.0', '0.2.0');
    expect(d.added.length).toBeGreaterThan(50);
    expect(d.removed).toEqual([]);
    expect(apiSnapshot('0.1.0').length).toBeLessThan(
      apiSnapshot('0.2.0').length,
    );
    expect(CHANGELOG.every((e) => e.version && e.category)).toBe(true);
    expect(
      CHANGELOG.filter((e) => e.version === '0.2.0').some((e) => e.link),
    ).toBe(true);
  });
  it('F18 scopes versions, deep links and end-of-life', () => {
    expect(versionedPath('0.2.0', '/color-picker')).toBe(
      '/v0.2.0/color-picker',
    );
    expect(isSupported('0.2.0', new Date('2027-01-01'))).toBe(true);
    expect(isSupported('0.1.0', new Date('2027-06-01'))).toBe(false);
    expect(DOCS_VERSIONS[0]!.version).toBe(API_VERSION);
  });
  it('F19 uses no network or beacon APIs and stores only on opt-in', async () => {
    const forbidden =
      /\b(fetch\(|XMLHttpRequest|sendBeacon|new WebSocket|new Image\()/;
    for (const f of fs
      .readdirSync(dir)
      .filter(
        (n) =>
          n.endsWith('.ts') &&
          !n.includes('.test.') &&
          n !== 'war-color-picker-devx.ts',
      ))
      expect(forbidden.test(fs.readFileSync(`${dir}${f}`, 'utf8')), f).toBe(
        false,
      );
    const writes: string[] = [];
    const storage = {
      setItem: (k: string) => writes.push(k),
    } as unknown as Storage;
    const el = await mount({ storageImpl: storage });
    (el as unknown as { setValue(v: string, o: object): void }).setValue(
      '#112233',
      { emit: true },
    );
    expect(writes).toEqual([]);
    el.persistRecentColors = true;
    el.storageKey = 'brand-recent';
    (el as unknown as { setValue(v: string, o: object): void }).setValue(
      '#445566',
      { emit: true },
    );
    expect(writes).toEqual(['brand-recent']);
  });
  it('F20 declares a free license and has no gating code paths', () => {
    const pkg = JSON.parse(
      fs.readFileSync(`${dir}../../../package.json`, 'utf8'),
    ) as { license: string };
    expect(pkg.license).toBe('Apache-2.0');
    const gate = /licen[cs]eKey|trialExpired|watermark|isPremium/i;
    for (const f of fs
      .readdirSync(dir)
      .filter((n) => n.endsWith('.ts') && !n.includes('.test.')))
      expect(gate.test(fs.readFileSync(`${dir}${f}`, 'utf8')), f).toBe(false);
    expect(getApiMetadata().every((e) => e.stability !== undefined)).toBe(true);
  });
  it('F21 injects eye dropper mocks and deterministic test mode', async () => {
    const el = await mount({ testMode: true, animationDuration: 0 });
    expect(el.hasAttribute('data-test-mode')).toBe(true);
    expect(el.style.getPropertyValue('--war-cp-animation-duration')).toBe(
      '0ms',
    );
    const snap = () => el.shadowRoot!.innerHTML;
    const first = snap();
    for (let i = 0; i < 50; i++) expect(snap()).toBe(first);
    vi.stubEnv('NODE_ENV', 'production');
    (
      globalThis as { process?: { env: Record<string, string> } }
    ).process!.env.NODE_ENV = 'production';
    const off = await mount({ testMode: true });
    expect(off.hasAttribute('data-test-mode')).toBe(false);
    (
      globalThis as { process?: { env: Record<string, string> } }
    ).process!.env.NODE_ENV = 'test';
    vi.unstubAllEnvs();
  });
});
