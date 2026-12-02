import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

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
  button: HTMLElement;
  status: HTMLElement;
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
  const button = backToTop(doc, '', attributes);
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
  frame.append(panel, button);
  root.append(frame, status);
  return { root, panel, button, status };
}
