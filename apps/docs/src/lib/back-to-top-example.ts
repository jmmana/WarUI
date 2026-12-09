import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-back-to-top',
  names: {
    html: 'war-back-to-top',
    react: 'WarBackToTop',
    angular: 'war-back-to-top-angular',
    vue: 'WarBackToTop',
    blazor: 'WarBackToTop',
  },
});

export { check, choice };
export const backToTopSource = source;
export const backToTopExample = example;
export const backToTop = create;

export interface BackToTopDemo {
  root: HTMLElement;
  panel: HTMLElement;
  button: BackToTopDemoButton;
  status: HTMLElement;
  /** Mirrors `war-scroll-end`. */
  result: HTMLElement;
}

export type BackToTopDemoButton = HTMLElement & {
  showLabel: boolean;
  show(): void;
  hide(): void;
  focus(options?: FocusOptions): void;
  notifyRouteChange(): void;
  setExporting(exporting: boolean): void;
  announce(message: string): void;
  describe(): string;
  describeChanges(): string;
  nextSection(): boolean;
  previousSection(): boolean;
  scrollToTop(): Promise<unknown>;
};

/** A plain button below the demo that runs `action`. */
export function actionButton(
  doc: Document,
  label: string,
  action: () => void,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', action);
  return button;
}

/**
 * A scrollable panel with a back-to-top button tracking it, plus a status line
 * that mirrors `war-visibility-change`. The button is positioned inside the panel frame.
 */
export function backToTopDemo(
  doc: Document,
  attributes: readonly Attribute[] = [],
  paragraphs = 24,
): BackToTopDemo {
  const root = doc.createElement('div');
  const frame = doc.createElement('div');
  frame.style.cssText = 'position:relative;block-size:14rem;';
  const panel = doc.createElement('div');
  panel.tabIndex = 0;
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Scrollable content');
  panel.style.cssText =
    'block-size:100%;overflow:auto;border:1px solid currentColor;padding:0.5rem;';
  for (let i = 1; i <= paragraphs; i++) {
    const p = doc.createElement('p');
    p.textContent = `Paragraph ${i}. Scroll this panel to see the button react.`;
    panel.append(p);
  }
  const button = backToTop(doc, '', attributes) as BackToTopDemoButton;
  button.style.position = 'absolute';
  (button as HTMLElement & { container: Element }).container = panel;
  const status = doc.createElement('p');
  status.setAttribute('role', 'status');
  button.addEventListener('war-visibility-change', (event) => {
    const { visible, reason, position } = (
      event as CustomEvent<{
        visible: boolean;
        reason: string;
        position: number;
      }>
    ).detail;
    status.textContent = `${visible ? 'Shown' : 'Hidden'} (${reason}) at ${Math.round(position)}px`;
  });
  const result = doc.createElement('p');
  result.setAttribute('role', 'status');
  button.addEventListener('war-scroll-end', (event) => {
    const { status: outcome, top } = (
      event as CustomEvent<{ status: string; top: number }>
    ).detail;
    result.textContent = `Scroll ${outcome} at ${Math.round(top)}px`;
  });
  frame.append(panel, button);
  root.append(frame, status, result);
  return { root, panel, button, status, result };
}

export function backToTopDesignExample(spec: {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls: readonly Control[];
  attributes:
    | readonly Attribute[]
    | ((
        values: Readonly<Record<string, string | boolean | number>>,
      ) => readonly Attribute[]);
  source: readonly Attribute[];
  configure?: (
    demo: BackToTopDemo,
    values: Readonly<Record<string, string | boolean | number>>,
    target: HTMLElement,
  ) => void;
  api?: readonly {
    kind: string;
    name: string;
    type?: string;
    description: string;
  }[];
}) {
  return backToTopExample(
    {
      featureId: spec.featureId,
      title: spec.title,
      description: spec.description,
      expectedBehavior: spec.expectedBehavior,
      controls: spec.controls,
      api: spec.api,
      render(target, values) {
        const attributes =
          typeof spec.attributes === 'function'
            ? spec.attributes(values)
            : spec.attributes;
        const demo = backToTopDemo(target.ownerDocument, [
          ['threshold', '40'],
          ...attributes,
        ]);
        demo.button.setAttribute('visible', 'true');
        spec.configure?.(demo, values, target);
        target.append(demo.root);
      },
    },
    (frame) =>
      backToTopSource(frame, '', [['threshold', '40'], ...spec.source]),
  );
}
