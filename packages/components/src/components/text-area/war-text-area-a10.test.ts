import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  TEXT_AREA_FORM_RECIPES,
  TEXT_AREA_SLOTS,
  WAR_TEXT_AREA_BUNDLE_MODULES,
  WarTextArea,
  bindTextAreaAdapter,
  createTextAreaFormBinding,
  findTextAreaByLabel,
  getTextAreaCdnUrl,
  interactWithTextArea,
  listenTextArea,
  loadWarTextArea,
  readTextArea,
  registerWarTextArea,
  renderTextAreaHtml,
  setTextAreaData,
  textAreaApiResponseAdapter,
  textAreaDataAdapter,
  textAreaEventNames,
  textAreaRowAdapter,
  textAreaStringAdapter,
  warTextAreaTestUtils,
  type WarTextAreaChangeDetail,
  type WarTextAreaEventDetail,
} from './exports.js';

registerWarTextArea();

async function mount(
  htmlStr = '<war-text-area></war-text-area>',
  parent: HTMLElement = document.body,
): Promise<WarTextArea> {
  const container = document.createElement('div');
  container.innerHTML = htmlStr;
  parent.append(container);
  const el = container.querySelector('war-text-area') as WarTextArea;
  await el.updateComplete;
  return el;
}

function getTextarea(el: WarTextArea): HTMLTextAreaElement {
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) throw new Error('Expected inner textarea');
  return ta;
}

function typeInto(el: WarTextArea, value: string): void {
  const ta = getTextarea(el);
  ta.value = value;
  ta.setSelectionRange(value.length, value.length);
  ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('WarTextArea (TEXTAREA-A10)', () => {
  describe('TEXTA-A10-F01 — Plain JavaScript usage', () => {
    it('syncs attributes and properties, emits standard events, and handles late upgrade, cloning, and moving', async () => {
      // Late upgrade preserves pre-upgrade own properties
      const lateEl = document.createElement('war-late-upgrade-text-area') as WarTextArea;
      lateEl.value = 'Before upgrade';
      lateEl.label = 'Late field';
      document.body.append(lateEl);
      WarTextArea.registerAs('war-late-upgrade-text-area');
      customElements.upgrade(lateEl);
      await lateEl.updateComplete;
      expect(lateEl.value).toBe('Before upgrade');
      expect(lateEl.label).toBe('Late field');
      expect(getTextarea(lateEl).value).toBe('Before upgrade');

      // Standard element attribute <-> property sync and standard events
      const el = await mount(
        '<war-text-area label="Plain" placeholder="Type here"></war-text-area>',
      );
      const events: string[] = [];
      el.addEventListener('war-text-area-input', (e) => {
        expect(e.bubbles).toBe(true);
        expect(e.composed).toBe(true);
        events.push('input');
      });
      el.addEventListener('war-change', (e) => {
        events.push(`change:${(e as CustomEvent<WarTextAreaChangeDetail>).detail.value}`);
      });

      el.setAttribute('disabled', '');
      await el.updateComplete;
      expect(el.disabled).toBe(true);
      expect(getTextarea(el).disabled).toBe(true);
      el.removeAttribute('disabled');
      await el.updateComplete;

      typeInto(el, 'Hello plain JS');
      await el.updateComplete;
      expect(events).toContain('input');
      expect(events).toContain('change:Hello plain JS');

      // Cloned nodes stay independent
      const cloned = el.cloneNode(true) as WarTextArea;
      document.body.append(cloned);
      await cloned.updateComplete;
      cloned.setValue('Cloned value');
      await cloned.updateComplete;
      expect(el.value).toBe('Hello plain JS');
      expect(cloned.value).toBe('Cloned value');

      // Moved nodes preserve value and state across containers
      const targetBox = document.createElement('section');
      document.body.append(targetBox);
      targetBox.append(el);
      await el.updateComplete;
      expect(el.value).toBe('Hello plain JS');
      expect(getTextarea(el).value).toBe('Hello plain JS');
    });
  });

  describe('TEXTA-A10-F02 — React integration', () => {
    it('supports controlled and uncontrolled modes, imperative ref API, rapid updates, and clean unmount', async () => {
      const el = await mount(
        '<war-text-area label="React controlled" controlled value="Initial"></war-text-area>',
      );
      const received: string[] = [];
      el.addEventListener('war-change', (e) => {
        received.push((e as CustomEvent<WarTextAreaChangeDetail>).detail.value);
      });

      // Controlled: typing emits war-change without mutating el.value until host updates
      typeInto(el, 'Next');
      await el.updateComplete;
      expect(received).toEqual(['Next']);
      expect(el.value).toBe('Initial');
      expect(getTextarea(el).value).toBe('Initial');

      // Host applies rapid controlled updates
      el.value = 'Next';
      await el.updateComplete;
      el.value = 'Next 2';
      await el.updateComplete;
      expect(getTextarea(el).value).toBe('Next 2');

      // Ref API methods work cleanly
      el.focus();
      el.select();
      expect(el.getState().selectedText).toBe('Next 2');

      // Unmount / remount (React StrictMode double-invocation safety)
      const parent = el.parentElement!;
      el.remove();
      parent.append(el);
      await el.updateComplete;
      expect(el.isConnected).toBe(true);
      expect(getTextarea(el).value).toBe('Next 2');
    });
  });

  describe('TEXTA-A10-F03 — Angular integration', () => {
    it('works with signal-style inputs/outputs, fieldset disabled, reset, and projected slot templates', async () => {
      const fieldset = document.createElement('fieldset');
      document.body.append(fieldset);
      const el = await mount(
        `<war-text-area default-value="Start">
          <span slot="label">Angular Label</span>
          <span slot="footer">Angular Footer</span>
        </war-text-area>`,
        fieldset,
      );

      expect(el.value).toBe('Start');
      const changed: string[] = [];
      el.addEventListener('war-change', (e) => {
        changed.push((e as CustomEvent<WarTextAreaChangeDetail>).detail.value);
      });

      typeInto(el, 'Updated');
      await el.updateComplete;
      expect(changed).toEqual(['Updated']);

      fieldset.disabled = true;
      el.formDisabledCallback(true);
      await el.updateComplete;
      expect(getTextarea(el).disabled).toBe(true);

      el.formDisabledCallback(false);
      el.reset();
      await el.updateComplete;
      expect(el.value).toBe('Start');
      expect(changed).toEqual(['Updated', 'Start']);

      // Dynamic slot update works without zones
      const footerSlot = el.querySelector('[slot="footer"]')!;
      footerSlot.textContent = 'Updated footer template';
      await el.updateComplete;
      expect(el.querySelector('[slot="footer"]')?.textContent).toBe(
        'Updated footer template',
      );
    });
  });

  describe('TEXTA-A10-F04 — Vue integration', () => {
    it('syncs v-model without update loops and projects named slots', async () => {
      const el = await mount(
        `<war-text-area label="Vue notes">
          <span slot="actions">Send</span>
        </war-text-area>`,
      );

      let storeValue = '';
      let emitCount = 0;
      el.addEventListener('war-change', (e) => {
        emitCount += 1;
        storeValue = (e as CustomEvent<WarTextAreaChangeDetail>).detail.value;
        // Simulate Vue watchEffect writing modelValue back to element property
        el.value = storeValue;
      });

      typeInto(el, 'Pinia state');
      await el.updateComplete;
      expect(storeValue).toBe('Pinia state');
      expect(emitCount).toBe(1);

      // External async store update never loops
      el.value = 'Async store update';
      await el.updateComplete;
      expect(emitCount).toBe(1);
      expect(getTextarea(el).value).toBe('Async store update');
    });
  });

  describe('TEXTA-A10-F05 — Blazor integration', () => {
    it('supports EditContext validation linkage, culture formatting, and large streamed payloads', async () => {
      const el = await mount(
        '<war-text-area label="Blazor notes" required locale="es" show-count></war-text-area>',
      );
      expect(el.checkValidity()).toBe(false);

      const largePayload = 'Blazor stream line. '.repeat(2500);
      el.setValue(largePayload);
      await el.updateComplete;
      expect(el.value.length).toBe(largePayload.length);
      expect(el.checkValidity()).toBe(true);
      expect(getTextarea(el).value.length).toBe(largePayload.length);
    });
  });

  describe('TEXTA-A10-F06 — Forms and state integration', () => {
    it('tracks dirty/pristine/touched, provides form recipes, and defers external updates while focused', async () => {
      expect(TEXT_AREA_FORM_RECIPES.length).toBeGreaterThanOrEqual(4);

      const el = await mount('<war-text-area label="Bio"></war-text-area>');
      const deferred: string[] = [];
      const binding = createTextAreaFormBinding(el, {
        initialValue: 'Initial bio',
        deferExternalUpdates: true,
        onExternalDeferred: (val) => deferred.push(val),
      });
      await el.updateComplete;

      expect(binding.getSnapshot().pristine).toBe(true);
      expect(binding.getSnapshot().dirty).toBe(false);

      // Focus and type user edits
      const ta = getTextarea(el);
      ta.focus();
      ta.dispatchEvent(new FocusEvent('focus', { bubbles: true, composed: true }));
      typeInto(el, 'User typing');
      await el.updateComplete;

      expect(binding.getSnapshot().dirty).toBe(true);
      expect(binding.getSnapshot().value).toBe('User typing');

      // External update while focused is deferred and never overwrites user typing
      const appliedNow = binding.applyExternalUpdate('Server sync value');
      await el.updateComplete;
      expect(appliedNow).toBe(false);
      expect(deferred).toEqual(['Server sync value']);
      expect(el.value).toBe('User typing');
      expect(binding.getSnapshot().hasPendingExternalUpdate).toBe(true);

      // Direct property assignment while focused is also deferred when deferExternalUpdates is true
      el.value = 'Second server sync';
      await el.updateComplete;
      expect(el.value).toBe('User typing');
      expect(el.pendingExternalUpdateValue).toBe('Second server sync');

      // Blur flushes the pending external update cleanly
      ta.dispatchEvent(new FocusEvent('blur', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(el.value).toBe('Second server sync');
      expect(el.hasPendingExternalUpdate).toBe(false);
      expect(binding.getSnapshot().touched).toBe(true);

      // Reset restores defaultValue and pristine state
      binding.reset('Fresh default');
      await el.updateComplete;
      expect(el.value).toBe('Fresh default');
      expect(binding.getSnapshot().pristine).toBe(true);
      binding.destroy();
    });
  });

  describe('TEXTA-A10-F07 — Server-side rendering and hydration', () => {
    it('renders deterministic locale-consistent SSR HTML and hydrates static fallbacks without mismatch', async () => {
      const enHtml = renderTextAreaHtml({
        id: 'ssr-bio',
        name: 'bio',
        label: 'Biography',
        value: 'Server value & "quotes"',
        lang: 'en',
        dir: 'ltr',
        prefix: '@',
        staticFallback: true,
      });
      expect(enHtml).toContain('<war-text-area');
      expect(enHtml).toContain('value="Server value &amp; &quot;quotes&quot;"');
      expect(enHtml).toContain('<span slot="label">Biography</span>');
      expect(enHtml).toContain('<textarea data-war-ssr-fallback');
      // Deterministic on repeated calls
      expect(
        renderTextAreaHtml({
          id: 'ssr-bio',
          name: 'bio',
          label: 'Biography',
          value: 'Server value & "quotes"',
          lang: 'en',
          dir: 'ltr',
          prefix: '@',
          staticFallback: true,
        }),
      ).toBe(enHtml);

      // Hydrating SSR markup adopts static fallback value if attribute omitted and removes duplicate fallback
      const host = document.createElement('div');
      host.innerHTML = renderTextAreaHtml({
        label: 'Hydrated',
        staticFallback: true,
      }).replace('</war-text-area>', '');
      const fallbackTa = host.querySelector('textarea[data-war-ssr-fallback]');
      if (fallbackTa instanceof HTMLTextAreaElement) fallbackTa.value = 'Pre-script text';
      document.body.append(host);
      const hydrated = host.querySelector('war-text-area') as WarTextArea;
      await hydrated.updateComplete;

      expect(hydrated.querySelector('textarea[data-war-ssr-fallback]')).toBeNull();
      expect(getTextarea(hydrated).value).toBe('Pre-script text');
    });
  });

  describe('TEXTA-A10-F08 — Typed API and events', () => {
    it('exposes complete typed event map, slot names, and listenTextArea helper', async () => {
      expect(TEXT_AREA_SLOTS).toContain('label');
      expect(TEXT_AREA_SLOTS).toContain('actions');
      expect(textAreaEventNames).toContain('war-change');
      expect(textAreaEventNames).toContain('war-text-area-input');

      const el = await mount('<war-text-area label="Typed"></war-text-area>');
      const details: WarTextAreaEventDetail<'war-change'>[] = [];
      const stop = listenTextArea(el, 'war-change', (e) => {
        details.push(e.detail);
      });

      el.setValue('Typed detail');
      await el.updateComplete;
      expect(details).toHaveLength(1);
      expect(details[0]?.value).toBe('Typed detail');
      expect(details[0]?.programmatic).toBe(true);

      stop();
      el.setValue('After unsubscribe');
      await el.updateComplete;
      expect(details).toHaveLength(1);
    });
  });

  describe('TEXTA-A10-F09 — Data adapters', () => {
    it('converts flat rows, nested API responses, nullable strings, and custom models immutably', async () => {
      // String adapter
      const strAdapter = textAreaStringAdapter();
      expect(strAdapter.toModel(null)).toEqual({});
      expect(strAdapter.fromModel({ value: 'abc' }, null)).toBe('abc');

      // Row adapter preserves unmapped properties
      const rowAdapter = textAreaRowAdapter<{ id: number; body: string; keep: boolean }>({
        value: 'body',
      });
      const initialRow = { id: 1, body: 'Row text', keep: true };
      const el = await mount('<war-text-area label="Adapter"></war-text-area>');
      const rowBinding = bindTextAreaAdapter(el, rowAdapter, initialRow);
      await el.updateComplete;
      expect(el.value).toBe('Row text');
      typeInto(el, 'Updated row');
      await el.updateComplete;
      expect(rowBinding.getData()).toEqual({ id: 1, body: 'Updated row', keep: true });
      rowBinding.destroy();

      // Nested API response adapter is immutable
      const apiShape = {
        meta: { page: 1 },
        data: { attributes: { content: 'API text', title: 'Notes' } },
      };
      const apiAdapter = textAreaApiResponseAdapter<typeof apiShape>({
        valuePath: 'data.attributes.content',
        labelPath: 'data.attributes.title',
      });
      const apiBinding = bindTextAreaAdapter(el, apiAdapter, apiShape);
      await el.updateComplete;
      expect(el.label).toBe('Notes');
      typeInto(el, 'New API content');
      await el.updateComplete;
      const nextApi = apiBinding.getData();
      expect(nextApi.data.attributes.content).toBe('New API content');
      expect(apiShape.data.attributes.content).toBe('API text');
      apiBinding.destroy();

      // Custom adapter
      const custom = textAreaDataAdapter<{ lines: string[] }>(
        (d) => ({ value: d.lines.join('\n') }),
        (_prev, m) => ({ lines: (m.value ?? '').split('\n') }),
      );
      expect(custom.fromModel({ value: 'a\nb' }, { lines: [] })).toEqual({
        lines: ['a', 'b'],
      });
    });
  });

  describe('TEXTA-A10-F10 — Portals and micro-frontends', () => {
    it('supports scoped tag registration, isolated side-by-side versions, portal containers, and cleanup', async () => {
      const ScopedA = WarTextArea.registerAs('team-a-text-area');
      expect(WarTextArea.registerAs('team-a-text-area')).toBe(ScopedA);
      expect(() => WarTextArea.registerAs('invalidtag')).toThrow(TypeError);

      customElements.define(
        'foreign-owned-text-area',
        class extends HTMLElement {},
      );
      expect(() => WarTextArea.registerAs('foreign-owned-text-area')).toThrow(
        DOMException,
      );

      const portalTarget = document.createElement('div');
      portalTarget.id = 'micro-portal';
      document.body.append(portalTarget);

      const elA = document.createElement('team-a-text-area') as WarTextArea;
      elA.label = 'Team A';
      elA.container = '#micro-portal';
      elA.mentions = [{ id: '1', label: 'Alice' }];

      const elB = document.createElement('war-text-area');
      elB.label = 'Core';
      elB.tagPrefix = 'core-v1';

      document.body.append(elA, elB);
      await elA.updateComplete;
      await elB.updateComplete;

      expect(elA.resolvedTagPrefix).toBe('team-a');
      expect(elB.resolvedTagPrefix).toBe('core-v1');

      // Open mention popup -> portals into #micro-portal inside a scoped ShadowRoot
      const taA = getTextarea(elA);
      taA.focus();
      taA.value = '@Al';
      taA.setSelectionRange(3, 3);
      taA.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      await elA.updateComplete;

      const portalHost = elA.getPortalElement();
      expect(portalHost).not.toBeNull();
      expect(portalHost?.parentElement).toBe(portalTarget);
      expect(portalHost?.getAttribute('data-tag-prefix')).toBe('team-a');
      expect(
        portalHost?.shadowRoot?.querySelector('[part="mention-list"]'),
      ).not.toBeNull();
      // Not duplicated inside elA's own shadowRoot
      expect(elA.shadowRoot?.querySelector('[part="mention-list"]')).toBeNull();

      // Unloading/removing elA cleans up portal DOM completely
      elA.remove();
      expect(elA.getPortalElement()).toBeNull();
      expect(portalTarget.children).toHaveLength(0);
    });
  });

  describe('TEXTA-A10-F11 — Lazy loading and bundlers', () => {
    it('provides tree-shakeable module metadata, CDN URLs, and dynamic loadWarTextArea registration', async () => {
      expect(WAR_TEXT_AREA_BUNDLE_MODULES.length).toBeGreaterThanOrEqual(6);
      expect(getTextAreaCdnUrl({ cdn: 'esm.sh', version: '1.2.3' })).toBe(
        'https://esm.sh/@warlockcode/warui@1.2.3/dist/components/text-area/war-text-area.js',
      );
      expect(getTextAreaCdnUrl({ cdn: 'unpkg', version: '1.0.0' })).toContain(
        'https://unpkg.com/@warlockcode/warui@1.0.0/',
      );
      expect(getTextAreaCdnUrl({ cdn: 'jsdelivr' })).toContain(
        'https://cdn.jsdelivr.net/npm/@warlockcode/warui@latest/',
      );

      const tag = await loadWarTextArea({ prefix: 'lazy-a10' });
      expect(tag).toBe('lazy-a10-text-area');
      expect(customElements.get(tag)).toBeDefined();

      const el = document.createElement(tag) as WarTextArea;
      el.label = 'Lazy field';
      document.body.append(el);
      await el.updateComplete;
      const ta = getTextarea(el);
      const label = el.shadowRoot?.querySelector('label');
      expect(label?.textContent?.trim()).toBe('Lazy field');
      expect(label?.getAttribute('for')).toBe(ta.id);
    });
  });

  describe('TEXTA-A10-F12 — Testing utilities per framework', () => {
    it('supports accessible queries, interactions, portal popups, and fake timers across frameworks', async () => {
      vi.useFakeTimers();

      const el = await mount(
        '<war-text-area label="Accessible Field" default-value="Base" clearable debounce="200"></war-text-area>',
      );
      el.mentions = [{ id: 'u1', label: 'Ada Lovelace' }];
      await el.updateComplete;

      const found = findTextAreaByLabel(document, 'Accessible Field');
      expect(found).toBe(el);

      await setTextAreaData(found, { value: '@Ada' });
      let state = readTextArea(found);
      expect(state.value).toBe('@Ada');

      state = await interactWithTextArea(found, {
        type: 'type',
        text: 'Hello @Ada',
      });
      expect(state.value).toBe('Hello @Ada');

      await interactWithTextArea(found, {
        type: 'select-option',
        label: 'Ada Lovelace',
      });
      expect(readTextArea(found).value).toContain('@Ada Lovelace');

      // Clear & reset via public test utils
      await interactWithTextArea(found, { type: 'clear' });
      expect(readTextArea(found).value).toBe('');

      await interactWithTextArea(found, { type: 'reset' });
      expect(readTextArea(found).value).toBe('Base');

      // Per-framework helper namespaces work cleanly
      await warTextAreaTestUtils.react.triggerChange(found, 'React test');
      expect(readTextArea(found).value).toBe('React test');
      await warTextAreaTestUtils.angular.writeFormControl(found, 'Angular test');
      await warTextAreaTestUtils.angular.markTouched(found);
      expect(readTextArea(found).touched).toBe(true);
      await warTextAreaTestUtils.vue.updateModelValue(found, 'Vue test');
      expect(readTextArea(found).value).toBe('Vue test');
      await warTextAreaTestUtils.blazor.receiveBindValue(found, 'Blazor test');
      expect(readTextArea(found).value).toBe('Blazor test');

      vi.advanceTimersByTime(500);
      warTextAreaTestUtils.assertState(found, { value: 'Blazor test' });
    });
  });
});
