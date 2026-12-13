import type { WarPopover } from './war-popover.js';

/** Test helpers that use only the public API and accessible names, never internal markup. */
export const popoverTestUtils = {
  /** Sets the data a popover shows and waits for the render. */
  async setData(pop: WarPopover, data: unknown): Promise<void> {
    pop.data = data;
    await pop.updateComplete;
  },
  /** Opens or closes the popover and waits until it has rendered. */
  async interact(
    pop: WarPopover,
    action: 'open' | 'close' | 'toggle',
  ): Promise<void> {
    if (action === 'open') await pop.show('api');
    else if (action === 'close') await pop.hide('api');
    else await pop.toggle('api');
    await pop.updateComplete;
  },
  /** Chooses an item by its visible name, as a user would. */
  async choose(pop: WarPopover, name: string): Promise<boolean> {
    const button = [
      ...(pop.shadowRoot?.querySelectorAll<HTMLButtonElement>(
        '[part="item"]',
      ) ?? []),
    ].find((node) => node.textContent?.trim() === name);
    if (!button || button.disabled) return false;
    button.click();
    await pop.updateComplete;
    return true;
  },
  /** The text the user can read in the panel. */
  readText(pop: WarPopover): string {
    return (
      pop.shadowRoot
        ?.querySelector('[part="panel"]')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim() ?? ''
    );
  },
  state: (pop: WarPopover) => pop.getState(),
};
