import { afterEach, describe, expect, expectTypeOf, test, vi } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import * as pkg from '../../index.js';
import {
  applySpinnerBinding,
  cancelSpinner,
  defineWarSpinner,
  listenSpinner,
  mountSpinner,
  readSpinner,
  registerSpinner,
  renderSpinnerToString,
  setSpinnerData,
  spinnerEventNames,
  WarSpinner,
  type WarSpinnerCancelDetail,
  type WarSpinnerEventMap,
} from './exports.js';

interface FsLike {
  readFileSync(path: URL, encoding: 'utf8'): string;
}

const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;

function readRepoFile(relativeFromHere: string): string {
  return fs.readFileSync(new URL(relativeFromHere, import.meta.url), 'utf8');
}

async function add(
  attributes: Record<string, string> = {},
  parent: Element = document.body,
): Promise<WarSpinner> {
  const el = document.createElement('war-spinner');
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
  parent.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  WarUIConfig.reset();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('SPIN-A08 public exports', () => {
  test('all spinner framework, SSR, config, and testing helpers are exported', () => {
    for (const name of [
      'WarSpinner',
      'WarSpinnerService',
      'WarSpinnerConfigElement',
      'defineWarSpinner',
      'registerSpinner',
      'mountSpinner',
      'listenSpinner',
      'applySpinnerBinding',
      'renderSpinnerToString',
      'renderSpinnerHtml',
      'setSpinnerData',
      'readSpinner',
      'cancelSpinner',
    ] as const) {
      expect(typeof pkg[name]).toBe('function');
    }
    expect(Array.isArray(pkg.spinnerEventNames)).toBe(true);
    expect(pkg.spinnerEventNames).toHaveLength(15);
  });
});

describe('SPIN-A08-F01 plain JS & TypeScript custom element API', () => {
  test('augments HTMLElementTagNameMap and typed CustomEvent map', () => {
    expectTypeOf<
      HTMLElementTagNameMap['war-spinner']
    >().toEqualTypeOf<WarSpinner>();
    expectTypeOf<WarSpinnerEventMap['war-cancel']>().toEqualTypeOf<
      CustomEvent<WarSpinnerCancelDetail>
    >();
    expect(customElements.get('war-spinner')).toBe(WarSpinner);
  });

  test('captures pre-upgrade properties set before customElements.define', async () => {
    const tag = 'pre-upgrade-spinner';
    const host = document.createElement('div');
    host.innerHTML = `<${tag}></${tag}>`;
    const node = host.firstElementChild as HTMLElement & {
      value: number;
      spinning: boolean;
      size: string;
    };
    node.value = 75;
    node.spinning = false;
    node.size = 'lg';

    defineWarSpinner(tag);
    document.body.append(host);
    await (node as unknown as WarSpinner).updateComplete;

    expect(node).toBeInstanceOf(WarSpinner);
    expect(node.value).toBe(75);
    expect(node.spinning).toBe(false);
    expect(node.size).toBe('lg');
    expect(node.getAttribute('size')).toBe('lg');
  });

  test('reflects spinning, mode, variant, size and preserves state when moved across containers', async () => {
    const spinner = await add({
      size: 'lg',
      variant: 'success',
      mode: 'inline',
      determinate: '',
      value: '40',
      cancelable: '',
    });
    expect(spinner.getAttribute('spinning')).toBe('');
    expect(spinner.getAttribute('mode')).toBe('inline');
    expect(spinner.getAttribute('variant')).toBe('success');
    expect(spinner.getAttribute('size')).toBe('lg');

    const dest = document.createElement('section');
    document.body.append(dest);
    dest.append(spinner);
    await spinner.updateComplete;
    expect(spinner.spinning).toBe(true);
    expect(spinner.value).toBe(40);

    const seen: WarSpinnerCancelDetail[] = [];
    const stop = listenSpinner(spinner, 'war-cancel', (ev) => {
      seen.push(ev.detail);
    });
    expect(cancelSpinner(spinner)).toBe(true);
    expect(seen).toHaveLength(1);
    stop();
  });
});

describe('SPIN-A08-F02..F07 framework wrapper parity', () => {
  test('React, Angular, Vue and Blazor wrappers expose every WarSpinner event and slot', () => {
    const reactGen = readRepoFile(
      '../../../../react/src/generated/WarSpinner.tsx',
    );
    const angularGen = readRepoFile(
      '../../../../angular/src/generated/WarSpinner.ts',
    );
    const vueGen = readRepoFile('../../../../vue/src/generated/WarSpinner.ts');
    const blazorRazor = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarSpinner.razor',
    );
    const blazorCs = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarSpinner.razor.cs',
    );

    for (const eventName of spinnerEventNames) {
      expect(reactGen).toContain(`'${eventName}'`);
      expect(angularGen).toContain(`(${eventName})=`);
      expect(vueGen).toContain(`'on:${eventName}'`);
      expect(blazorCs).toContain(`["${eventName}"]`);
    }

    for (const slot of ['artwork', 'indicator', 'label']) {
      expect(angularGen).toContain(`slot='${slot}'`);
      expect(vueGen).toContain(`slot: '${slot}'`);
      expect(blazorRazor).toContain(`slot="${slot}"`);
    }
  });
});

describe('SPIN-A08-F08 SSR hydration', () => {
  test('hydrates SSR markup in place with matching ARIA and zero duplicate timers', async () => {
    const container = document.createElement('div');
    container.innerHTML = renderSpinnerToString({
      tag: 'war-spinner',
      size: 'lg',
      determinate: true,
      value: 55,
      locale: 'es',
    });
    const el = container.firstElementChild as WarSpinner;
    expect(el.getAttribute('role')).toBe('progressbar');
    expect(el.getAttribute('aria-label')).toBe('Progreso');

    document.body.append(container);
    await el.updateComplete;
    expect(el.size).toBe('lg');
    expect(el.value).toBe(55);
    expect(el.activeTimerCount).toBe(0);
  });
});

describe('SPIN-A08-F09 tree-shaking & modular package exports', () => {
  test('package.json declares component entrypoints and tight sideEffects', () => {
    const pkgJson = JSON.parse(readRepoFile('../../../package.json')) as {
      exports: Record<string, unknown>;
      sideEffects: string[];
    };
    expect(pkgJson.exports['./components/*']).toBeDefined();
    expect(pkgJson.sideEffects).toEqual([
      './dist/index.js',
      './dist/components/**/war-*.js',
      './dist/components/**/full.js',
      './dist/components/avatar/avatar-group-leaf.js',
      './dist/components/chat/extras/*.js',
      './dist/components/gauge/gauge-*.js',
      './dist/ssr.js',
      './dist/autocomplete.js',
      './dist/components/autocomplete/autocomplete-feature-*.js',
      './dist/features/*.js',
      './dist/locales/*.js',
      './dist/components/*/locales/*.js',
    ]);
  });
});

describe('SPIN-A08-F10 micro-frontend scoped registration', () => {
  test('defineWarSpinner registers idempotently, isolates prefixes, warns on conflict, and rejects invalid tags', async () => {
    const tagA = defineWarSpinner('mf-a-spinner');
    const tagB = defineWarSpinner('mf-b-spinner');
    expect(defineWarSpinner('mf-a-spinner')).toBe(tagA);
    expect(customElements.get(tagA)).not.toBe(customElements.get(tagB));

    const mounted = mountSpinner(
      document.body,
      { determinate: true, value: 30, label: 'MF A' },
      { tagName: tagA },
    );
    await mounted.element.updateComplete;
    expect(mounted.element.getAttribute('role')).toBe('progressbar');
    mounted.destroy();

    const conflictTag = 'already-taken-spinner';
    class OtherElement extends HTMLElement {}
    customElements.define(conflictTag, OtherElement);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() => defineWarSpinner(conflictTag)).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();

    expect(() => defineWarSpinner('invalidtag')).toThrow(RangeError);
    expect(registerSpinner({ prefix: 'team-x' })).toBe('team-x-spinner');
  });
});

describe('SPIN-A08-F11 global WarUIConfig & <war-ui-config> provider', () => {
  test('inherits across Shadow DOM, nests overrides, updates reactively, and respects instance props', async () => {
    const outer = document.createElement('war-ui-config');
    outer.setAttribute('size', 'lg');
    outer.setAttribute('variant', 'success');
    outer.setAttribute('locale', 'es');
    document.body.append(outer);

    const shadowHost = document.createElement('div');
    const root = shadowHost.attachShadow({ mode: 'open' });
    outer.append(shadowHost);

    const inner = document.createElement('war-ui-config');
    inner.setAttribute('size', 'sm');
    inner.setAttribute('respect-reduced-motion', 'false');
    root.append(inner);

    const inherited = await add({}, inner);
    expect(inherited.size).toBe('sm');
    expect(inherited.variant).toBe('success');
    expect(inherited.resolvedLocale).toBe('es');
    expect(inherited.respectReducedMotion).toBe(false);

    inner.setAttribute('size', 'xl');
    await Promise.resolve();
    await inherited.updateComplete;
    expect(inherited.size).toBe('xl');

    const explicit = await add({ size: 'xs', variant: 'danger' }, inner);
    expect(explicit.size).toBe('xs');
    expect(explicit.variant).toBe('danger');
  });

  test('WarUIConfig global defaults apply when no provider or instance prop is set', async () => {
    WarUIConfig.set({
      locale: 'fr',
      respectReducedMotion: false,
      i18n: { loadingLabel: 'Patientez...' },
    });
    const spinner = await add();
    expect(spinner.resolvedLocale).toBe('fr');
    expect(spinner.respectReducedMotion).toBe(false);
    expect(spinner.strings.loadingLabel).toBe('Patientez...');
  });
});

describe('SPIN-A08-F12 button & form loading pairing & testing helpers', () => {
  test('supports size=xs/sm, color=current, decorative=true without duplicate aria-busy', async () => {
    const btn = document.createElement('button');
    btn.setAttribute('aria-busy', 'true');
    document.body.append(btn);
    const spinner = await add(
      { size: 'xs', color: 'current', decorative: 'true' },
      btn,
    );

    expect(spinner.getAttribute('aria-hidden')).toBe('true');
    expect(spinner.hasAttribute('role')).toBe(false);
    expect(spinner.hasAttribute('aria-busy')).toBe(false);

    await setSpinnerData(spinner, { value: 50, determinate: true });
    expect(readSpinner(spinner)).toMatchObject({
      size: 'xs',
      determinate: true,
      value: 50,
    });

    const plain = await add();
    applySpinnerBinding(plain, { label: 'Submitting', variant: 'neutral' });
    await plain.updateComplete;
    expect(plain.label).toBe('Submitting');
    expect(plain.variant).toBe('neutral');
  });
});
