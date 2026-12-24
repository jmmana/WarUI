/** One tab stop for the buttons of the toolbar, and arrows between them. */
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';

const getButtons = (bar: Element): HTMLButtonElement[] =>
  [...bar.querySelectorAll('button')].filter((button) => !button.disabled);

/** Leaves one enabled button in the tab order. */
export function updateTabStop(bar: Element, chosen?: HTMLButtonElement): void {
  const buttons = getButtons(bar);
  const stop =
    chosen ?? buttons.find((button) => button.tabIndex === 0) ?? buttons[0];
  for (const button of bar.querySelectorAll('button'))
    button.tabIndex = button === stop ? 0 : -1;
}

/** Left, Right, Home and End move along the buttons. */
export function handleToolbarKey(event: KeyboardEvent, rtl: boolean): void {
  if (!/^(ArrowLeft|ArrowRight|Home|End)$/.test(event.key)) return;
  const bar = event.currentTarget as Element;
  const buttons = getButtons(bar);
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  const next =
    buttons[
      nextRovingIndex(index, event.key, {
        count: buttons.length,
        columns: buttons.length,
        wrap: true,
        rtl,
        isEnabled: () => true,
      })
    ];
  if (!next) return;
  event.preventDefault();
  updateTabStop(bar, next);
  next.focus();
}
