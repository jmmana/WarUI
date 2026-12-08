import type { Framework } from './examples.js';
import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-fab',
  names: {
    html: 'war-fab',
    react: 'WarFab',
    angular: 'war-fab-angular',
    vue: 'WarFab',
    blazor: 'WarFab',
  },
});

export { check, choice };
export const fabSource = source;
export const fabExample = example;
/** Creates a `war-fab`; the text content is the slotted custom content (empty for icon FABs). */
export const fab = create;

export type DialAction = Readonly<Record<string, unknown>>;

/** Actions shared by the speed dial demos. */
export const demoActions: readonly DialAction[] = [
  { id: 'mail', label: 'Mail', icon: '✉' },
  { id: 'chat', label: 'Chat', icon: '☺' },
  { id: 'call', label: 'Call', icon: '☎' },
];

/** Mounts a bottom-centred FAB with `actions` in a frame that leaves room to expand. */
export function mountDial(
  target: HTMLElement,
  attributes: readonly Attribute[],
  actions: readonly DialAction[] = demoActions,
): HTMLElement {
  const frame = target.ownerDocument.createElement('div');
  frame.style.cssText =
    'display:flex;justify-content:center;align-items:center;min-block-size:340px;';
  const element = create(target.ownerDocument, '', [
    ['icon', '+'],
    ['label', 'Compose'],
    ...attributes,
  ]);
  Object.assign(element, { actions });
  frame.append(element);
  target.append(frame);
  return element;
}

/** Per-framework source of a speed dial: the element plus how `actions` is bound. */
export function dialSource(
  frame: Framework,
  attributes: readonly Attribute[],
  actions: readonly DialAction[] = demoActions,
): string {
  const json = JSON.stringify(actions);
  const all: Attribute[] = [['icon', '+'], ['label', 'Compose'], ...attributes];
  const tag = fabSource(frame, '', all);
  const bound: Record<Framework, string> = {
    html: `${tag}\n<script>\n  document.querySelector('war-fab').actions = ${json};\n</script>`,
    react: tag.replace(/^<(\w+)/, `<$1 actions={${json}}`),
    angular: tag.replace(/^<([\w-]+)/, '<$1 [actions]="actions"'),
    vue: tag.replace(/^<(\w+)/, '<$1 :actions="actions"'),
    blazor: tag.replace(/^<(\w+)/, '<$1 Actions="actions"'),
  };
  return bound[frame];
}

let stageCount = 0;

/** Mounts a bordered, positioned stage so placement demos stay inside the preview. */
export function mountStage(
  target: HTMLElement,
  attributes: readonly Attribute[],
  options: {
    scroller?: boolean;
    style?: string;
    extra?: (stage: HTMLElement) => void;
    fabs?: readonly (readonly Attribute[])[];
  } = {},
): { stage: HTMLElement; elements: HTMLElement[] } {
  const doc = target.ownerDocument;
  const stage = doc.createElement('div');
  stage.style.cssText = `position:relative;isolation:isolate;block-size:280px;overflow:hidden;border:1px dashed currentColor;${options.style ?? ''}`;
  const base: Attribute[] = [
    ['icon', '+'],
    ['label', 'Create'],
  ];
  const anchored: Attribute[] = [['mode', 'anchored']];
  let selector: Attribute[] = [];
  if (options.scroller) {
    const id = `war-fab-scroller-${++stageCount}`;
    const scroller = doc.createElement('div');
    scroller.id = id;
    scroller.style.cssText = 'block-size:100%;overflow:auto;padding:12px;';
    for (let line = 1; line <= 30; line++) {
      const row = doc.createElement('p');
      row.textContent = `Scroll the page content, line ${line}`;
      scroller.append(row);
    }
    stage.append(scroller);
    selector = [['scroll-target', `#${id}`]];
  }
  options.extra?.(stage);
  const sets = options.fabs ?? [[]];
  const elements = sets.map((own) =>
    create(doc, '', [...base, ...anchored, ...selector, ...attributes, ...own]),
  );
  stage.append(...elements);
  target.append(stage);
  return { stage, elements };
}

/** Per-framework source of a placed FAB (the demo stage itself is not part of the source). */
export function placedSource(
  frame: Framework,
  attributes: readonly Attribute[],
): string {
  return fabSource(frame, '', [
    ['icon', '+'],
    ['label', 'Create'],
    ...attributes,
  ]);
}
