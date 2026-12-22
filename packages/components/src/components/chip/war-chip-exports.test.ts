import { afterEach, describe, expect, expectTypeOf, test } from 'vitest';
import * as pkg from '../../index.js';
import {
  applyChipBinding,
  chipDataAdapter,
  chipEventNames,
  chipLabelAdapter,
  chipRowAdapter,
  listenChip,
  mountChip,
  registerChip,
  renderChipHtml,
  type WarChipChangeDetail,
  type WarChipClickDetail,
  type WarChipEventMap,
  type WarChipPinDetail,
  type WarChipRemoveDetail,
} from './framework.js';
import { interactWithChip, readChip, setChipData } from './testing.js';
import { WarChipGroup } from './war-chip-group.js';
import { WarChipInput } from './war-chip-input.js';
import { WarChip } from './war-chip.js';

afterEach(() => document.body.replaceChildren());

async function add(attributes: Record<string, string> = {}): Promise<WarChip> {
  const chip = document.createElement('war-chip') as WarChip;
  for (const [name, value] of Object.entries(attributes)) {
    chip.setAttribute(name, value);
  }
  document.body.append(chip);
  await chip.updateComplete;
  return chip;
}

interface FsLike {
  readFileSync(path: URL, encoding: 'utf8'): string;
}

const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;

function readRepoFile(relativeFromHere: string): string {
  return fs.readFileSync(new URL(relativeFromHere, import.meta.url), 'utf8');
}

describe('CHIP-A08 public exports and registration', () => {
  test('public framework, adapter, SSR and testing helpers are exported', () => {
    for (const name of [
      'WarChip',
      'WarChipGroup',
      'WarChipInput',
      'safeUrl',
      'parseChipColor',
      'registerChip',
      'mountChip',
      'listenChip',
      'applyChipBinding',
      'chipLabelAdapter',
      'chipRowAdapter',
      'chipDataAdapter',
      'renderChipHtml',
      'setChipData',
      'interactWithChip',
      'readChip',
    ] as const) {
      expect(typeof pkg[name]).toBe('function');
    }
    expect(Array.isArray(pkg.chipEventNames)).toBe(true);
    expect(pkg.chipEventNames).toHaveLength(16);
  });

  test('default custom elements are registered once', () => {
    expect(customElements.get('war-chip')).toBe(WarChip);
    expect(customElements.get('war-chip-group')).toBe(WarChipGroup);
    expect(customElements.get('war-chip-input')).toBe(WarChipInput);
    expect(registerChip()).toBe('war-chip');
  });
});

describe('CHIP-A08-F01 plain JavaScript usage', () => {
  test('attributes and properties stay in sync', async () => {
    const chip = await add({
      label: 'Design',
      variant: 'filter',
      value: 'design',
    });
    expect(chip.label).toBe('Design');
    expect(chip.variant).toBe('filter');
    expect(chip.value).toBe('design');

    chip.label = 'Frontend';
    chip.selected = true;
    await chip.updateComplete;
    expect(chip.getAttribute('label')).toBe('Frontend');
    expect(chip.hasAttribute('selected')).toBe(true);

    chip.setAttribute('value', 'fe');
    await chip.updateComplete;
    expect(chip.value).toBe('fe');
  });

  test('events are standard bubbling composed CustomEvents', async () => {
    const chip = await add({ label: 'Filter', variant: 'filter' });
    const seen: Event[] = [];
    document.body.addEventListener('war-change', (event) => seen.push(event));
    chip.click();
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBeInstanceOf(CustomEvent);
    expect(seen[0]).toMatchObject({ bubbles: true, composed: true });
  });

  test('upgrades late, and cloned or moved nodes keep working', async () => {
    document.body.innerHTML =
      '<late-chip label="Inbox" variant="filter"></late-chip>';
    const late = document.body.firstElementChild as HTMLElement;
    expect(late).not.toBeInstanceOf(WarChip);
    registerChip({ prefix: 'late' });
    expect(late).toBeInstanceOf(WarChip);
    await (late as WarChip).updateComplete;
    expect(late.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();

    const clone = (await add({ label: 'Inbox', variant: 'filter' })).cloneNode(
      true,
    ) as WarChip;
    const original = await add({ label: 'Draft', variant: 'filter' });
    const host = document.createElement('section');
    document.body.append(host);
    host.append(original, clone);
    await Promise.all([original.updateComplete, clone.updateComplete]);
    const seen: boolean[] = [];
    host.addEventListener('war-change', (event) => {
      seen.push((event as CustomEvent<WarChipChangeDetail>).detail.selected);
    });
    original.click();
    clone.click();
    expect(seen).toEqual([true, true]);
  });
});

describe('CHIP-A08-F02..F05 framework wrapper parity & controlled state', () => {
  test('host-driven property updates emit no events and controlled roundtrips never loop', async () => {
    const chip = await add({ label: 'TypeScript', variant: 'filter' });
    let events = 0;
    chip.addEventListener('war-change', () => events++);
    chip.selected = true;
    chip.selected = false;
    chip.label = 'JavaScript';
    await chip.updateComplete;
    expect(events).toBe(0);

    let hostSelected = false;
    listenChip(chip, 'war-change', ({ detail }) => {
      hostSelected = detail.selected;
      chip.selected = hostSelected;
    });
    chip.click();
    await chip.updateComplete;
    expect(hostSelected).toBe(true);
    expect(chip.selected).toBe(true);
    expect(events).toBe(1);
  });

  test('strict double-mount and unmount keeps listeners working cleanly', async () => {
    const chip = await add({ label: 'Strict', variant: 'filter' });
    chip.remove();
    document.body.append(chip);
    await chip.updateComplete;
    let count = 0;
    chip.addEventListener('war-change', () => count++);
    chip.click();
    expect(count).toBe(1);
  });

  test('React, Angular, Vue and Blazor wrappers expose every WarChip event and slot', () => {
    const reactSource = readRepoFile(
      '../../../../react/src/generated/WarChip.tsx',
    );
    const angularSource = readRepoFile(
      '../../../../angular/src/generated/WarChip.ts',
    );
    const vueSource = readRepoFile('../../../../vue/src/generated/WarChip.ts');
    const blazorRazor = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarChip.razor',
    );
    const blazorCs = readRepoFile(
      '../../../../../dotnet/src/WarUI.Blazor/Generated/WarChip.razor.cs',
    );

    for (const eventName of chipEventNames) {
      expect(reactSource).toContain(`'${eventName}'`);
      expect(angularSource).toContain(`(${eventName})=`);
      expect(vueSource).toContain(`'on:${eventName}'`);
      expect(blazorCs).toContain(`["${eventName}"]`);
    }

    for (const slot of [
      'label',
      'icon',
      'avatar',
      'secondary',
      'trailing',
      'menu',
      'tooltip',
    ]) {
      expect(angularSource).toContain(`slot='${slot}'`);
      expect(vueSource).toContain(`slot: '${slot}'`);
      expect(blazorRazor).toContain(`slot="${slot}"`);
    }
  });
});

describe('CHIP-A08-F06 form and state integration', () => {
  test('WarChipGroup is form-associated, submits selected values and resets cleanly', async () => {
    const form = document.createElement('form');
    const group = document.createElement('war-chip-group') as WarChipGroup;
    group.setAttribute('name', 'topics');
    group.setAttribute('selection-mode', 'multiple');

    const a = document.createElement('war-chip') as WarChip;
    a.setAttribute('label', 'Alpha');
    a.setAttribute('value', 'alpha');
    a.setAttribute('selected', '');

    const b = document.createElement('war-chip') as WarChip;
    b.setAttribute('label', 'Beta');
    b.setAttribute('value', 'beta');

    group.append(a, b);
    form.append(group);
    document.body.append(form);
    await Promise.all([
      group.updateComplete,
      a.updateComplete,
      b.updateComplete,
    ]);

    expect(WarChipGroup.formAssociated).toBe(true);
    expect(group.activeValues).toEqual(['alpha']);

    b.click();
    await Promise.all([group.updateComplete, b.updateComplete]);
    expect(group.activeValues).toEqual(['alpha', 'beta']);

    group.formResetCallback();
    await group.updateComplete;
    expect(group.activeValues).toEqual(['alpha']);
  });
});

describe('CHIP-A08-F07 server-side rendering and hydration', () => {
  test('renderChipHtml is deterministic across locales and upgrades without mismatch', async () => {
    const html = renderChipHtml({
      label: 'Design & <Ops>',
      value: 'design',
      variant: 'filter',
      selected: true,
      count: 12,
      lang: 'en-US',
      dir: 'ltr',
    });
    expect(html).toContain('label="Design &amp; &lt;Ops&gt;"');
    expect(html).toContain('selected');
    expect(html).toContain(
      '<span slot="label">Design &amp; &lt;Ops&gt;</span>',
    );

    const container = document.createElement('div');
    container.innerHTML = renderChipHtml({
      label: 'Inbox',
      value: 'inbox',
      count: 120,
      tag: 'ssr-chip',
    });
    const el = container.firstElementChild as HTMLElement;
    const beforeText = el.textContent;
    registerChip({ prefix: 'ssr' });
    document.body.append(container);
    await (el as WarChip).updateComplete;
    expect(el.textContent).toBe(beforeText);
    expect(el.shadowRoot?.querySelector('slot[name="label"]')).not.toBeNull();
  });
});

describe('CHIP-A08-F08 typed API and events', () => {
  test('WarChipEventMap types every event detail and listenChip unsubscribes cleanly', async () => {
    expectTypeOf<WarChipEventMap['war-click']>().toEqualTypeOf<
      CustomEvent<WarChipClickDetail>
    >();
    expectTypeOf<WarChipEventMap['war-change']>().toEqualTypeOf<
      CustomEvent<WarChipChangeDetail>
    >();
    expectTypeOf<WarChipEventMap['war-remove']>().toEqualTypeOf<
      CustomEvent<WarChipRemoveDetail>
    >();
    expectTypeOf<WarChipEventMap['war-pin']>().toEqualTypeOf<
      CustomEvent<WarChipPinDetail>
    >();

    const chip = await add({ label: 'Typed', variant: 'filter' });
    const seen: boolean[] = [];
    const stop = listenChip(chip, 'war-change', ({ detail }) => {
      expectTypeOf(detail.selected).toBeBoolean();
      expectTypeOf(detail.value).toBeString();
      seen.push(detail.selected);
    });
    chip.click();
    stop();
    chip.click();
    expect(seen).toEqual([true]);
  });
});

describe('CHIP-A08-F09 data adapters', () => {
  test('label, row and custom adapters convert both ways without mutating host data', async () => {
    const labelAdapter = chipLabelAdapter();
    expect(labelAdapter.toModel('Urgent')).toEqual({
      label: 'Urgent',
      value: 'Urgent',
    });
    expect(labelAdapter.toModel(null)).toEqual({});
    expect(labelAdapter.fromModel({ label: 'Done' }, 'Urgent')).toBe('Done');
    expect(labelAdapter.fromModel({}, 'Urgent')).toBe('Urgent');

    interface TagRow {
      id: string;
      title: string;
      total: number;
      active: boolean;
    }
    const rowAdapter = chipRowAdapter<TagRow>({
      label: 'title',
      value: 'id',
      count: 'total',
      selected: 'active',
    });
    const row: TagRow = { id: 't1', title: 'Backend', total: 4, active: false };
    const model = rowAdapter.toModel(row);
    expect(model).toMatchObject({
      label: 'Backend',
      value: 't1',
      count: 4,
      selected: false,
      data: row,
    });
    const nextRow = rowAdapter.fromModel({ selected: true, count: 5 }, row);
    expect(nextRow).toEqual({
      id: 't1',
      title: 'Backend',
      total: 5,
      active: true,
    });
    expect(row.active).toBe(false);

    interface ApiTag {
      meta: { cursor: string };
      tag: { name: string; picked: boolean };
    }
    const nested = chipDataAdapter<ApiTag>(
      ({ tag }) => ({ label: tag.name, selected: tag.picked }),
      (prev, next) => ({
        ...prev,
        tag: {
          name: next.label ?? prev.tag.name,
          picked: next.selected ?? prev.tag.picked,
        },
      }),
    );
    const chip = await add({ variant: 'filter' });
    applyChipBinding(
      chip,
      nested.toModel({
        meta: { cursor: 'c1' },
        tag: { name: 'Verified', picked: true },
      }),
    );
    await chip.updateComplete;
    expect(chip.label).toBe('Verified');
    expect(chip.selected).toBe(true);
  });
});

describe('CHIP-A08-F10 portals and micro-frontends', () => {
  test('scoped registration and mountChip isolate prefixes and clean up containers', async () => {
    const first = registerChip({ prefix: 'team-one' });
    expect(first).toBe('team-one-chip');
    expect(registerChip({ prefix: 'team-one' })).toBe(first);
    const second = registerChip({ prefix: 'team-two' });
    expect(customElements.get(first)).not.toBe(customElements.get(second));

    const host = document.createElement('div');
    document.body.append(host);
    const mounted = mountChip(
      host,
      { label: 'Scoped', variant: 'filter' },
      { prefix: 'portal' },
    );
    await mounted.element.updateComplete;
    expect(host.children).toHaveLength(1);
    expect(mounted.element.tagName.toLowerCase()).toBe('portal-chip');
    mounted.destroy();
    expect(host.children).toHaveLength(0);
  });
});

describe('CHIP-A08-F11 lazy loading and tree-shaking', () => {
  test('package.json marks only entrypoints and war-*.js as sideEffects and war-chip avoids group/input imports', () => {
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
    const warChipSource = readRepoFile('./war-chip.ts');
    expect(warChipSource).not.toContain('./war-chip-group');
    expect(warChipSource).not.toContain('./war-chip-input');
  });
});

describe('CHIP-A08-F12 framework-agnostic testing helpers', () => {
  test('setChipData, interactWithChip and readChip operate via public API only', async () => {
    const chip = await add({ variant: 'filter', pinnable: '' });
    await setChipData(chip, {
      label: 'Helper',
      value: 'helper',
      selected: false,
    });
    expect(readChip(chip)).toMatchObject({
      label: 'Helper',
      value: 'helper',
      selected: false,
      disabled: false,
      pinned: false,
      name: 'Helper',
      role: 'button',
    });

    const toggle = interactWithChip(chip, 'toggle');
    expect(toggle.acted).toBe(true);
    expect(toggle.selected).toBe(true);
    expect(toggle.detail).toMatchObject({ selected: true, value: 'helper' });

    const pin = interactWithChip(chip, 'pin');
    expect(pin.acted).toBe(true);
    expect(pin.pinned).toBe(true);
  });
});
