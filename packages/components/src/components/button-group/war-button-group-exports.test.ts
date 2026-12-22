import { afterEach, describe, expect, expectTypeOf, test } from 'vitest';
import * as pkg from '../../index.js';
import '../button/war-button.js';
import type { WarButton } from '../button/war-button.js';
import {
  applyButtonGroupBinding,
  buttonGroupDataAdapter,
  buttonGroupEventNames,
  buttonGroupLabelsAdapter,
  buttonGroupRowsAdapter,
  listenButtonGroup,
  mountButtonGroup,
  registerButtonGroup,
  renderButtonGroupHtml,
  type WarButtonGroupBlockedDetail,
  type WarButtonGroupEventMap,
  type WarButtonGroupSelectDetail,
} from './button-group-framework.js';
import {
  interactWithButtonGroup,
  readButtonGroup,
  setButtonGroupData,
} from './button-group-testing.js';
import {
  WarButtonGroup,
  type WarButtonGroupAction,
  type WarButtonGroupChange,
} from './war-button-group.js';

afterEach(() => document.body.replaceChildren());

async function add(
  attributes: Record<string, string> = {},
  items: readonly { label: string; value?: string }[] = [
    { label: 'Bold', value: 'bold' },
    { label: 'Italic', value: 'italic' },
    { label: 'Underline', value: 'underline' },
  ],
): Promise<WarButtonGroup> {
  const group = document.createElement('war-button-group') as WarButtonGroup;
  for (const [name, value] of Object.entries(attributes)) {
    group.setAttribute(name, value);
  }
  const buttons: WarButton[] = items.map((item) => {
    const button = document.createElement('war-button') as WarButton;
    button.textContent = item.label;
    if (item.value !== undefined) button.setAttribute('value', item.value);
    return button;
  });
  group.append(...buttons);
  document.body.append(group);
  await group.updateComplete;
  await Promise.all(buttons.map((button) => button.updateComplete));
  return group;
}

function groupButtons(group: WarButtonGroup): WarButton[] {
  return [...group.children].filter(
    (child): child is WarButton =>
      child.localName === 'war-button' && !child.hasAttribute('slot'),
  );
}

interface FsLike {
  readFileSync(path: URL, encoding: 'utf8'): string;
}

const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;

function readRepoFile(relativeFromHere: string): string {
  return fs.readFileSync(new URL(relativeFromHere, import.meta.url), 'utf8');
}

describe('BUTTO-A08 public exports and registration', () => {
  test('public framework, adapter, SSR and testing helpers are exported', () => {
    for (const name of [
      'WarButtonGroup',
      'registerButtonGroup',
      'mountButtonGroup',
      'listenButtonGroup',
      'applyButtonGroupBinding',
      'buttonGroupLabelsAdapter',
      'buttonGroupRowsAdapter',
      'buttonGroupDataAdapter',
      'renderButtonGroupHtml',
      'setButtonGroupData',
      'interactWithButtonGroup',
      'readButtonGroup',
    ] as const) {
      expect(typeof pkg[name]).toBe('function');
    }
    expect(Array.isArray(pkg.buttonGroupEventNames)).toBe(true);
    expect(pkg.buttonGroupEventNames).toHaveLength(16);
  });

  test('default custom element is registered once', () => {
    expect(customElements.get('war-button-group')).toBe(WarButtonGroup);
    expect(registerButtonGroup()).toBe('war-button-group');
  });
});

describe('BUTTO-A08-F01 plain JavaScript usage', () => {
  test('attributes and properties stay in sync', async () => {
    const group = await add({
      label: 'Formatting',
      mode: 'single',
      value: 'bold',
    });
    expect(group.label).toBe('Formatting');
    expect(group.mode).toBe('single');
    expect(group.selectedValues).toEqual(['bold']);

    group.label = 'Text style';
    group.disabled = true;
    await group.updateComplete;
    expect(group.getAttribute('label')).toBe('Text style');
    expect(group.hasAttribute('disabled')).toBe(true);

    group.setAttribute('orientation', 'vertical');
    await group.updateComplete;
    expect(group.orientation).toBe('vertical');
  });

  test('events are standard bubbling composed CustomEvents', async () => {
    const group = await add({ label: 'Formatting', mode: 'single' });
    const seen: Event[] = [];
    document.body.addEventListener('war-change', (event) => seen.push(event));
    groupButtons(group)[1]!.click();
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBeInstanceOf(CustomEvent);
    expect(seen[0]).toMatchObject({ bubbles: true, composed: true });
  });

  test('upgrades late, and cloned or moved nodes keep working', async () => {
    document.body.innerHTML =
      '<late-button-group label="Align" mode="single"><war-button value="start">Start</war-button></late-button-group>';
    const late = document.body.firstElementChild as HTMLElement;
    expect(late).not.toBeInstanceOf(WarButtonGroup);
    registerButtonGroup({ prefix: 'late' });
    expect(late).toBeInstanceOf(WarButtonGroup);
    await (late as WarButtonGroup).updateComplete;
    expect(late.shadowRoot?.querySelector('[part="group"]')).not.toBeNull();

    const original = await add({ label: 'View', mode: 'single' });
    const clone = original.cloneNode(true) as WarButtonGroup;
    const host = document.createElement('section');
    document.body.append(host);
    host.append(original, clone);
    await Promise.all([original.updateComplete, clone.updateComplete]);

    const seen: unknown[] = [];
    host.addEventListener('war-change', (event) => {
      seen.push((event as CustomEvent<WarButtonGroupChange>).detail.value);
    });
    groupButtons(original)[0]!.click();
    groupButtons(clone)[1]!.click();
    expect(seen).toEqual(['bold', 'italic']);
  });
});

describe('BUTTO-A08-F02..F05 framework wrapper parity & controlled state', () => {
  test('host-driven property updates emit no events and controlled roundtrips never loop', async () => {
    const group = await add({
      label: 'Controlled',
      mode: 'single',
      controlled: '',
      value: 'bold',
    });
    let changeRequests = 0;
    let changes = 0;
    group.addEventListener('war-change-request', () => changeRequests++);
    group.addEventListener('war-change', () => changes++);

    group.value = 'italic';
    group.label = 'Updated';
    await group.updateComplete;
    expect(changeRequests).toBe(0);
    expect(changes).toBe(0);

    let hostValue: unknown = 'italic';
    listenButtonGroup(group, 'war-change-request', ({ detail }) => {
      hostValue = detail.value;
      group.value = hostValue;
    });
    groupButtons(group)[2]!.click();
    await group.updateComplete;
    expect(hostValue).toBe('underline');
    expect(group.selectedValues).toEqual(['underline']);
    expect(changeRequests).toBe(1);
    expect(changes).toBe(0);
  });

  test('strict double-mount and unmount keeps listeners working cleanly', async () => {
    const group = await add({ label: 'Strict', mode: 'single' });
    group.remove();
    document.body.append(group);
    await group.updateComplete;
    let count = 0;
    group.addEventListener('war-change', () => count++);
    groupButtons(group)[0]!.click();
    expect(count).toBe(1);
  });

  test('React, Angular, Vue and Blazor wrappers expose every WarButtonGroup event and slot', () => {
    const reactSource = readRepoFile(
      '../../../../react/src/generated/WarButtonGroup.tsx',
    );
    const angularSource = readRepoFile(
      '../../../../angular/src/generated/WarButtonGroup.ts',
    );
    const vueSource = readRepoFile(
      '../../../../vue/src/generated/WarButtonGroup.ts',
    );
    const blazorRazor = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarButtonGroup.razor',
    );
    const blazorCs = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarButtonGroup.razor.cs',
    );

    for (const eventName of buttonGroupEventNames) {
      expect(reactSource).toContain(`'${eventName}'`);
      expect(angularSource).toContain(`(${eventName})=`);
      expect(vueSource).toContain(`'on:${eventName}'`);
      expect(blazorCs).toContain(`["${eventName}"]`);
    }

    for (const slot of ['caption', 'menu']) {
      expect(angularSource).toContain(`slot='${slot}'`);
      expect(vueSource).toContain(`slot: '${slot}'`);
      expect(blazorRazor).toContain(`slot="${slot}"`);
    }
  });
});

describe('BUTTO-A08-F06 form and state integration', () => {
  test('WarButtonGroup is form-associated, updates selected values and resets cleanly', async () => {
    const form = document.createElement('form');
    const group = document.createElement('war-button-group') as WarButtonGroup;
    group.setAttribute('name', 'styles');
    group.setAttribute('mode', 'multiple');
    group.setAttribute('default-values', 'bold');

    const bold = document.createElement('war-button') as WarButton;
    bold.setAttribute('value', 'bold');
    bold.textContent = 'Bold';
    const italic = document.createElement('war-button') as WarButton;
    italic.setAttribute('value', 'italic');
    italic.textContent = 'Italic';

    group.append(bold, italic);
    form.append(group);
    document.body.append(form);
    await Promise.all([
      group.updateComplete,
      bold.updateComplete,
      italic.updateComplete,
    ]);

    expect(WarButtonGroup.formAssociated).toBe(true);
    expect(group.selectedValues).toEqual(['bold']);

    italic.click();
    await Promise.all([group.updateComplete, italic.updateComplete]);
    expect(group.selectedValues).toEqual(['bold', 'italic']);

    group.formResetCallback();
    await group.updateComplete;
    expect(group.selectedValues).toEqual(['bold']);
  });
});

describe('BUTTO-A08-F07 server-side rendering and hydration', () => {
  test('renderButtonGroupHtml is deterministic and upgrades without mismatch', async () => {
    const html = renderButtonGroupHtml({
      label: 'Actions & <Format>',
      mode: 'single',
      value: 'bold',
      caption: 'Pick one & confirm',
      items: [
        { label: 'Bold', value: 'bold' },
        { label: 'Italic', value: 'italic', disabled: true },
      ],
      lang: 'en-US',
      dir: 'ltr',
    });
    expect(html).toContain('label="Actions &amp; &lt;Format&gt;"');
    expect(html).toContain('mode="single"');
    expect(html).toContain('<war-button value="bold">Bold</war-button>');
    expect(html).toContain(
      '<span slot="caption">Pick one &amp; confirm</span>',
    );

    const container = document.createElement('div');
    const ssrMarkup = renderButtonGroupHtml({
      label: 'Alignment',
      mode: 'single',
      value: 'start',
      items: [
        { label: 'Start', value: 'start' },
        { label: 'End', value: 'end' },
      ],
      tag: 'ssr-button-group',
    });
    container.innerHTML = ssrMarkup;
    const el = container.firstElementChild as HTMLElement;
    const beforeText = el.textContent;
    registerButtonGroup({ prefix: 'ssr' });
    document.body.append(container);
    await (el as WarButtonGroup).updateComplete;
    expect(el.textContent).toBe(beforeText);
    expect(el.shadowRoot?.querySelector('[part="group"]')).not.toBeNull();

    const hydratedHost = document.createElement('div');
    hydratedHost.innerHTML = ssrMarkup;
    document.body.append(hydratedHost);
    const hydrated = hydratedHost.firstElementChild as WarButtonGroup;
    await hydrated.updateComplete;
    expect(hydrated.textContent).toBe(beforeText);
    expect(hydrated.selectedValues).toEqual(['start']);
    expect(hydrated.label).toBe('Alignment');
  });
});

describe('BUTTO-A08-F08 typed API and events', () => {
  test('WarButtonGroupEventMap types every event detail and listenButtonGroup unsubscribes cleanly', async () => {
    expectTypeOf<WarButtonGroupEventMap['war-select']>().toEqualTypeOf<
      CustomEvent<WarButtonGroupSelectDetail>
    >();
    expectTypeOf<WarButtonGroupEventMap['war-change']>().toEqualTypeOf<
      CustomEvent<WarButtonGroupChange>
    >();
    expectTypeOf<WarButtonGroupEventMap['war-action']>().toEqualTypeOf<
      CustomEvent<WarButtonGroupAction>
    >();
    expectTypeOf<WarButtonGroupEventMap['war-blocked']>().toEqualTypeOf<
      CustomEvent<WarButtonGroupBlockedDetail>
    >();

    const group = await add({ label: 'Typed', mode: 'single' });
    const seen: unknown[] = [];
    const stop = listenButtonGroup(group, 'war-change', ({ detail }) => {
      expectTypeOf(detail.values).toEqualTypeOf<unknown[]>();
      expectTypeOf(detail.index).toBeNumber();
      seen.push(detail.value);
    });
    groupButtons(group)[0]!.click();
    stop();
    groupButtons(group)[1]!.click();
    expect(seen).toEqual(['bold']);
  });
});

describe('BUTTO-A08-F09 data adapters', () => {
  test('labels, rows and custom adapters convert both ways without mutating host data', async () => {
    const labelsAdapter = buttonGroupLabelsAdapter();
    expect(labelsAdapter.toModel(['Cut', 'Copy'])).toEqual({
      items: [
        { label: 'Cut', value: 'Cut' },
        { label: 'Copy', value: 'Copy' },
      ],
    });
    expect(labelsAdapter.toModel(null)).toEqual({});
    expect(
      labelsAdapter.fromModel({ items: [{ label: 'Paste' }] }, ['Cut']),
    ).toEqual(['Paste']);
    expect(labelsAdapter.fromModel({}, ['Cut'])).toEqual(['Cut']);

    interface ToolbarRow {
      id: string;
      title: string;
      active: boolean;
      locked: boolean;
      meta: string;
    }
    const rowsAdapter = buttonGroupRowsAdapter<ToolbarRow>(
      {
        label: 'title',
        value: 'id',
        pressed: 'active',
        disabled: 'locked',
      },
      { label: 'Toolbar', mode: 'multiple' },
    );
    const rows: ToolbarRow[] = [
      { id: 'b', title: 'Bold', active: false, locked: false, meta: 'k1' },
      { id: 'i', title: 'Italic', active: true, locked: false, meta: 'k2' },
    ];
    const model = rowsAdapter.toModel(rows);
    expect(model).toMatchObject({
      label: 'Toolbar',
      mode: 'multiple',
      items: [
        { label: 'Bold', value: 'b', pressed: false, disabled: false },
        { label: 'Italic', value: 'i', pressed: true, disabled: false },
      ],
    });
    const nextRows = rowsAdapter.fromModel({ values: ['b'] }, rows);
    expect(nextRows[0]!.active).toBe(true);
    expect(nextRows[1]!.active).toBe(false);
    expect(nextRows[0]!.meta).toBe('k1');
    expect(rows[0]!.active).toBe(false);

    interface ApiToolbar {
      meta: { version: number };
      actions: { id: string; text: string }[];
      current: string;
    }
    const nested = buttonGroupDataAdapter<ApiToolbar>(
      (api) => ({
        label: 'API Actions',
        mode: 'single',
        value: api.current,
        items: api.actions.map((a) => ({ label: a.text, value: a.id })),
      }),
      (prev, next) => ({
        ...prev,
        current: typeof next.value === 'string' ? next.value : prev.current,
      }),
    );

    const group = document.createElement('war-button-group') as WarButtonGroup;
    document.body.append(group);
    applyButtonGroupBinding(
      group,
      nested.toModel({
        meta: { version: 2 },
        actions: [
          { id: 'save', text: 'Save' },
          { id: 'share', text: 'Share' },
        ],
        current: 'share',
      }),
    );
    await group.updateComplete;
    expect(group.label).toBe('API Actions');
    expect(group.selectedValues).toEqual(['share']);
    expect(groupButtons(group).map((b) => b.textContent)).toEqual([
      'Save',
      'Share',
    ]);
  });
});

describe('BUTTO-A08-F10 portals and micro-frontends', () => {
  test('scoped registration and mountButtonGroup isolate prefixes and clean up containers', async () => {
    const first = registerButtonGroup({ prefix: 'team-one' });
    expect(first).toBe('team-one-button-group');
    expect(registerButtonGroup({ prefix: 'team-one' })).toBe(first);
    const second = registerButtonGroup({ prefix: 'team-two' });
    expect(customElements.get(first)).not.toBe(customElements.get(second));

    const host = document.createElement('div');
    document.body.append(host);
    const mounted = mountButtonGroup(
      host,
      {
        label: 'Scoped',
        mode: 'single',
        value: 'one',
        items: [
          { label: 'One', value: 'one' },
          { label: 'Two', value: 'two' },
        ],
      },
      { prefix: 'portal' },
    );
    await mounted.element.updateComplete;
    expect(host.children).toHaveLength(1);
    expect(mounted.element.tagName.toLowerCase()).toBe('portal-button-group');
    expect(mounted.element.selectedValues).toEqual(['one']);
    mounted.destroy();
    expect(host.children).toHaveLength(0);
  });
});

describe('BUTTO-A08-F11 lazy loading and tree-shaking', () => {
  test('package.json marks only entrypoints and war-*.js as sideEffects and war-button-group avoids framework/testing/button imports', () => {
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
    const source = readRepoFile('./war-button-group.ts');
    expect(source).not.toContain('./button-group-framework');
    expect(source).not.toContain('./button-group-testing');
    expect(source).not.toContain('../button/war-button');
  });
});

describe('BUTTO-A08-F12 framework-agnostic testing helpers', () => {
  test('setButtonGroupData, interactWithButtonGroup and readButtonGroup operate via public API only', async () => {
    const group = document.createElement('war-button-group') as WarButtonGroup;
    document.body.append(group);

    await setButtonGroupData(group, {
      label: 'Helper Group',
      mode: 'multiple',
      items: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' },
      ],
    });

    expect(readButtonGroup(group)).toMatchObject({
      label: 'Helper Group',
      mode: 'multiple',
      selectedValues: [],
      disabled: false,
      readOnly: false,
    });

    const firstClick = interactWithButtonGroup(group, {
      type: 'click',
      target: 'center',
    });
    expect(firstClick.acted).toBe(true);
    expect(firstClick.selectedValues).toEqual(['center']);
    expect(firstClick.detail).toMatchObject({
      values: ['center'],
      source: 'click',
    });

    const all = interactWithButtonGroup(group, 'selectAll');
    expect(all.acted).toBe(true);
    expect(all.selectedValues).toEqual(['left', 'center', 'right']);

    const cleared = interactWithButtonGroup(group, 'clear');
    expect(cleared.acted).toBe(true);
    expect(cleared.selectedValues).toEqual([]);
  });
});
