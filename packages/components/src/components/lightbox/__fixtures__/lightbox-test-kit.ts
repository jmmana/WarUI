import type { WarLightbox } from '../war-lightbox.js';

/** Helper for tests: create lightbox. */
export async function createLightbox(
  attributes: Record<string, string> = {},
): Promise<WarLightbox> {
  const element = document.createElement('war-lightbox') as WarLightbox;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  element.items = [
    { src: '/a.png', title: 'A', alt: 'Alpha' },
    { src: '/b.png', title: 'B', alt: 'Beta' },
    { src: '/c.png', title: 'C', alt: 'Gamma' },
  ];
  document.body.append(element);
  await element.updateComplete;
  return element;
}

/** Helper for tests: get dialog. */
export const getDialog = (element: WarLightbox): HTMLDialogElement =>
  element.shadowRoot!.querySelector('dialog')!;

/** Helper for tests: emit keydown. */
export const emitKeydown = (
  element: WarLightbox,
  key: string,
  init: KeyboardEventInit = {},
) =>
  getDialog(element).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
