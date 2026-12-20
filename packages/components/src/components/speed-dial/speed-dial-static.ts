const escape = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** Server markup: a native button of the same size until the element upgrades. */
export function renderStaticWarSpeedDial(options: {
  label: string;
  icon?: string;
}): string {
  const label = escape(options.label);
  const icon = escape(options.icon ?? '+');
  return `<war-speed-dial label="${label}" icon="${icon}"><button slot="fallback" type="button" aria-label="${label}">${icon}</button></war-speed-dial>`;
}
