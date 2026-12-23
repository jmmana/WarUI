/** Puts the keyboard focus on a step, on the canvas or in the outline. */
export type Canvas = HTMLElement & {
  ensureVisible(id: string): void;
  updateComplete: Promise<unknown>;
};

/** Brings the step `id` of the designer into view and focuses it. */
export function focusDrawnStep(designer: ParentNode, id: string): void {
  const canvas = designer.querySelector<Canvas>('war-diagram');
  canvas?.ensureVisible(id);
  const root = canvas?.shadowRoot ?? designer;
  const selector = canvas ? '.diagram-node' : '.outline-step';
  const found = [...root.querySelectorAll<HTMLElement>(selector)].find(
    (node) => (node.dataset.nodeId ?? node.dataset.step) === id,
  );
  found?.focus();
}
