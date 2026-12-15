import type { WarDataView } from "../war-data-view.js";

export function warn(host: WarDataView): void {
  const header =
    host.renderRoot.querySelector<HTMLElement>('[part="header"]');
  const footer =
    host.renderRoot.querySelector<HTMLElement>('[part="footer"]');
  const needed = (header?.offsetHeight ?? 0) + (footer?.offsetHeight ?? 0);
  if (needed && host.clientHeight && host.clientHeight < needed)
    console.warn(
      'WarDataView: container is shorter than sticky header plus footer',
    );
}
