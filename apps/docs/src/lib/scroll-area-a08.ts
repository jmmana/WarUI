import type { WarScrollArea } from '@warlockcode/warui';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import {
  check,
  choice,
  entry,
  position,
  report,
  rows,
  scroll,
  shadow,
  watch,
} from './scroll-area-example.js';

const items = Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`);

export const f01 = scroll({
  id: 'SCRO-A08-F01',
  title: 'Plain JavaScript custom element',
  expected: 'The methods and DOM events work without any framework.',
  setup(c) {
    c.button('scrollToBottom()', () => c.element.scrollToBottom());
    c.button('scrollToTop()', () => c.element.scrollToTop());
    report(c, 'war-reach-end', 'war-reach-start');
    watch(c, 'State', position);
  },
  code: "element.addEventListener('war-reach-end', () => console.log('end'));\nelement.scrollToBottom();",
});

export const f02 = scroll({
  id: 'SCRO-A08-F02',
  title: 'React component with ref and StrictMode',
  expected:
    'The real wrapper in StrictMode: the ref scrolls and onReachEnd updates state.',
  async setup({ element, doc, target }) {
    const [{ WarScrollArea }, react, { createRoot }] = await Promise.all([
      import('@warlockcode/warui-react'),
      import('react'),
      import('react-dom/client'),
    ]);
    element.remove();
    const { createElement: h, useRef, useState, StrictMode } = react;
    const host = doc.createElement('div');
    target.append(host);
    const root = createRoot(host);
    cleanupOnRemoval(target, () => root.unmount());
    function Demo() {
      const ref = useRef<WarScrollArea>(null);
      const [ends, setEnds] = useState(0);
      return h(
        'div',
        null,
        h(
          WarScrollArea,
          {
            ref,
            height: 140,
            label: 'React list',
            onReachEnd: () => setEnds((n) => n + 1),
          },
          items.map((item) => h('div', { key: item }, item)),
        ),
        h(
          'button',
          { type: 'button', onClick: () => ref.current?.scrollToBottom() },
          'Scroll to bottom',
        ),
        h('output', { 'aria-label': 'React state' }, `reached end ${ends}`),
      );
    }
    root.render(h(StrictMode, null, h(Demo)));
  },
  sources: {
    react: `import '${entry}';
import { useRef } from 'react';
import { WarScrollArea } from '@warlockcode/warui-react';

export function Example({ items }) {
  const ref = useRef(null);
  return (
    <WarScrollArea ref={ref} height={240} onReachEnd={() => console.log('end')}>
      {items.map((item) => <div key={item}>{item}</div>)}
    </WarScrollArea>
  );
}`,
  },
});

export const f04 = scroll({
  id: 'SCRO-A08-F04',
  title: 'Vue component with template refs and slots',
  expected: 'A template ref calls the method and slots fill the sticky header.',
  async setup({ element, doc, target }) {
    const [{ WarScrollArea }, { createApp, h, ref }] = await Promise.all([
      import('@warlockcode/warui-vue'),
      import('vue'),
    ]);
    element.remove();
    const host = doc.createElement('div');
    target.append(host);
    const app = createApp({
      setup() {
        const area = ref<{ $el: WarScrollArea } | null>(null);
        const ends = ref(0);
        return () =>
          h('div', null, [
            h(
              WarScrollArea,
              {
                ref: area,
                height: 140,
                label: 'Vue list',
                onReachEnd: () => ends.value++,
              },
              {
                'sticky-start': () => h('strong', 'Vue header'),
                default: () => items.map((item) => h('div', item)),
              },
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: () =>
                  (
                    host.querySelector('war-scroll-area') as WarScrollArea
                  ).scrollToBottom(),
              },
              'Scroll to bottom',
            ),
            h(
              'output',
              { 'aria-label': 'Vue state' },
              `reached end ${ends.value}`,
            ),
          ]);
      },
    });
    app.mount(host);
    cleanupOnRemoval(target, () => app.unmount());
  },
  sources: {
    vue: `<script setup>
import '${entry}';
import { WarScrollArea } from '@warlockcode/warui-vue';
</script>

<template>
  <WarScrollArea :height="240" @reach-end="more">
    <template #sticky-start><strong>Header</strong></template>
    <div v-for="item in items" :key="item">{{ item }}</div>
  </WarScrollArea>
</template>`,
  },
});

export const f05 = scroll({
  id: 'SCRO-A08-F05',
  title: 'Blazor component with EventCallback',
  expected:
    'This browser preview mirrors the Razor source: reaching the end raises the callback.',
  setup(c) {
    const out = c.panel('Model');
    let count = 0;
    out.textContent = 'ends = 0';
    c.element.addEventListener(
      'war-reach-end',
      () => (out.textContent = `ends = ${++count}`),
    );
    c.button('Scroll to bottom', () => c.element.scrollToBottom());
  },
  sources: {
    blazor: `@using WarUI.Blazor.Generated

<WarScrollArea Height="240" OnReachEnd="Reached">
    @for (var i = 1; i <= 30; i++) { <div>Item @i</div> }
</WarScrollArea>
<p>ends = @ends</p>

@code {
    private int ends;
    private void Reached(System.Text.Json.JsonElement detail) => ends++;
}`,
  },
});

export const f07 = scroll({
  id: 'SCRO-A08-F07',
  title: 'Tree-shakeable subpath export',
  expected:
    'Importing only the scroll-area module registers the element and exposes its class.',
  async setup(c) {
    const module =
      await import('@warlockcode/warui/components/scroll-area/war-scroll-area');
    c.panel('Module').textContent =
      `exports: ${Object.keys(module).join(', ')}; registered: ${!!customElements.get('war-scroll-area')}`;
  },
  sources: { html: `import '${entry}';` },
});

export const f08 = scroll({
  id: 'SCRO-A08-F08',
  title: 'Scoped element registration',
  expected: 'defineWarScrollArea registers a copy under your own tag.',
  controls: [
    choice('tag', 'Tag', 'acme-scroll-area', [
      'acme-scroll-area',
      'shop-scroll-area',
    ]),
  ],
  async setup({ element, doc, target, values, panel }) {
    const { defineWarScrollArea } =
      await import('@warlockcode/warui/components/scroll-area/war-scroll-area');
    const tag = defineWarScrollArea(String(values.tag));
    element.remove();
    const copy = doc.createElement(tag) as WarScrollArea;
    copy.height = 160;
    copy.label = 'Scoped list';
    copy.innerHTML = rows();
    target.append(copy);
    panel('Registered').textContent = `<${copy.localName}>`;
  },
  code: "import { defineWarScrollArea } from '@warlockcode/warui';\ndefineWarScrollArea('acme-scroll-area');",
});

export const f09 = scroll({
  id: 'SCRO-A08-F09',
  title: 'Global WarUIConfig defaults',
  expected:
    'Defaults apply to every area that does not set the property itself.',
  controls: [
    choice('variant', 'Variant', 'classic', ['overlay', 'classic', 'minimal']),
    choice('size', 'Size', 'lg', ['sm', 'md', 'lg']),
    choice('locale', 'Locale', 'es', ['en', 'es']),
  ],
  props: { label: '', scrollbarVisibility: 'always' },
  async setup({ element, values, target, panel }) {
    const { WarUIConfig } = await import('@warlockcode/warui');
    const previous = WarUIConfig.get();
    WarUIConfig.set({
      locale: String(values.locale),
      scrollArea: {
        variant: values.variant as 'classic',
        size: values.size as 'lg',
      },
    });
    cleanupOnRemoval(target, () => {
      WarUIConfig.reset();
      WarUIConfig.set(previous);
    });
    await element.updateComplete;
    panel('Resolved').textContent =
      `data-variant=${element.dataset['variant']} data-size=${element.dataset['size']}`;
  },
  code: "WarUIConfig.set({ scrollArea: { variant: 'classic', size: 'lg' } });",
});

export const f10 = scroll({
  id: 'SCRO-A08-F10',
  title: 'Nested areas and overscroll behaviour',
  expected: 'contain stops the inner list from scrolling the outer one.',
  controls: [
    choice('behavior', 'Inner overscroll', 'contain', [
      'contain',
      'auto',
      'none',
    ]),
  ],
  content: `<war-scroll-area height="110" label="Inner" style="display:block;border:1px solid;margin:0.5rem">${rows(12, 'Inner')}</war-scroll-area>${rows(20, 'Outer')}`,
  setup(c) {
    const inner = c.element.querySelector('war-scroll-area')!;
    inner.overscroll = c.values.behavior as 'contain';
    const out = c.panel('Applied');
    void inner.updateComplete.then(() => {
      out.textContent = `overscroll-behavior: ${shadow(inner, 'viewport')!.style.getPropertyValue('overscroll-behavior') || 'auto'}`;
    });
  },
});

export const f11 = scroll({
  id: 'SCRO-A08-F11',
  title: 'Virtualization library interoperability',
  expected:
    'A windowing loop drives the real viewport element from getViewport().',
  props: { virtualSize: 5000 * 24 },
  content: '<div id="window"></div>',
  setup(c) {
    const viewport = c.element.getViewport()!;
    const host = c.element.querySelector<HTMLElement>('#window')!;
    const draw = () => {
      const first = Math.floor(viewport.scrollTop / 24);
      host.style.transform = `translateY(${first * 24}px)`;
      host.innerHTML = Array.from(
        { length: 10 },
        (_, i) =>
          `<div style="block-size:24px">Windowed ${first + i + 1}</div>`,
      ).join('');
    };
    viewport.addEventListener('scroll', draw, { passive: true });
    draw();
    c.button('Jump to 2000', () => c.element.scrollTo({ top: 1999 * 24 }));
  },
});

export const f12 = scroll({
  id: 'SCRO-A08-F12',
  title: 'Headless scroll controller',
  expected:
    'createScrollAreaController drives a plain div: subscribe reports thumb math, buttons drag it.',
  controls: [check('shown', 'Show the plain div', true)],
  async setup({ element, doc, target, panel, button, values }) {
    const { createScrollAreaController } =
      await import('@warlockcode/warui/components/scroll-area/scroll-area-core');
    element.remove();
    const plain = doc.createElement('div');
    plain.style.cssText =
      'block-size:160px;overflow:auto;inline-size:16rem;border:1px solid';
    plain.hidden = !values.shown;
    plain.tabIndex = 0;
    plain.innerHTML = rows();
    target.append(plain);
    const controller = createScrollAreaController({ viewport: plain });
    const out = panel('Controller state');
    const show = () => {
      const state = controller.getState();
      out.textContent = `top ${Math.round(state.top)}, thumb ${Math.round(state.thumbY.size)}px at ${Math.round(state.thumbY.position)}`;
    };
    controller.subscribe(show);
    show();
    button('Drag thumb 20px', () => {
      controller.startDrag('y', 0);
      controller.moveDrag(20);
      controller.endDrag();
    });
    cleanupOnRemoval(target, () => controller.destroy());
  },
});
