import type { MatrixProcedure, StepTarget } from './screen-reader-matrix.js';
import { createNode } from './screen-reader-matrix-dom.js';

const SELECTORS: Record<StepTarget, string> = {
  pages: '.pages',
  page: '.page-frame',
  text: '.page-text',
  status: '.visually-hidden[role="status"]',
  button: '.bar button',
};

export interface GuidedViewer extends HTMLElement {
  load(source: unknown): Promise<unknown>;
}

/** The text a part of the viewer gives to assistive technology, for comparison. */
export function getExposedText(part: Element | null): string {
  if (!part) return 'nothing: the viewer has no such part';
  if (part.closest('[aria-hidden="true"]'))
    return 'nothing: the part is hidden from assistive technology';
  return (
    part.getAttribute('aria-label') ?? part.textContent.trim().slice(0, 80)
  );
}

/** Runs the steps of one procedure on the live viewer, one button press each. */
export function createGuidedRunner(
  viewer: GuidedViewer,
  openSample: () => Promise<unknown>,
) {
  const doc = viewer.ownerDocument;
  const log = createNode(doc, 'ol', { 'data-role': 'script-log' });
  const next = createNode(doc, 'button', { type: 'button' }, 'Next step');
  next.hidden = true;
  let procedure: MatrixProcedure | undefined;
  let at = 0;
  let marked: HTMLElement | null = null;
  let heard: string[] = [];
  const watcher = new MutationObserver(() => {
    const text = getExposedText(
      viewer.shadowRoot?.querySelector(SELECTORS.status) ?? null,
    );
    if (text && heard.at(-1) !== text) heard.push(text);
  });

  const clear = () => {
    marked?.style.removeProperty('outline');
    marked = null;
  };
  const run = async () => {
    const step = procedure?.steps[at];
    if (!step) return;
    clear();
    heard = [];
    // A new load would replace the part to outline, so only the load state asks for one.
    if (
      step.target === 'status' ||
      !viewer.shadowRoot?.querySelector(SELECTORS.text)
    )
      await openSample();
    const part = step.target
      ? (viewer.shadowRoot?.querySelector<HTMLElement>(
          SELECTORS[step.target],
        ) ?? null)
      : null;
    if (part && step.target !== 'status') {
      marked = part;
      part.style.outline = '3px solid var(--war-color-primary, Highlight)';
      if (!part.matches('button')) part.tabIndex = -1;
      part.focus();
    }
    const said =
      step.target === 'status' ? heard.join(' / ') : getExposedText(part);
    at += 1;
    next.hidden = at >= (procedure?.steps.length ?? 0);
    log.append(
      createNode(
        doc,
        'li',
        {},
        `${step.action} Expected: ${step.expected} Exposed by the viewer: ${said}`,
      ),
    );
  };
  next.addEventListener('click', () => void run());
  return {
    element: createNode(doc, 'div', {}, log, next),
    async start(chosen: MatrixProcedure) {
      procedure = chosen;
      at = 0;
      log.replaceChildren();
      watcher.disconnect();
      if (viewer.shadowRoot)
        watcher.observe(viewer.shadowRoot, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      await run();
    },
  };
}
