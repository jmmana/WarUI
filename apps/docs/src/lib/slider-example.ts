import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-slider',
  names: {
    html: 'war-slider',
    react: 'WarSlider',
    angular: 'war-slider-angular',
    vue: 'WarSlider',
    blazor: 'WarSlider',
  },
});

export { check, choice };
export const sliderSource = source;
export const sliderExample = example;
export const slider = create;

/** Vertical stack container for slider demos. */
export function stack(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = 'var(--war-space-sm)';
  box.style.maxInlineSize = '24rem';
  box.style.inlineSize = '100%';
  box.append(...children);
  return box;
}

/** Horizontal button/control row for slider demos. */
export function row(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexWrap = 'wrap';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-sm)';
  box.append(...children);
  return box;
}

/** Small live readout line under a demo. */
export function readout(doc: Document, text = ''): HTMLElement {
  const line = doc.createElement('output');
  line.setAttribute('aria-live', 'polite');
  line.style.display = 'block';
  line.style.fontSize = 'var(--war-font-size-sm)';
  line.style.overflowWrap = 'anywhere';
  line.textContent = text;
  return line;
}

/** Appends a live event log for the given custom event names. */
export function logEvents(
  target: HTMLElement,
  element: HTMLElement,
  names: readonly string[],
): HTMLElement {
  const log = readout(target.ownerDocument, 'Events: none yet');
  for (const name of names) {
    element.addEventListener(name, (event) => {
      const detail = JSON.stringify((event as CustomEvent).detail);
      log.textContent = `${name}: ${detail}`;
    });
  }
  target.append(log);
  return log;
}

/** Simple action button used inside interactive demos. */
export function actionButton(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  return btn;
}
