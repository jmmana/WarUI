import type { WarSparkline } from '@warlockcode/warui';
import { sparklineToSVG } from '@warlockcode/warui/components/sparkline/sparkline-core';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import { check, choice, sample, spark } from './sparkline-example.js';

const entry = '@warlockcode/warui/components/sparkline/war-sparkline';
const next = (length: number) =>
  Array.from({ length }, (_, i) => 10 + ((i * 7) % 23));

export const f01 = spark({
  id: 'SPAR-A08-F01',
  title: 'Plain JavaScript usage',
  expected:
    'The element is created from markup attributes; changes and DOM events show up live.',
  controls: [choice('type', 'Type', 'area', ['line', 'area', 'bar'])],
  from: (v) => ({ type: v.type }),
  setup({ target, doc, values }) {
    const host = doc.createElement('div');
    host.innerHTML = `<war-sparkline values="3 9 5 12 8" type="${String(values.type)}" show-end size="lg" label="From markup"></war-sparkline>`;
    target.append(host);
  },
  code: "element.addEventListener('war-point-click', (e) => console.log(e.detail));",
});

export const f02 = spark({
  id: 'SPAR-A08-F02',
  title: 'React wrapper',
  expected:
    'The real React wrapper: buttons change state, and onActiveChange writes it back.',
  props: { data: sample },
  async setup({ element, doc, target }) {
    const [
      { WarSparkline },
      { createElement: h, useState, StrictMode },
      { createRoot },
    ] = await Promise.all([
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
      const [length, setLength] = useState(8);
      const [hover, setHover] = useState(-1);
      return h(
        'div',
        null,
        h(WarSparkline, {
          data: next(length),
          size: 'lg',
          onActiveChange: (e) => setHover(e.detail.index),
        }),
        h(
          'button',
          { type: 'button', onClick: () => setLength((n) => n + 4) },
          'Add 4 points',
        ),
        h(
          'output',
          { 'aria-label': 'React state' },
          `length=${length} hover=${hover}`,
        ),
      );
    }
    root.render(h(StrictMode, null, h(Demo)));
  },
  sources: {
    react: `import '${entry}';
import { useState } from 'react';
import { WarSparkline } from '@warlockcode/warui-react';

export function Example({ data }) {
  const [hover, setHover] = useState(-1);
  return <WarSparkline data={data} onActiveChange={(e) => setHover(e.detail.index)} />;
}`,
  },
});

export const f03 = spark({
  id: 'SPAR-A08-F03',
  title: 'Angular component',
  expected:
    'A real zoneless Angular app: signals drive the chart and the output updates the page.',
  async setup({ element, doc, target }) {
    await import('@angular/compiler');
    const [{ WarSparkline }, core, { createApplication }] = await Promise.all([
      import('@warlockcode/warui-angular'),
      import('@angular/core'),
      import('@angular/platform-browser'),
    ]);
    element.remove();
    class Demo {
      readonly points = core.signal([4, 9, 6, 12]);
      readonly type = core.signal<'line' | 'bar'>('line');
      readonly active = core.signal(-1);
      add() {
        this.points.update((list) => [...list, 5 + ((list.length * 7) % 11)]);
      }
      swap() {
        this.type.update((t) => (t === 'line' ? 'bar' : 'line'));
      }
    }
    core.Component({
      selector: 'sparkline-angular-demo',
      standalone: true,
      imports: [WarSparkline],
      template: `<war-sparkline-angular [data]="points()" [type]="type()" size="lg"
          (activeChange)="active.set($event.detail.index)" />
        <button type="button" (click)="add()">Add point</button>
        <button type="button" (click)="swap()">Change type</button>
        <output aria-label="Angular state">active={{ active() }}</output>`,
    })(Demo);
    const host = doc.createElement('sparkline-angular-demo');
    target.append(host);
    const app = await createApplication({
      providers: [core.provideZonelessChangeDetection()],
    });
    app.bootstrap(Demo, host);
    cleanupOnRemoval(target, () => app.destroy());
  },
  sources: {
    angular: `import '${entry}';
import { Component, signal } from '@angular/core';
import { WarSparkline } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarSparkline],
  template: \`<war-sparkline-angular [data]="points()" (activeChange)="active.set($event.detail.index)" />\`,
})
export class Example {
  readonly points = signal([4, 9, 6, 12]);
  readonly active = signal(-1);
}`,
  },
});

export const f04 = spark({
  id: 'SPAR-A08-F04',
  title: 'Vue wrapper',
  expected:
    'v-model:activeIndex keeps a Vue ref and the chart in sync in both directions.',
  async setup({ element, doc, target }) {
    const [{ WarSparkline }, { createApp, h, ref }] = await Promise.all([
      import('@warlockcode/warui-vue'),
      import('vue'),
    ]);
    element.remove();
    const host = doc.createElement('div');
    target.append(host);
    const app = createApp({
      setup() {
        const active = ref(-1);
        return () =>
          h('div', null, [
            h(WarSparkline, {
              data: sample,
              size: 'lg',
              activeIndex: active.value,
              'onUpdate:activeIndex': (i: number) => (active.value = i),
            }),
            h(
              'button',
              {
                type: 'button',
                onClick: () =>
                  (active.value = (active.value + 1) % sample.length),
              },
              'Next point',
            ),
            h(
              'output',
              { 'aria-label': 'Vue state' },
              `activeIndex=${active.value}`,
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
import { ref } from 'vue';
import { WarSparkline } from '@warlockcode/warui-vue';
const active = ref(-1);
</script>

<template>
  <WarSparkline :data="[4, 9, 6, 12]" v-model:activeIndex="active" />
</template>`,
  },
});

export const f05 = spark({
  id: 'SPAR-A08-F05',
  title: 'Blazor component',
  expected:
    'This browser preview mirrors the Razor source: parameters feed the chart and the callback stores the point.',
  controls: [
    choice('source', 'Data source', 'sales', ['sales', 'visits']),
    choice('mode', 'Type', 'line', ['line', 'bar']),
  ],
  from: (v) => ({
    data: v.source === 'sales' ? sample : [8, 3, 9, 4, 7],
    type: v.mode,
  }),
  setup({ element, panel }) {
    const out = panel('Model');
    out.textContent = 'selected = none';
    element.addEventListener(
      'war-point-click',
      (e) =>
        (out.textContent = `selected = ${(e as CustomEvent<{ value: number }>).detail.value}`),
    );
  },
  sources: {
    blazor: `@using System.Text.Json
@using WarUI.Blazor.Generated

<WarSparkline Data="@data" OnPointClick="Select" />
<p>selected = @selected</p>

@code {
    private readonly JsonElement data = JsonSerializer.SerializeToElement(new[] { 12, 18, 14, 22 });
    private string selected = "none";

    private void Select(JsonElement detail) => selected = detail.GetProperty("value").ToString();
}`,
  },
});

const rowsByRecord: Record<string, Record<string, number>[]> = {
  Order: [
    { total: 12, items: 2 },
    { total: 18, items: 3 },
    { total: 14, items: 2 },
    { total: 27, items: 5 },
    { total: 24, items: 4 },
  ],
  Sensor: [
    { celsius: 21, humidity: 40 },
    { celsius: 23, humidity: 44 },
    { celsius: 22, humidity: 41 },
    { celsius: 26, humidity: 52 },
    { celsius: 25, humidity: 49 },
  ],
};

export const f06 = spark({
  id: 'SPAR-A08-F06',
  title: 'Typed API and definitions',
  expected:
    'The accessor is checked against the record type: a field that is not on it is reported as an error, as the compiler would, and the chart stays empty.',
  controls: [
    choice('record', 'Record type', 'Order', ['Order', 'Sensor']),
    choice('field', 'Accessor field', 'first', [
      'first',
      'second',
      'typo (not on the type)',
    ]),
  ],
  setup({ element, doc, target, values, log }) {
    const record = String(values.record);
    const rows = rowsByRecord[record]!;
    const keys = Object.keys(rows[0]!);
    const picked = String(values.field);
    const field =
      picked === 'first'
        ? keys[0]!
        : picked === 'second'
          ? keys[1]!
          : `${keys[0]}_typo`;
    const known = keys.includes(field);
    element.data = rows;
    element.valueGetter = (row: unknown) =>
      known ? (row as Record<string, number>)[field] : undefined;
    const view = doc.createElement('pre');
    view.setAttribute('data-typed', '');
    view.textContent = `interface ${record} { ${keys.map((k) => `${k}: number`).join('; ')} }\nspark.valueGetter = (row: ${record}) => row.${field};`;
    const problem = doc.createElement('output');
    problem.setAttribute('data-type-error', '');
    problem.textContent = known
      ? 'No type errors.'
      : `error TS2339: Property '${field}' does not exist on type '${record}'.`;
    target.append(view, problem);
    if (!known) log(problem.textContent);
  },
  code: 'interface Order { total: number; items: number }\nspark.data = rows;\nspark.valueGetter = (row: Order) => row.total; // row.totals would not compile',
});

export const f07 = spark({
  id: 'SPAR-A08-F07',
  title: 'Event mapping across frameworks',
  expected:
    'Click "Click point 3": plain DOM, React and Vue handlers log the same payload.',
  async setup({ element, doc, target, log, button }) {
    const [
      react,
      { createElement: h },
      { createRoot },
      vue,
      { createApp, h: vh },
    ] = await Promise.all([
      import('@warlockcode/warui-react'),
      import('react'),
      import('react-dom/client'),
      import('@warlockcode/warui-vue'),
      import('vue'),
    ]);
    const report = (name: string) => (e: Event) =>
      log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    element.addEventListener('war-point-click', report('DOM war-point-click'));
    const reactHost = doc.createElement('div');
    const vueHost = doc.createElement('div');
    target.append(reactHost, vueHost);
    const root = createRoot(reactHost);
    root.render(
      h(react.WarSparkline, {
        data: sample,
        onPointClick: report('React onPointClick'),
      }),
    );
    const app = createApp({
      render: () =>
        vh(vue.WarSparkline, {
          data: sample,
          onPointClick: report('Vue @point-click'),
        }),
    });
    app.mount(vueHost);
    cleanupOnRemoval(target, () => {
      root.unmount();
      app.unmount();
    });
    button('Click point 3', () => {
      for (const chart of target.querySelectorAll<WarSparkline>(
        'war-sparkline',
      )) {
        chart.setActive(2);
        chart.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      }
    });
  },
});

const products = [
  { name: 'Lamp', history: [4, 6, 5, 9, 12] },
  { name: 'Desk', history: [14, 12, 11, 8, 6] },
  { name: 'Chair', history: [7, 8, 7, 8, 9] },
];

export const f08 = spark({
  id: 'SPAR-A08-F08',
  title: 'Table and data grid cells',
  expected:
    'Each row has its own chart from a value getter; sorting by trend reorders the rows.',
  controls: [choice('rows', 'Rows', '12', ['3', '12', '100'])],
  setup({ element, add, doc, target, values, button }) {
    element.remove();
    const rows = Array.from({ length: Number(values.rows) }, (_, i) => {
      const base = products[i % 3]!;
      return {
        name: `${base.name} ${i + 1}`,
        history: base.history.map((v) => v + (i % 5)),
      };
    });
    const table = doc.createElement('table');
    const body = table.createTBody();
    const delta = (r: { history: number[] }) =>
      r.history.at(-1)! - r.history[0]!;
    const draw = () => {
      body.replaceChildren();
      for (const row of rows) {
        const tr = body.insertRow();
        tr.insertCell().textContent = row.name;
        add(
          {
            data: row,
            valueGetter: (r: { history: number[] }) => r.history,
            size: 'sm',
            compact: true,
            label: `${row.name} trend`,
            decorative: false,
          },
          tr.insertCell(),
        );
        tr.insertCell().textContent = String(delta(row));
      }
    };
    draw();
    target.append(table);
    button('Sort by trend', () => {
      rows.sort((a, b) => delta(b) - delta(a));
      draw();
    });
  },
});

export const f09 = spark({
  id: 'SPAR-A08-F09',
  title: 'Server rendering and static SVG',
  expected:
    'The left chart is a plain SVG string from sparklineToSVG (no scripts); hydrating puts the element in the same box.',
  controls: [check('hydrate', 'Hydrate', true)],
  setup({ element, add, doc, target, values, panel }) {
    element.remove();
    const server = doc.createElement('div');
    server.style.cssText = 'inline-size:8rem;block-size:2rem';
    server.innerHTML = sparklineToSVG(sample, {
      width: 128,
      height: 32,
      label: 'Static trend',
    });
    const client = doc.createElement('div');
    client.style.cssText = server.style.cssText;
    client.innerHTML = server.innerHTML;
    target.append(server, client);
    const before = client.getBoundingClientRect();
    if (values.hydrate) {
      client.replaceChildren();
      add({ data: sample, size: 'md' }, client);
    }
    const after = client.getBoundingClientRect();
    panel('Layout').textContent =
      `box before ${before.width}x${before.height}, after ${after.width}x${after.height}`;
  },
  sources: {
    html: "import { sparklineToSVG } from '@warlockcode/warui';\nconst markup = sparklineToSVG([12, 18, 14], { label: 'Static trend' }); // runs on the server",
  },
});

export const f10 = spark({
  id: 'SPAR-A08-F10',
  title: 'Templates and slots in each framework',
  expected:
    'Hover either chart: the same render function writes the tooltip in plain DOM and Vue; the slot adds a note.',
  controls: [check('template', 'Custom template', true)],
  from: (v) => ({
    renderLabel: v.template
      ? (p: { index: number; value: number }) =>
          `#${p.index + 1}: ${p.value} units`
      : undefined,
  }),
  async setup({ element, doc, target, values }) {
    const [{ WarSparkline }, { createApp, h }] = await Promise.all([
      import('@warlockcode/warui-vue'),
      import('vue'),
    ]);
    const note = () => (values.template ? ' (live)' : '');
    const span = doc.createElement('span');
    span.slot = 'tooltip';
    span.textContent = note();
    element.append(span);
    const host = doc.createElement('div');
    target.append(host);
    const app = createApp({
      render: () =>
        h(
          WarSparkline,
          { data: sample, size: 'lg', renderLabel: element.renderLabel },
          { tooltip: note },
        ),
    });
    app.mount(host);
    cleanupOnRemoval(target, () => app.unmount());
  },
});

export const f11 = spark({
  id: 'SPAR-A08-F11',
  title: 'Reactive data sources',
  expected:
    'The chart follows the chosen source; removing it unsubscribes, and source errors are shown.',
  controls: [
    choice('kind', 'Source', 'function', [
      'function',
      'observable',
      'async iterable',
      'failing',
    ]),
  ],
  setup({ element, values, button, panel, doc }) {
    const out = panel('Subscription');
    const view = doc.defaultView!;
    let tick = 0;
    const value = () => Math.round(20 + Math.sin(tick++ / 2) * 10);
    const start = (push: (v: unknown) => void) => {
      out.textContent = 'subscribed';
      const timer = view.setInterval(() => push(value()), 400);
      return () => {
        view.clearInterval(timer);
        out.textContent = 'unsubscribed';
      };
    };
    element.data = [20];
    element.streaming = true;
    element.windowSize = 20;
    const kind = values.kind;
    element.dataSource =
      kind === 'function'
        ? start
        : kind === 'observable'
          ? {
              subscribe: (o: unknown) =>
                start((o as { next(v: unknown): void }).next),
            }
          : kind === 'failing'
            ? (_: unknown, fail: (e: Error) => void) => {
                fail(new Error('Feed offline'));
                return () => {};
              }
            : (async function* () {
                while (element.isConnected) {
                  await new Promise((r) => view.setTimeout(r, 400));
                  yield value();
                }
              })();
    button('Remove chart', () => element.remove());
  },
});
