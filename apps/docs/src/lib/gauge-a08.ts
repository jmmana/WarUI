import type { WarGauge } from '@warlockcode/warui';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import {
  check,
  choice,
  entry,
  gauge,
  setters,
  watch,
  zones,
} from './gauge-example.js';

export const f01 = gauge({
  id: 'GAUG-A08-F01',
  title: 'Plain JavaScript custom element',
  expected: 'Attributes create it; properties and events drive it.',
  props: { interactive: true, unit: '%' },
  controls: [choice('variant', 'Variant', 'arch', ['arch', 'full'])],
  from: (v) => ({ variant: v.variant }),
  setup(c) {
    setters(c, 10, 90);
    watch(c, 'Value', () => `value ${c.element.value}`);
  },
  code: "element.addEventListener('war-change', (e) => console.log(e.detail.value));",
});

export const f02 = gauge({
  id: 'GAUG-A08-F02',
  title: 'React component, controlled binding',
  expected: 'React state drives the gauge and keyboard changes come back.',
  async setup({ element, doc, target }) {
    const [{ WarGauge }, react, { createRoot }] = await Promise.all([
      import('@warlockcode/warui-react'),
      import('react'),
      import('react-dom/client'),
    ]);
    element.remove();
    const { createElement: h, useState, StrictMode } = react;
    const host = doc.createElement('div');
    target.append(host);
    const root = createRoot(host);
    cleanupOnRemoval(target, () => root.unmount());
    function Demo() {
      const [value, setValue] = useState(40);
      return h(
        'div',
        null,
        h(WarGauge, {
          value,
          interactive: true,
          label: 'React',
          onValueChange: (e) => setValue(e.detail!),
        }),
        h(
          'button',
          { type: 'button', onClick: () => setValue((n) => (n + 10) % 100) },
          'Add 10',
        ),
        h('output', { 'aria-label': 'React state' }, `state ${value}`),
      );
    }
    root.render(h(StrictMode, null, h(Demo)));
  },
  sources: {
    react: `import '${entry}';
import { useState } from 'react';
import { WarGauge } from '@warlockcode/warui-react';

export function Example() {
  const [value, setValue] = useState(40);
  return <WarGauge value={value} interactive onValueChange={(e) => setValue(e.detail)} />;
}`,
  },
});

export const f03 = gauge({
  id: 'GAUG-A08-F03',
  title: 'React center children and portaled tooltip',
  expected: 'JSX fills the center, and a portal renders the tooltip content.',
  async setup({ element, doc, target }) {
    const [{ WarGauge }, react, { createRoot }, { createPortal }] =
      await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
        import('react-dom'),
      ]);
    element.remove();
    const { createElement: h } = react;
    const host = doc.createElement('div');
    const portal = doc.createElement('div');
    portal.style.cssText = 'border:1px solid;padding:0.25rem';
    target.append(host, portal);
    const root = createRoot(host);
    cleanupOnRemoval(target, () => root.unmount());
    root.render(
      h(
        'div',
        null,
        h(
          WarGauge,
          { value: 72, variant: 'full', label: 'React children' },
          h('strong', { slot: 'center' }, '72 of 100 seats'),
        ),
        createPortal(h('em', null, 'Portaled detail: 28 seats free'), portal),
      ),
    );
  },
  sources: {
    react: `import '${entry}';
import { createPortal } from 'react-dom';
import { WarGauge } from '@warlockcode/warui-react';

export function Example({ tooltipHost }) {
  return (
    <>
      <WarGauge value={72} variant="full">
        <strong slot="center">72 of 100 seats</strong>
      </WarGauge>
      {createPortal(<em>28 seats free</em>, tooltipHost)}
    </>
  );
}`,
  },
});

export const f06 = gauge({
  id: 'GAUG-A08-F06',
  title: 'Vue v-model and slots',
  expected: 'v-model stays in sync both ways and the center slot is Vue.',
  async setup({ element, doc, target }) {
    const [{ WarGauge }, { createApp, h, ref }] = await Promise.all([
      import('@warlockcode/warui-vue'),
      import('vue'),
    ]);
    element.remove();
    const host = doc.createElement('div');
    target.append(host);
    const app = createApp({
      setup() {
        const value = ref<number | null>(40);
        return () =>
          h('div', null, [
            h(
              WarGauge,
              {
                modelValue: value.value,
                'onUpdate:modelValue': (v: number | null) => (value.value = v),
                interactive: true,
                variant: 'full',
              },
              { center: () => h('strong', `${value.value} Vue`) },
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: () => (value.value = ((value.value ?? 0) + 10) % 100),
              },
              'Add 10',
            ),
            h('output', { 'aria-label': 'Vue state' }, `model ${value.value}`),
          ]);
      },
    });
    app.mount(host);
    cleanupOnRemoval(target, () => app.unmount());
  },
  sources: {
    vue: `<script setup>
import '${entry}';
import { ref } from 'vue';
import { WarGauge } from '@warlockcode/warui-vue';
const value = ref(40);
</script>

<template>
  <WarGauge v-model="value" interactive variant="full">
    <template #center><strong>{{ value }}</strong></template>
  </WarGauge>
</template>`,
  },
});

export const f07 = gauge({
  id: 'GAUG-A08-F07',
  title: 'Blazor component with @bind-Value',
  expected:
    'This browser preview mirrors the Razor source: input updates the model.',
  props: { interactive: true, value: 40 },
  setup(c) {
    const out = c.panel('Model');
    out.textContent = 'value = 40';
    c.element.addEventListener('war-value-change', (e) => {
      out.textContent = `value = ${(e as CustomEvent<number>).detail}`;
    });
  },
  sources: {
    blazor: `@using WarUI.Blazor.Generated

<WarGauge @bind-Value="value" Interactive="true">
    <strong slot="center">@value</strong>
</WarGauge>

@code {
    private double? value = 40;
}`,
  },
});

export const f10 = gauge({
  id: 'GAUG-A08-F10',
  title: 'Scoped element registration',
  expected: 'defineWarGauge registers a copy under your own tag.',
  controls: [choice('tag', 'Tag', 'acme-gauge', ['acme-gauge', 'shop-gauge'])],
  async setup({ element, doc, target, values, panel }) {
    const { defineWarGauge } =
      await import('@warlockcode/warui/components/gauge/war-gauge');
    const copy = doc.createElement(
      defineWarGauge(String(values.tag)),
    ) as WarGauge;
    element.remove();
    copy.value = 55;
    copy.label = 'Scoped';
    target.append(copy);
    panel('Registered').textContent = `<${copy.localName}>`;
  },
  code: "import { defineWarGauge } from '@warlockcode/warui';\ndefineWarGauge('acme-gauge');",
});

export const f11 = gauge({
  id: 'GAUG-A08-F11',
  title: 'Global WarUIConfig defaults',
  expected: 'Size, theme and locale apply to gauges that do not set them.',
  controls: [
    choice('size', 'Size', 'lg', ['sm', 'md', 'lg']),
    choice('theme', 'Theme', 'dark', ['light', 'dark']),
    choice('locale', 'Locale', 'de', ['en', 'de']),
  ],
  props: { value: 66.6, ranges: zones },
  async setup({ element, values, target, add }) {
    const { WarUIConfig } = await import('@warlockcode/warui');
    const previous = WarUIConfig.get();
    WarUIConfig.set({
      locale: String(values.locale),
      gauge: {
        size: values.size as 'lg',
        theme: values.theme as 'dark',
      },
    });
    cleanupOnRemoval(target, () => {
      WarUIConfig.reset();
      WarUIConfig.set(previous);
    });
    await element.updateComplete;
    add({ value: 33.3, label: 'Same defaults' });
  },
  code: "WarUIConfig.set({ gauge: { size: 'lg', theme: 'dark' }, locale: 'de' });",
});

export const f12 = gauge({
  id: 'GAUG-A08-F12',
  title: 'Headless gauge controller',
  expected: 'createGaugeController drives your own SVG dot and ARIA props.',
  controls: [check('shown', 'Show drawing', true)],
  async setup({ element, doc, target, values, button, panel }) {
    const { createGaugeController } =
      await import('@warlockcode/warui/components/gauge/gauge-core');
    element.remove();
    const ns = 'http://www.w3.org/2000/svg';
    const drawing = doc.createElementNS(ns, 'svg');
    drawing.setAttribute('viewBox', '-60 -60 120 120');
    drawing.setAttribute('width', '160');
    const dot = doc.createElementNS(ns, 'circle');
    dot.setAttribute('r', '6');
    dot.setAttribute('cy', '-45');
    dot.setAttribute('fill', 'currentColor');
    drawing.append(dot);
    drawing.style.display = values.shown ? '' : 'none';
    target.append(drawing);
    const out = panel('Controller');
    const show = () => {
      dot.setAttribute('transform', `rotate(${controller.valueToAngle()})`);
      for (const [name, value] of Object.entries(controller.getAriaProps()))
        drawing.setAttribute(name, value);
      out.textContent = `value ${controller.value}, angle ${controller.valueToAngle().toFixed(0)}`;
    };
    const controller = createGaugeController({
      min: 0,
      max: 100,
      value: 25,
      onChange: () => show(),
    });
    drawing.setAttribute('aria-label', 'Custom dial');
    drawing.addEventListener(
      'pointerdown',
      controller.getPointerProps().onPointerDown as EventListener,
    );
    show();
    button('Add 10', () => controller.setValue(controller.value + 10));
  },
});
