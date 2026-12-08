export interface WarButtonClasses {
  root?: string;
  label?: string;
  startIcon?: string;
  endIcon?: string;
  spinner?: string;
}

const PART_SELECTORS: Record<keyof WarButtonClasses, string> = {
  root: '[part="base"]',
  label: '[part="label"]',
  startIcon: '[part="start"]',
  endIcon: '[part="end"]',
  spinner: '[part="spinner"]',
};

const tokens = (value: string | undefined) =>
  (value ?? '').split(/\s+/u).filter(Boolean);

/** Merges consumer classes onto the internal parts without touching library ones. */
export function applyPartClasses(
  root: ShadowRoot,
  next: WarButtonClasses | undefined,
  previous: WarButtonClasses | undefined,
): void {
  for (const slot of Object.keys(
    PART_SELECTORS,
  ) as (keyof WarButtonClasses)[]) {
    const node = root.querySelector(PART_SELECTORS[slot]);
    if (!node) continue;
    node.classList.remove(...tokens(previous?.[slot]));
    node.classList.add(...tokens(next?.[slot]));
  }
}
