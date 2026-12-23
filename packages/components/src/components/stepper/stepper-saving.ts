/** Entry points of saving and restoring; the work loads with `persist-key`. */
import { loadFeature } from '../../base/features.js';
import { isStepperServerSide } from './stepper-shared.js';
import { getStepperHost } from './stepper-host.js';
import type * as Persistence from './features/persistence.js';

/** Saves the progress under `persistKey`. */
export async function handleStepperSave(this: object): Promise<void> {
  const host = getStepperHost(this);
  if (!host.persistKey || !host.ready || host.offered || host.restoring) return;
  const persistence = await loadFeature<typeof Persistence>(host, 'persistence');
  await persistence?.setSavedSnapshot(host);
}

/** Restores the saved progress, or offers it when `resume` asks. */
export async function handleStepperRestore(this: object): Promise<void> {
  const host = getStepperHost(this);
  if (!host.persistKey || isStepperServerSide()) return;
  const interaction = host.interactionVersion;
  host.restoring = true;
  host.requestUpdate();
  try {
    const persistence = await loadFeature<typeof Persistence>(host, 'persistence');
    await persistence?.handleSavedSnapshot(host, interaction);
  } finally {
    host.restoring = false;
    host.requestUpdate();
  }
}
