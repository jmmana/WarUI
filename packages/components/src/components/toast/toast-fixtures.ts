import { createToaster, type WarToastOptions } from './toast-store.js';

export interface WarToastFixture {
  /** Used in snapshot names: `toast-<id>-<theme>-<dir>`. */
  id: string;
  message: string;
  options: WarToastOptions;
}

/** Stable examples for visual regression: every type, variant and layout once. */
export const toastVisualFixtures: readonly WarToastFixture[] = [
  ...(
    ['neutral', 'info', 'success', 'warning', 'error', 'loading'] as const
  ).map((type) => ({
    id: `type-${type}`,
    message: `${type} toast`,
    options: { type, description: 'Supporting text' },
  })),
  ...(['filled', 'subtle', 'outlined'] as const).map((variant) => ({
    id: `variant-${variant}`,
    message: `${variant} variant`,
    options: { variant },
  })),
  {
    id: 'action',
    message: 'Item deleted',
    options: { action: { id: 'undo', label: 'Undo' } },
  },
  { id: 'progress', message: 'Uploading', options: { progressValue: 60 } },
  {
    id: 'long-text',
    message: 'A long message that wraps onto several lines to show clamping',
    options: { lines: 2, expandable: true },
  },
];

/** Snapshot file name: stable, lowercase, no spaces. */
export function fixtureSnapshotName(
  fixture: WarToastFixture,
  theme: string,
  dir: 'ltr' | 'rtl',
): string {
  return `toast-${fixture.id}-${theme}-${dir}`.toLowerCase();
}

/** Renders one fixture into a host element with no animation and no auto-dismiss. */
export async function renderToastFixture(
  host: HTMLElement,
  fixture: WarToastFixture,
  view: { theme?: string; dir?: 'ltr' | 'rtl' } = {},
): Promise<HTMLElement> {
  const id = `fixture-${fixture.id}`;
  const store = createToaster({
    id,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
    testMode: { animations: 'none', reducedMotion: true },
  });
  const region = host.ownerDocument.createElement('war-toaster');
  region.setAttribute('toaster-id', id);
  if (view.theme) region.setAttribute('theme', view.theme);
  if (view.dir) region.setAttribute('dir', view.dir);
  host.append(region);
  store.show(fixture.message, { duration: 0, ...fixture.options });
  await (region as unknown as { updateComplete?: Promise<unknown> })
    .updateComplete;
  return region;
}
