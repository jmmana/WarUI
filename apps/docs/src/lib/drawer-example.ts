import { defineElementExample, type Attribute } from './element-example.js';
import type { Control, Example } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-drawer',
  names: {
    html: 'war-drawer',
    react: 'WarDrawer',
    angular: 'war-drawer-angular',
    vue: 'WarDrawer',
    blazor: 'WarDrawer',
  },
});

type Drawer = HTMLElementTagNameMap['war-drawer'];
export type DrawerLog = (line: string) => void;

export interface DrawerDemo {
  id: string;
  title: string;
  description: string;
  expected: string;
  attributes?: readonly Attribute[];
  controls?: readonly Control[];
  /** Extra buttons next to "Open drawer". */
  actions?: readonly (readonly [
    string,
    (drawer: Drawer, log: DrawerLog) => unknown,
  ])[];
  /** Extra buttons inside the drawer. */
  inside?: DrawerDemo['actions'];
  setup?: (drawer: Drawer, log: DrawerLog) => void;
}

const EVENTS = [
  'war-before-open',
  'war-before-close',
  'war-open-change',
  'war-after-open',
  'war-after-close',
  'war-state-change',
  'war-backdrop-click',
  'war-size-change',
  'war-content-ready',
  'war-content-destroyed',
  'war-resize',
  'war-snap-change',
  'war-mode-change',
  'war-swipe-start',
  'war-swipe-end',
  'war-swipe-cancel',
  'war-scroll-end',
  'war-hydrated',
  'war-settle',
  'war-content-loaded',
  'war-content-error',
];

export function drawerDemo(demo: DrawerDemo): Example {
  const attributes = demo.attributes ?? [];
  return example(
    {
      featureId: demo.id,
      title: demo.title,
      description: demo.description,
      expectedBehavior: demo.expected,
      controls: demo.controls ?? [],
      render(target, values) {
        const doc = target.ownerDocument;
        const output = doc.createElement('pre');
        output.setAttribute('role', 'log');
        output.setAttribute('aria-label', 'Event log');
        output.style.cssText = 'max-block-size:10rem;overflow:auto';
        const log: DrawerLog = (line) => {
          output.textContent += `${line}\n`;
        };
        const drawer = doc.createElement('war-drawer');
        drawer.label = demo.title;
        for (const [name, value] of attributes)
          drawer.setAttribute(name, value === true ? '' : value);
        // A control is named after the attribute it sets.
        for (const [name, value] of Object.entries(values)) {
          if (value === true) drawer.setAttribute(name, '');
          else if (value !== false && value !== '')
            drawer.setAttribute(name, String(value));
        }
        for (const type of EVENTS)
          drawer.addEventListener(type, (event) => {
            const detail = { ...(event as CustomEvent).detail };
            delete detail.originalEvent;
            log(`${type.slice(4)} ${JSON.stringify(detail)}`);
          });
        const button = (
          label: string,
          run: (drawer: Drawer, log: DrawerLog) => unknown,
        ) => {
          const element = doc.createElement('button');
          element.type = 'button';
          element.textContent = label;
          element.addEventListener('click', () => void run(drawer, log));
          return element;
        };
        const heading = doc.createElement('h3');
        heading.slot = 'header';
        heading.textContent = demo.title;
        const text = doc.createElement('p');
        text.textContent = demo.expected;
        const field = doc.createElement('input');
        field.setAttribute('aria-label', 'Note');
        drawer.append(
          ...(drawer.hasAttribute('heading') ? [] : [heading]),
          text,
          field,
          ...(demo.inside ?? []).map(([label, run]) => button(label, run)),
        );
        demo.setup?.(drawer, log);
        const bar = doc.createElement('div');
        bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.5rem';
        if (drawer.mode !== 'permanent')
          bar.append(button('Open drawer', (d) => d.show()));
        bar.append(
          ...(demo.actions ?? []).map(([label, run]) => button(label, run)),
        );
        const stage = doc.createElement('div');
        stage.style.cssText =
          'position:relative;display:flex;min-block-size:20rem;overflow:hidden';
        const page = doc.createElement('div');
        page.style.cssText = 'flex:1;min-inline-size:0;padding:1rem';
        page.append(bar, output);
        stage.append(page, drawer);
        target.append(stage);
      },
    },
    (frame) => source(frame, '<h3 slot="header">Filters</h3>', attributes),
  );
}
