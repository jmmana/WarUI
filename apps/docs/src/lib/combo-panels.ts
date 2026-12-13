import type { WarComboBox } from '@warlockcode/warui';

/** A read-only `<output>` that shows `read(box)` as JSON after each of the given events. */
export function livePanel(
  doc: Document,
  box: WarComboBox,
  events: readonly string[],
  read: (box: WarComboBox) => unknown,
): HTMLElement {
  const out = doc.createElement('output');
  out.setAttribute('data-panel', '');
  const show = () => {
    out.textContent = JSON.stringify(read(box));
  };
  for (const type of events) box.addEventListener(type, show);
  show();
  return out;
}
