/** Where the keys move inside the toolbar, and which buttons do not fit. */

/** The visible buttons of the bar, or the buttons of the open menu. */
export function getToolbarButtons(
  root: ParentNode,
  inMenu: boolean,
): HTMLButtonElement[] {
  const selector = inMenu ? '.toolbar-menu button' : '.toolbar button';
  return [...root.querySelectorAll<HTMLButtonElement>(selector)].filter(
    (button) => !button.hidden,
  );
}

/** The button an arrow, Home or End key moves to; undefined for other keys. */
export function getNextButton(
  buttons: readonly HTMLButtonElement[],
  from: HTMLButtonElement,
  key: string,
  options: { isRtl: boolean; isLooping: boolean; isVertical: boolean },
): HTMLButtonElement | undefined {
  const [forward, back] = options.isVertical
    ? ['ArrowDown', 'ArrowUp']
    : options.isRtl
      ? ['ArrowLeft', 'ArrowRight']
      : ['ArrowRight', 'ArrowLeft'];
  const at = buttons.indexOf(from);
  let next: number;
  if (key === 'Home') next = 0;
  else if (key === 'End') next = buttons.length - 1;
  else if (key === forward) next = at + 1;
  else if (key === back) next = at - 1;
  else return undefined;
  return buttons[
    options.isLooping
      ? (next + buttons.length) % buttons.length
      : Math.min(buttons.length - 1, Math.max(0, next))
  ];
}

/** The ids of the buttons that do not fit in the width, keeping room for More. */
export function getOverflowIds(toolbar: HTMLElement): string[] {
  const buttons = [
    ...toolbar.querySelectorAll<HTMLButtonElement>('button:not(.more)'),
  ];
  // Everything shows while it is measured, separators included.
  const parts = [
    ...toolbar.querySelectorAll<HTMLElement>('button:not(.more), .separator'),
  ];
  const hidden = parts.map((part) => part.hidden);
  for (const part of parts) part.hidden = false;
  // More comes last, so it moves nothing; hiding it would drop its focus.
  const bar = toolbar.getBoundingClientRect();
  const isRtl = getComputedStyle(toolbar).direction === 'rtl';
  const getEnd = (button: HTMLElement): number => {
    const box = button.getBoundingClientRect();
    return isRtl ? bar.right - box.left : box.right - bar.left;
  };
  const isFull = buttons.some((button) => getEnd(button) > bar.width);
  const room = bar.width - (buttons[0]?.offsetWidth ?? 0) - 8;
  const out = isFull ? buttons.filter((button) => getEnd(button) > room) : [];
  parts.forEach((part, i) => (part.hidden = hidden[i]!));
  return out.map((button) => button.dataset['command']!);
}
