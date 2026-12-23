import type { WarImageViewer } from '../war-image-viewer.js';

/** Helper for tests: create viewer. */
export const createViewer = async (
  props: Record<string, unknown> = {},
): Promise<WarImageViewer> => {
  const viewer = document.createElement('war-image-viewer');
  viewer.items = [
    { src: 'a.png', alt: 'Alpha', caption: 'First' },
    { src: 'b.png', alt: 'Beta' },
    { src: 'c.png', alt: 'Gamma' },
  ];
  Object.assign(viewer, props);
  document.body.append(viewer);
  await viewer.updateComplete;
  return viewer;
};

/** Helper for tests: get stage. */
export const getStage = (v: WarImageViewer): HTMLElement =>
  v.shadowRoot!.querySelector('.stage') as HTMLElement;

/** Helper for tests: emit key. */
export const emitKey = (
  v: WarImageViewer,
  k: string,
  init: KeyboardEventInit = {},
): void => {
  getStage(v).dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
};

/** Helper for tests: emit pointer. */
export function emitPointer(
  target: Element,
  type: string,
  x: number,
  y: number,
  id = 1,
): void {
  const event = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });
  Object.defineProperty(event, 'pointerId', { value: id });
  target.dispatchEvent(event);
}
