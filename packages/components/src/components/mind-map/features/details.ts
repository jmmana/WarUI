/**
 * The panel of the selected topic: note, link, icon and colour (loaded when it
 * is first opened).
 */
import type { MindMapBase } from '../mind-map-base.js';
import { updateReveal } from '../view-actions.js';

export { detailsStyles as styles } from '../details-styles.js';
export { renderDetails as render } from '../details-view.js';

/** Selects the topic the panel is about and moves the focus into it. */
export async function handlePanel(host: MindMapBase): Promise<void> {
  host.select(host.selectedIds[0] ?? host.root.id);
  host.requestUpdate();
  await host.updateComplete;
  focusPanel(host);
}

/** Moves the focus into the panel and keeps the topic out from under it. */
function focusPanel(host: MindMapBase): void {
  const root = host.shadowRoot!;
  const panel = root.querySelector<HTMLElement>('.details');
  const view = root.querySelector<HTMLElement>('.viewport');
  const [id] = host.selectedIds;
  if (!panel || !view || !id) return;
  panel.querySelector('textarea')!.focus({ preventScroll: true });
  const covered = panel.getBoundingClientRect();
  const all = view.getBoundingClientRect();
  const isSheet = covered.width >= all.width - 1;
  updateReveal(host.canvas, id, {
    left: !isSheet && covered.left <= all.left + 1 ? covered.width : 0,
    right: !isSheet && covered.left > all.left + 1 ? covered.width : 0,
    bottom: isSheet ? covered.height : 0,
  });
}
