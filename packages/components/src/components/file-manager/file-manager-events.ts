/** Keeps an event of an inner component inside the manager. */
export const handleInnerEvent = (event: Event): void => {
  event.stopPropagation();
};
