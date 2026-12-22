/** Keyboard movement inside a chart legend; shared with the chart base. */

/** Arrow keys, Home and End move between the entry buttons. */
export function handleLegendKey(event: KeyboardEvent): void {
  const root = (event.currentTarget as Element).querySelectorAll<HTMLElement>(
    'li > button',
  );
  const buttons = [...root];
  const at = buttons.indexOf(event.target as HTMLElement);
  const rtl = (event.currentTarget as Element).matches(':dir(rtl)');
  const step = {
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
    ArrowDown: 1,
    ArrowUp: -1,
  }[event.key];
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? buttons.length - 1
        : step === undefined
          ? -1
          : (at + step + buttons.length) % buttons.length;
  if (at < 0 || next < 0) return;
  event.preventDefault();
  buttons[next]!.focus();
}
