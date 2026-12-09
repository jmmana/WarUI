import manifestUrl from '@warlockcode/warui/custom-elements.json?url';
import { WarUIConfig } from '@warlockcode/warui/components/result-page/war-result-page';
import { check, choice, part, resultDemo } from './result-page-example.js';
import { cleanupOnRemoval } from './empty-state-framework-example.js';

const entry = '@warlockcode/warui/components/result-page/war-result-page';
const output = (doc: Document, label: string) => {
  const node = doc.createElement('output');
  node.setAttribute('aria-label', label);
  return node;
};

export const f01 = resultDemo({
  id: 'RESU-A08-F01',
  title: 'Plain custom element and your own tag',
  expected:
    'No framework is needed; the same class also registers as acme-result-page.',
  props: { preset: 'empty' },
  async setup({ doc, target, button }) {
    const { WarResultPage } =
      await import('@warlockcode/warui/components/result-page/war-result-page');
    button('Register acme-result-page', () => {
      const registry = doc.defaultView!.customElements;
      if (!registry.get('acme-result-page'))
        registry.define('acme-result-page', class extends WarResultPage {});
      const page = doc.createElement('acme-result-page');
      page.setAttribute('preset', 'offline');
      target.append(page);
    });
  },
  sources: {
    html: `<war-result-page preset="empty"></war-result-page>
<script type="module">
  import { WarResultPage } from '${entry}';
  customElements.define('acme-result-page', class extends WarResultPage {});
</script>`,
  },
});

export const f02 = resultDemo({
  id: 'RESU-A08-F02',
  title: 'React wrapper',
  expected:
    'Retry runs a React handler that updates state, and the props follow it.',
  props: { heading: 'The React tree is mounted below' },
  async setup({ doc, target }) {
    const [{ WarResultPage }, { createElement: h, useState }, { createRoot }] =
      await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
    const host = doc.createElement('div');
    target.append(host);
    const root = createRoot(host);
    cleanupOnRemoval(target, () => root.unmount());
    function Demo() {
      const [tries, setTries] = useState(0);
      return h(
        'div',
        null,
        h(WarResultPage, {
          status: tries > 1 ? 'success' : 'error',
          heading: tries > 1 ? 'Loaded' : 'Load failed',
          actions: [{ id: 'retry', label: 'Retry' }],
          onAction: () => setTries((n) => n + 1),
        }),
        h('output', { 'aria-label': 'React state' }, `retries: ${tries}`),
      );
    }
    root.render(h(Demo));
  },
  sources: {
    react: `import '${entry}';
import { WarResultPage } from '@warlockcode/warui-react';
import { useState } from 'react';

export function Example() {
  const [tries, setTries] = useState(0);
  return <WarResultPage status={tries > 1 ? 'success' : 'error'}
    heading={tries > 1 ? 'Loaded' : 'Load failed'}
    actions={[{ id: 'retry', label: 'Retry' }]}
    onAction={() => setTries((n) => n + 1)} />;
}`,
  },
});

export const f03 = resultDemo({
  id: 'RESU-A08-F03',
  title: 'Angular standalone wrapper',
  expected: 'The action updates an Angular signal bound to the title.',
  props: { heading: 'The Angular app is mounted below' },
  async setup({ doc, target }) {
    await import('@angular/compiler');
    const [{ WarResultPage }, { Component, signal }, { createApplication }] =
      await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
    class Demo {
      readonly title = signal('Waiting for approval');
      readonly actions = [{ id: 'approve', label: 'Approve' }];
    }
    Component({
      selector: 'result-page-angular-demo',
      standalone: true,
      imports: [WarResultPage],
      template: `<war-result-page-angular [heading]="title()" [actions]="actions"
        (action)="title.set('Approved')" />
        <output aria-label="Angular state">{{ title() }}</output>`,
    })(Demo);
    const host = doc.createElement('result-page-angular-demo');
    target.append(host);
    const app = await createApplication();
    app.bootstrap(Demo, host);
    cleanupOnRemoval(target, () => app.destroy());
  },
  sources: {
    angular: `import '${entry}';
import { Component, signal } from '@angular/core';
import { WarResultPage } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarResultPage],
  template: \`<war-result-page-angular [heading]="title()" [actions]="actions"
    (action)="title.set('Approved')" />\`,
})
export class Example {
  readonly title = signal('Waiting for approval');
  readonly actions = [{ id: 'approve', label: 'Approve' }];
}`,
  },
});

export const f04 = resultDemo({
  id: 'RESU-A08-F04',
  title: 'Vue component',
  expected: 'The action updates a Vue ref and the slot renders Vue content.',
  props: { heading: 'The Vue app is mounted below' },
  async setup({ doc, target }) {
    const [{ WarResultPage }, { createApp, h, ref }] = await Promise.all([
      import('@warlockcode/warui-vue'),
      import('vue'),
    ]);
    const host = doc.createElement('div');
    target.append(host);
    const app = createApp({
      setup() {
        const done = ref(0);
        return () =>
          h(
            WarResultPage,
            {
              status: 'success',
              heading: `Tasks completed: ${done.value}`,
              actions: [{ id: 'add', label: 'Complete one' }],
              onAction: () => done.value++,
            },
            { extra: () => h('small', 'Rendered by the Vue extra slot') },
          );
      },
    });
    app.mount(host);
    cleanupOnRemoval(target, () => app.unmount());
  },
  sources: {
    vue: `<script setup lang="ts">
import '${entry}';
import { WarResultPage } from '@warlockcode/warui-vue';
import { ref } from 'vue';
const done = ref(0);
</script>
<template>
  <WarResultPage status="success" :heading="\`Tasks completed: \${done}\`"
    :actions="[{ id: 'add', label: 'Complete one' }]" @action="done++">
    <template #extra><small>Extra slot</small></template>
  </WarResultPage>
</template>`,
  },
});

export const f05 = resultDemo({
  id: 'RESU-A08-F05',
  title: 'Blazor parameters and callbacks',
  expected:
    'The browser preview mirrors the Razor source below: the action changes the bound heading.',
  props: {
    heading: 'Waiting',
    actions: [{ id: 'go', label: 'Finish' }],
  },
  setup({ element, doc, target }) {
    const model = output(doc, 'Model title');
    model.textContent = element.heading;
    target.append(model);
    element.addEventListener('war-action', () => {
      element.heading = 'Finished';
      model.textContent = element.heading;
    });
  },
  sources: {
    blazor: `@using System.Text.Json
@using WarUI.Blazor.Generated

<WarResultPage Heading="@heading" Actions="@actions" OnAction="Finish">
    <ExtraContent><small>Extra slot</small></ExtraContent>
</WarResultPage>

@code {
    private string heading = "Waiting";
    private readonly JsonElement actions =
        JsonSerializer.SerializeToElement(new[] { new { id = "go", label = "Finish" } });

    private void Finish(JsonElement detail) => heading = "Finished";
}`,
  },
});

export const f06 = resultDemo({
  id: 'RESU-A08-F06',
  title: 'Server rendering and hydration',
  expected:
    'React renders the bare tag to a string on the "server" and hydrates it with zero mismatch errors; the wrapper applies the props on the client, so reserve a min-height to avoid a jump.',
  props: { heading: 'Hydration runs below' },
  async setup({ doc, target, log }) {
    const [{ WarResultPage }, { createElement: h }, server, client] =
      await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/server'),
        import('react-dom/client'),
      ]);
    const tree = h(WarResultPage, { status: 'success', heading: 'From SSR' });
    const host = doc.createElement('div');
    host.innerHTML = server.renderToString(tree);
    log(`server markup: ${host.innerHTML}`);
    target.append(host);
    let errors = 0;
    const root = client.hydrateRoot(host, tree, {
      onRecoverableError: () => errors++,
    });
    cleanupOnRemoval(target, () => root.unmount());
    await new Promise((resolve) => setTimeout(resolve, 100));
    log(`hydration mismatch errors: ${errors}`);
    const page = host.querySelector('war-result-page')!;
    log(
      `after hydration: ${page.shadowRoot?.querySelector('.heading')?.textContent?.trim()}`,
    );
  },
  sources: {
    html: '<style>war-result-page:not(:defined){display:block;min-block-size:16rem}</style>\n<war-result-page status="success" heading="From SSR"></war-result-page>',
  },
});

export const f07 = resultDemo({
  id: 'RESU-A08-F07',
  title: 'Global WarUIConfig defaults',
  expected:
    'Setting a global locale and density updates every mounted result without a local value.',
  props: { preset: '403' },
  setup({ target, button }) {
    button('Global: Spanish, compact', () =>
      WarUIConfig.set({ locale: 'es', density: 'compact' }),
    );
    button('Global: reset', () => WarUIConfig.reset());
    cleanupOnRemoval(target, () => WarUIConfig.reset());
  },
  sources: {
    html: "import { WarUIConfig } from '@warlockcode/warui/components/result-page/war-result-page';\nWarUIConfig.set({ locale: 'es', density: 'compact' });",
  },
});

export const f08 = resultDemo({
  id: 'RESU-A08-F08',
  title: 'Strict Content Security Policy',
  expected:
    "Moved into a frame with style-src 'self' and script-src 'self', the themed result reports zero CSP violations.",
  props: {
    status: 'success',
    heading: 'Runs under a strict CSP',
    theme: 'dark',
    gap: '1rem',
  },
  setup({ element, doc, target, button, log }) {
    button('Move into a CSP frame', async () => {
      const iframe = doc.createElement('iframe');
      iframe.title = 'Strict CSP frame';
      iframe.style.cssText = 'inline-size:100%;block-size:18rem';
      iframe.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self'; script-src 'self'">`;
      const loaded = new Promise((resolve) => (iframe.onload = resolve));
      target.append(iframe);
      await loaded;
      const frame = iframe.contentDocument!;
      let violations = 0;
      frame.addEventListener('securitypolicyviolation', () => violations++);
      frame.body.append(frame.adoptNode(element));
      element.gap = '2rem';
      await element.updateComplete;
      setTimeout(
        () =>
          log(
            `violations: ${violations}; gap applied: ${part(element, 'base').style.getPropertyValue('--war-resu-gap')}`,
          ),
        100,
      );
    });
  },
});

export const f09 = resultDemo({
  id: 'RESU-A08-F09',
  title: 'Types and Custom Elements Manifest',
  expected:
    'The shipped custom-elements.json lists the attributes and events of war-result-page.',
  props: { preset: 'empty' },
  async setup({ log }) {
    const manifest = (await (await fetch(manifestUrl)).json()) as {
      modules: {
        declarations?: {
          tagName?: string;
          attributes?: { name: string }[];
          events?: { name: string }[];
        }[];
      }[];
    };
    const found = manifest.modules
      .flatMap((module) => module.declarations ?? [])
      .find((item) => item.tagName === 'war-result-page');
    log(`attributes: ${found?.attributes?.map((a) => a.name).join(', ')}`);
    log(`events: ${found?.events?.map((e) => e.name).join(', ')}`);
  },
  sources: {
    html: "import manifest from '@warlockcode/warui/custom-elements.json';\nimport type { WarResultPage, WarResultPageAction } from '@warlockcode/warui';",
  },
});

export const f11 = resultDemo({
  id: 'RESU-A08-F11',
  title: 'Popup windows and iframes',
  expected:
    'Moved into an iframe document, the element keeps its styles and actions still fire.',
  props: {
    status: 'warning',
    heading: 'Move me to a frame',
    variant: 'card',
    actions: [{ id: 'ok', label: 'OK' }],
  },
  setup({ element, doc, target, button, log }) {
    button('Move into iframe', () => {
      const iframe = doc.createElement('iframe');
      iframe.title = 'Second document';
      iframe.style.cssText = 'inline-size:100%;block-size:20rem';
      target.append(iframe);
      const frame = iframe.contentDocument!;
      frame.body.append(frame.adoptNode(element));
      log(
        `display of base: ${iframe.contentWindow!.getComputedStyle(part(element, 'base')).display}`,
      );
    });
  },
});

export const f12 = resultDemo({
  id: 'RESU-A08-F12',
  title: 'Safe inside a form',
  expected:
    'Actions, copy and details buttons never submit the surrounding form.',
  props: {
    heading: 'Inside a form',
    code: 'F-1',
    copyableCode: true,
    details: 'x',
    actions: [{ label: 'Action' }],
  },
  controls: [
    check('count', 'Count submits', true),
    choice('method', 'Form method', 'post', ['post', 'dialog']),
  ],
  setup({ element, doc, log }) {
    const form = doc.createElement('form');
    element.replaceWith(form);
    form.append(element);
    let submits = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      log(`submits: ${++submits}`);
    });
    element.addEventListener('war-action', () => log(`submits: ${submits}`));
  },
});
