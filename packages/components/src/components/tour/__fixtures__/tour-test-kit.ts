import type { WarTour } from '../war-tour.js';

/** Helper for tests: create settle delay. */
export const createSettleDelay = () =>
  new Promise((done) => setTimeout(done, 15));

/** Helper for tests: create tour. */
export async function createTour(
  props: Partial<WarTour> = {},
): Promise<WarTour> {
  const element = document.createElement('war-tour');
  element.steps = [
    { id: 'a', title: 'First', text: 'Hello **bold**' },
    { id: 'b', title: 'Second', text: 'Two' },
    { id: 'c', title: 'Third', text: 'Three' },
  ];
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

/** Helper for tests: get root. */
export const getRoot = (tour: WarTour) => tour.shadowRoot!;
/** Helper for tests: get card. */
export const getCard = (tour: WarTour) =>
  getRoot(tour).querySelector<HTMLElement>('[role="dialog"]');
/** Helper for tests: get button. */
export const getButton = (tour: WarTour, text: string) =>
  Array.from(getRoot(tour).querySelectorAll<HTMLButtonElement>('button')).find(
    (b) => b.textContent.includes(text),
  );
/** Helper for tests: emit keydown. */
export const emitKeydown = async (tour: WarTour, key: string) => {
  getCard(tour)!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await createSettleDelay();
};
