import { createToaster, type WarToastOptions } from './toast-store.js';

/** The part of axe-core this helper uses; pass the real `axe`. */
export interface AxeLike {
  run(
    context: Element,
    options?: { rules?: Record<string, { enabled: boolean }> },
  ): Promise<{ violations: { id: string; help: string; nodes: unknown[] }[] }>;
}

export interface WarToastAxeOptions {
  /** Rule ids that may be skipped, with the reason. */
  allowlist?: Record<string, string>;
  /** Scenarios to check; defaults to the matrix below. */
  scenarios?: readonly WarToastAxeScenario[];
}

export interface WarToastAxeScenario {
  name: string;
  message: string;
  options: WarToastOptions;
}

/** Types, actions, input and expandable text: the shapes that carry different markup. */
export const axeScenarios: readonly WarToastAxeScenario[] = [
  { name: 'info', message: 'Heads up', options: { type: 'info' } },
  { name: 'error', message: 'Failed', options: { type: 'error' } },
  {
    name: 'success-description',
    message: 'Saved',
    options: { type: 'success', description: 'All files' },
  },
  {
    name: 'action',
    message: 'Deleted',
    options: { action: { id: 'undo', label: 'Undo' } },
  },
  {
    name: 'input',
    message: 'Reply',
    options: { input: { label: 'Reply', onSubmit: () => undefined } },
  },
  { name: 'progress', message: 'Uploading', options: { progressValue: 40 } },
];

export interface WarToastAxeResult {
  scenario: string;
  violations: { id: string; help: string; nodes: number }[];
}

/** Mounts a toaster, shows each scenario and runs axe over the region. */
export async function runToastAxe(
  axe: AxeLike,
  host: HTMLElement,
  options: WarToastAxeOptions = {},
): Promise<WarToastAxeResult[]> {
  const doc = host.ownerDocument;
  const allow = options.allowlist ?? {};
  const results: WarToastAxeResult[] = [];
  for (const scenario of options.scenarios ?? axeScenarios) {
    const id = `axe-${scenario.name}`;
    const store = createToaster({
      id,
      bufferBeforeMount: false,
      enterDuration: 0,
      exitDuration: 0,
    });
    const region = doc.createElement('war-toaster');
    region.setAttribute('toaster-id', id);
    host.append(region);
    store.show(scenario.message, { duration: 0, ...scenario.options });
    await (region as unknown as { updateComplete?: Promise<unknown> })
      .updateComplete;
    const { violations } = await axe.run(region);
    results.push({
      scenario: scenario.name,
      violations: violations
        .filter((v) => !(v.id in allow))
        .map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.length })),
    });
    region.remove();
    store.destroy();
  }
  return results;
}
