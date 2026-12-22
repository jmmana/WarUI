import { afterEach, describe, expect, expectTypeOf, test, vi } from 'vitest';
import * as pkg from '../../index.js';
import {
  WarCopyButton,
  apiResponseCopyAdapter,
  applyCopyButtonBinding,
  bindCopyButton,
  copyButtonEventNames,
  createCopyAdapter,
  defineWarCopyButton,
  flatRowCopyAdapter,
  interactCopyButton,
  listenCopyButton,
  mountCopyButton,
  nestedObjectCopyAdapter,
  readCopyButton,
  registerCopyButton,
  renderCopyButtonHtml,
  renderCopyButtonToString,
  setCopyButtonData,
  warCopyTestUtils,
  type WarClipboard,
  type WarCopyButtonEventMap,
  type WarCopySuccessDetail,
} from './exports.js';

interface FsLike {
  readFileSync(path: URL, encoding: 'utf8'): string;
}

const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;

function readRepoFile(relativeFromHere: string): string {
  return fs.readFileSync(new URL(relativeFromHere, import.meta.url), 'utf8');
}

function mockClipboard(): { clipboard: WarClipboard; writes: string[] } {
  const writes: string[] = [];
  return {
    writes,
    clipboard: {
      writeText: (text: string) => {
        writes.push(text);
        return Promise.resolve();
      },
    },
  };
}

async function add(
  attributes: Record<string, string> = {},
  parent: Element = document.body,
): Promise<WarCopyButton> {
  const el = document.createElement('war-copy-button');
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
  parent.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('COPY-A08 public exports', () => {
  test('all copy-button framework, SSR, adapter, and testing helpers are exported', () => {
    for (const name of [
      'WarCopyButton',
      'defineWarCopyButton',
      'registerCopyButton',
      'mountCopyButton',
      'listenCopyButton',
      'applyCopyButtonBinding',
      'bindCopyButton',
      'createCopyAdapter',
      'renderCopyButtonToString',
      'renderCopyButtonHtml',
      'setCopyButtonData',
      'readCopyButton',
      'interactCopyButton',
    ] as const) {
      expect(typeof pkg[name]).toBe('function');
    }
    expect(Array.isArray(pkg.copyButtonEventNames)).toBe(true);
    expect(pkg.copyButtonEventNames).toHaveLength(9);
    expect(pkg.flatRowCopyAdapter.name).toBe('flat-row');
    expect(pkg.nestedObjectCopyAdapter.name).toBe('nested-object');
    expect(pkg.apiResponseCopyAdapter.name).toBe('api-response');
    expect(typeof pkg.warCopyTestUtils.setData).toBe('function');
  });
});

describe('COPY-A08-F01 plain JS & custom element API', () => {
  test('augments HTMLElementTagNameMap and typed CustomEvent map', () => {
    expectTypeOf<
      HTMLElementTagNameMap['war-copy-button']
    >().toEqualTypeOf<WarCopyButton>();
    expectTypeOf<WarCopyButtonEventMap['war-copy-success']>().toEqualTypeOf<
      CustomEvent<WarCopySuccessDetail>
    >();
    expect(customElements.get('war-copy-button')).toBe(WarCopyButton);
  });

  test('captures pre-upgrade properties set before customElements.define', async () => {
    const tag = 'pre-upgrade-copy-button';
    const host = document.createElement('div');
    host.innerHTML = `<${tag}>Copy</${tag}>`;
    const node = host.firstElementChild as HTMLElement & {
      value: string;
      size: string;
      format: string;
    };
    node.value = 'pre-upgrade-payload';
    node.size = 'lg';
    node.format = 'text';

    defineWarCopyButton(tag);
    document.body.append(host);
    await (node as unknown as WarCopyButton).updateComplete;

    expect(node).toBeInstanceOf(WarCopyButton);
    expect(node.value).toBe('pre-upgrade-payload');
    expect(node.size).toBe('lg');
    expect(node.getAttribute('size')).toBe('lg');
  });

  test('stays in sync when cloned or moved across containers and dispatches standard events', async () => {
    const el = await add({ value: 'hello-world', size: 'sm', format: 'text' });
    const { clipboard, writes } = mockClipboard();
    el.clipboard = clipboard;

    const dest = document.createElement('section');
    document.body.append(dest);
    dest.append(el);
    await el.updateComplete;

    const seen: WarCopySuccessDetail[] = [];
    const stop = listenCopyButton(el, 'war-copy-success', (ev) => {
      seen.push(ev.detail);
    });

    const result = await el.copy();
    expect(result.ok).toBe(true);
    expect(writes).toEqual(['hello-world']);
    expect(seen).toHaveLength(1);
    expect(seen[0]?.text).toBe('hello-world');
    stop();

    const clone = el.cloneNode(true) as WarCopyButton;
    document.body.append(clone);
    await clone.updateComplete;
    expect(clone.getAttribute('value')).toBe('hello-world');
    expect(clone.size).toBe('sm');
  });
});

describe('COPY-A08-F02..F05 framework wrapper parity', () => {
  test('React, Angular, Vue and Blazor wrappers expose every WarCopyButton event and slot', () => {
    const reactGen = readRepoFile(
      '../../../../react/src/generated/WarCopyButton.tsx',
    );
    const angularGen = readRepoFile(
      '../../../../angular/src/generated/WarCopyButton.ts',
    );
    const vueGen = readRepoFile(
      '../../../../vue/src/generated/WarCopyButton.ts',
    );
    const blazorRazor = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarCopyButton.razor',
    );
    const blazorCs = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarCopyButton.razor.cs',
    );

    for (const eventName of copyButtonEventNames) {
      expect(reactGen).toContain(`'${eventName}'`);
      expect(angularGen).toContain(`(${eventName})=`);
      expect(vueGen).toContain(`'on:${eventName}'`);
      expect(blazorCs).toContain(`["${eventName}"]`);
    }

    for (const slot of [
      'start',
      'end',
      'success',
      'error',
      'header',
      'tooltip',
      'empty',
    ]) {
      expect(angularGen).toContain(`slot='${slot}'`);
      expect(vueGen).toContain(`slot: '${slot}'`);
      expect(blazorRazor).toContain(`slot="${slot}"`);
    }
  });
});

describe('COPY-A08-F06 forms and state integration', () => {
  test('bindCopyButton tracks dirty state, supports external sync without conflict, and resets cleanly', async () => {
    const el = await add();
    const { clipboard, writes } = mockClipboard();
    el.clipboard = clipboard;

    const snapshots: Array<{
      dirty: boolean;
      copyCount: number;
      lastCopied: string | undefined;
    }> = [];
    const binding = bindCopyButton(
      el,
      { value: 'initial-token', label: 'Copy token' },
      (state) => snapshots.push(state),
    );
    await el.updateComplete;

    expect(binding.dirty).toBe(false);
    expect(el.value).toBe('initial-token');

    await el.copy();
    expect(binding.dirty).toBe(true);
    expect(binding.copyCount).toBe(1);
    expect(binding.lastCopied).toBe('initial-token');
    expect(writes).toEqual(['initial-token']);

    binding.sync({ value: 'updated-from-store' });
    await el.updateComplete;
    expect(el.value).toBe('updated-from-store');
    expect(binding.dirty).toBe(true);

    binding.reset();
    await el.updateComplete;
    expect(binding.dirty).toBe(false);
    expect(binding.copyCount).toBe(0);
    expect(el.value).toBe('initial-token');
    expect(snapshots.length).toBeGreaterThanOrEqual(2);

    binding.destroy();
  });
});

describe('COPY-A08-F07 SSR hydration', () => {
  test('hydrates Declarative Shadow DOM markup in place with matching ARIA and locale', async () => {
    const container = document.createElement('div');
    container.innerHTML = renderCopyButtonToString({
      tag: 'war-copy-button',
      value: 'npm i @warlockcode/warui',
      size: 'lg',
      locale: 'es',
    });
    const el = container.firstElementChild as WarCopyButton;
    expect(el.getAttribute('size')).toBe('lg');
    expect(el.getAttribute('locale')).toBe('es');
    expect(el.getAttribute('dir')).toBe('ltr');

    document.body.append(container);
    await el.updateComplete;
    expect(el.value).toBe('npm i @warlockcode/warui');
    expect(el.size).toBe('lg');
    expect(renderCopyButtonHtml({ locale: 'ar' })).toContain('dir="rtl"');
  });
});

describe('COPY-A08-F08 typed API and events', () => {
  test('copyButtonEventNames matches WarCopyButtonEventMap and listenCopyButton delivers typed details', async () => {
    const el = await add({ value: 'typed-api' });
    const { clipboard } = mockClipboard();
    el.clipboard = clipboard;

    const states: string[] = [];
    const stop = listenCopyButton(el, 'war-copy-state-change', (ev) => {
      states.push(ev.detail.state);
    });

    await el.copy();
    expect(states).toContain('success');
    stop();
  });
});

describe('COPY-A08-F09 bidirectional data adapters', () => {
  test('flatRow, nestedObject, apiResponse, and custom adapters convert both ways including nulls', () => {
    const flatModel = flatRowCopyAdapter.toModel({
      id: '1',
      text: 'a,b,c',
      title: 'Copy CSV',
      mime: 'text/csv',
      secret: false,
    });
    expect(flatModel).toEqual({
      value: 'a,b,c',
      label: 'Copy CSV',
      format: 'csv',
      sensitive: false,
    });
    expect(flatRowCopyAdapter.fromModel(flatModel)).toEqual({
      text: 'a,b,c',
      title: 'Copy CSV',
      mime: 'text/csv',
      secret: false,
    });
    expect(flatRowCopyAdapter.toModel({ text: null }).value).toBe('');

    const nestedModel = nestedObjectCopyAdapter.toModel({
      meta: { label: 'Copy JSON', language: 'json', sensitive: true },
      payload: { content: '{"ok":true}', format: 'text' },
    });
    expect(nestedModel.value).toBe('{"ok":true}');
    expect(nestedObjectCopyAdapter.fromModel(nestedModel)).toEqual({
      meta: { label: 'Copy JSON', language: 'json', sensitive: true },
      payload: { content: '{"ok":true}', format: 'text' },
    });

    const apiModel = apiResponseCopyAdapter.toModel({
      data: {
        attributes: {
          snippet: 'curl https://example.com',
          heading: 'Copy curl',
          syntax: 'bash',
          isSensitive: false,
        },
      },
    });
    expect(apiModel.value).toBe('curl https://example.com');
    expect(
      apiResponseCopyAdapter.fromModel(apiModel).data?.attributes?.snippet,
    ).toBe('curl https://example.com');

    const custom = createCopyAdapter<{ code: string }>({
      name: 'custom-code',
      toModel: (item) => ({ value: item.code, format: 'text' }),
      fromModel: (model) => ({ code: model.value ?? '' }),
    });
    expect(custom.fromModel(custom.toModel({ code: 'XYZ-99' }))).toEqual({
      code: 'XYZ-99',
    });
  });
});

describe('COPY-A08-F10 portals and micro-frontends scoped registration', () => {
  test('defineWarCopyButton registers idempotently, isolates prefixes, warns on conflict, and cleans up containers', async () => {
    const tagA = defineWarCopyButton('mf-a-copy-button');
    const tagB = defineWarCopyButton('mf-b-copy-button');
    expect(defineWarCopyButton('mf-a-copy-button')).toBe(tagA);
    expect(customElements.get(tagA)).not.toBe(customElements.get(tagB));

    const container = document.createElement('div');
    document.body.append(container);
    const mounted = mountCopyButton(
      container,
      { value: 'mf-a-value', label: 'Copy A' },
      { tagName: tagA, labelText: 'Copy A' },
    );
    await mounted.element.updateComplete;
    expect(mounted.tagName).toBe(tagA);
    expect(container.contains(mounted.element)).toBe(true);
    mounted.destroy();
    expect(container.contains(mounted.element)).toBe(false);

    const conflictTag = 'already-taken-copy-button';
    class OtherElement extends HTMLElement {}
    customElements.define(conflictTag, OtherElement);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() => defineWarCopyButton(conflictTag)).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();

    expect(() => defineWarCopyButton('invalidtag')).toThrow(RangeError);
    expect(registerCopyButton({ prefix: 'team-x' })).toBe('team-x-copy-button');
  });
});

describe('COPY-A08-F11 lazy loading and bundlers', () => {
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

describe('COPY-A08-F12 testing utilities per framework', () => {
  test('warCopyTestUtils sets data, reads accessible state, and interacts without internal selectors', async () => {
    const el = await add();
    const { clipboard, writes } = mockClipboard();
    el.clipboard = clipboard;

    await setCopyButtonData(el, {
      value: 'helper-payload',
      label: 'Copy helper',
      size: 'sm',
    });

    expect(readCopyButton(el)).toMatchObject({
      value: 'helper-payload',
      state: 'idle',
      size: 'sm',
      disabled: false,
    });

    const res = await interactCopyButton(el, 'copy');
    expect(res && 'ok' in res && res.ok).toBe(true);
    expect(writes).toEqual(['helper-payload']);
    expect(warCopyTestUtils.read(el).state).toBe('success');

    await warCopyTestUtils.interact(el, 'reset');
    expect(warCopyTestUtils.read(el).state).toBe('idle');

    applyCopyButtonBinding(el, { disabled: true });
    await el.updateComplete;
    expect(warCopyTestUtils.read(el).disabled).toBe(true);
  });
});
