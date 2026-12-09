import type { WarTimeline } from '@warlockcode/warui';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import {
  check,
  choice,
  entry,
  releases,
  report,
  timeline,
  titles,
  watch,
} from './timeline-example.js';

export const f01 = timeline({
  id: 'TIMEL-A10-F01',
  title: 'Plain JavaScript usage',
  expected: 'Set events and listen to DOM events.',
  setup: (c) => report(c, 'war-select'),
  code: "element.addEventListener('war-select', (e) => console.log(e.detail.id));",
});

export const f02 = timeline({
  id: 'TIMEL-A10-F02',
  title: 'React integration',
  expected: 'The real wrapper keeps the selection in React state.',
  async setup({ element, doc, target }) {
    const [{ WarTimeline }, { createElement: h, useState }, { createRoot }] =
      await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
    element.remove();
    const host = doc.createElement('div');
    target.append(host);
    const root = createRoot(host);
    cleanupOnRemoval(target, () => root.unmount());
    function Demo() {
      const [value, setValue] = useState('');
      return h(
        'div',
        null,
        h(WarTimeline, {
          events: releases,
          value,
          variant: 'compact',
          onValueChange: (e) => setValue(e.detail),
        }),
        h(
          'button',
          { type: 'button', onClick: () => setValue('launch') },
          'Select launch',
        ),
        h('output', { 'aria-label': 'React state' }, `value ${value}`),
      );
    }
    root.render(h(Demo));
  },
  sources: {
    react: `import '${entry}';
import { useState } from 'react';
import { WarTimeline } from '@warlockcode/warui-react';

export function Example({ events }) {
  const [value, setValue] = useState('');
  return <WarTimeline events={events} value={value} onValueChange={(e) => setValue(e.detail)} />;
}`,
  },
});

export const f04 = timeline({
  id: 'TIMEL-A10-F04',
  title: 'Vue integration',
  expected: 'v-model holds the selected id and slots work.',
  async setup({ element, doc, target }) {
    const [{ WarTimeline }, { createApp, h, ref }] = await Promise.all([
      import('@warlockcode/warui-vue'),
      import('vue'),
    ]);
    element.remove();
    const host = doc.createElement('div');
    target.append(host);
    const app = createApp({
      setup() {
        const value = ref('');
        return () =>
          h('div', null, [
            h(WarTimeline, {
              events: releases,
              variant: 'compact',
              modelValue: value.value,
              'onUpdate:modelValue': (v: string) => (value.value = v),
            }),
            h(
              'button',
              { type: 'button', onClick: () => (value.value = 'launch') },
              'Select launch',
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
import { WarTimeline } from '@warlockcode/warui-vue';
const selected = ref('');
</script>

<template>
  <WarTimeline v-model="selected" :events="events" />
</template>`,
  },
});

export const f05 = timeline({
  id: 'TIMEL-A10-F05',
  title: 'Blazor integration',
  expected:
    'This browser preview mirrors the Razor source: selection updates the model.',
  setup(c) {
    const out = c.panel('Model');
    out.textContent = 'selected = none';
    c.element.addEventListener('war-value-change', (e) => {
      out.textContent = `selected = ${(e as CustomEvent<string>).detail}`;
    });
  },
  sources: {
    blazor: `@using System.Text.Json
@using WarUI.Blazor.Generated

<WarTimeline Events="@events" @bind-Value="selected" />
<p>selected = @selected</p>

@code {
    private string? selected;
    private readonly JsonElement events = JsonSerializer.SerializeToElement(new[] {
        new { id = "beta", title = "Beta", start = "2026-04-20" },
    });
}`,
  },
});

export const f08 = timeline({
  id: 'TIMEL-A10-F08',
  title: 'Typed API and events',
  expected: 'Event details are typed objects.',
  setup(c) {
    report(c, 'war-select');
    c.button('select()', () => c.element.select('plan'));
  },
  code: `import type { WarTimeline, WarTimelineSelectDetail } from '@warlockcode/warui';
element.addEventListener('war-select', (event: CustomEvent<WarTimelineSelectDetail>) => event.detail.id);`,
});

export const f09 = timeline({
  id: 'TIMEL-A10-F09',
  title: 'Data adapters',
  expected: 'toModel reads your rows and fromModel writes them back.',
  controls: [check('adapter', 'Use adapter', true)],
  setup(c) {
    if (c.values.adapter) {
      c.element.adapter = {
        toModel: (row) => {
          const r = row as { key: string; name: string; day: string };
          return { id: r.key, title: r.name, start: r.day };
        },
        fromModel: (e) => ({ key: e.id, name: e.title, day: e.start }),
      };
      c.element.events = [
        { key: 'k1', name: 'Row one', day: '2026-03-01' },
        { key: 'k2', name: 'Row two', day: '2026-04-01' },
      ] as never;
    }
    watch(c, 'exportData("json")', () =>
      c.element.exportData('json').slice(0, 200),
    );
  },
});

export const f10 = timeline({
  id: 'TIMEL-A10-F10',
  title: 'Micro-frontends and scoped tags',
  expected: 'defineWarTimeline registers a copy under your own tag.',
  controls: [
    choice('tag', 'Tag', 'acme-timeline', ['acme-timeline', 'shop-timeline']),
  ],
  async setup({ element, doc, target, values, panel }) {
    const { defineWarTimeline } =
      await import('@warlockcode/warui/components/timeline/war-timeline');
    const copy = doc.createElement(
      defineWarTimeline(String(values.tag)),
    ) as WarTimeline;
    element.remove();
    copy.events = releases.slice(0, 3);
    target.append(copy);
    panel('Registered').textContent = `<${copy.localName}>`;
  },
  code: "import { defineWarTimeline } from '@warlockcode/warui';\ndefineWarTimeline('acme-timeline');",
});

export const f11 = timeline({
  id: 'TIMEL-A10-F11',
  title: 'Lazy loading and bundlers',
  expected: 'A dynamic import of the subpath registers the element.',
  async setup(c) {
    const out = c.panel('Module');
    const module =
      await import('@warlockcode/warui/components/timeline/war-timeline');
    out.textContent = `exports ${Object.keys(module).join(', ')}; ${titles(c.element)}`;
  },
  sources: { html: `await import('${entry}');` },
});

export const f12 = timeline({
  id: 'TIMEL-A10-F12',
  title: 'Testing utilities',
  expected:
    'The driver sets data, selects and reads state through the public API and logs each action.',
  setup(c) {
    const out = c.panel('Helper log');
    const lines: string[] = [];
    const log = (line: string) => {
      lines.push(line);
      out.textContent = lines.join('\n');
    };
    c.button('Run helper', async () => {
      const { createTimelineDriver } =
        await import('@warlockcode/warui/testing');
      const driver = createTimelineDriver(c.element);
      await driver.setData(releases);
      log(`setData -> ${driver.titles().length} events`);
      await driver.next();
      log(`next -> ${driver.describe()}`);
    });
  },
  sources: {
    html: `import { createTimelineDriver } from '@warlockcode/warui/testing';

const timeline = createTimelineDriver(element);
await timeline.setData(events);
await timeline.next();`,
  },
});

export const f06 = timeline({
  id: 'TIMEL-A10-F06',
  title: 'Forms and state integration',
  expected:
    'Selecting an event fills a form field; Reset and store updates move the selection back.',
  setup(c) {
    const out = c.panel('Form');
    const doc = out.ownerDocument;
    const form = doc.createElement('form');
    const field = doc.createElement('input');
    field.name = 'milestone';
    field.readOnly = true;
    field.setAttribute('aria-label', 'Selected milestone');
    const reset = doc.createElement('button');
    reset.type = 'reset';
    reset.textContent = 'Reset';
    form.append(field, reset);
    out.replaceChildren(form);
    c.element.addEventListener('war-value-change', (event) => {
      field.value = (event as CustomEvent<string>).detail;
    });
    form.addEventListener('reset', () => {
      c.element.value = '';
    });
    c.button('Set from the store', () => {
      c.element.value = c.element.items[0]?.id ?? '';
      field.value = c.element.value;
    });
  },
});
