import type {
  WarEmptyState,
  WarEmptyStateActionDetail,
  WarEmptyStateBinding,
} from './war-empty-state.js';

/** Applies a public model and waits for the empty-state view to settle. */
export async function setEmptyStateData(
  element: WarEmptyState,
  model: WarEmptyStateBinding,
): Promise<void> {
  element.autoShow = true;
  element.items = model.items;
  element.filtered = model.filtered ?? false;
  element.state = model.state;
  await element.updateComplete;
}

/** Activates a consumer-provided control and returns its public action result. */
export function interactWithEmptyState(
  element: WarEmptyState,
  control: HTMLElement,
) {
  let detail: WarEmptyStateActionDetail | undefined;
  const capture = (event: HTMLElementEventMap['war-action']) => {
    detail = event.detail;
  };
  element.addEventListener('war-action', capture);
  try {
    control.click();
    return detail;
  } finally {
    element.removeEventListener('war-action', capture);
  }
}
