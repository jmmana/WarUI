/** Saving and restoring the progress under `persist-key`. */
import type { WarStepperSnapshot } from '../stepper-model.js';
import type { StepperHost } from '../stepper-host.js';

/** The protected helpers of the element that saving uses. */
type Toolkit = {
  send(name: string, detail: unknown): void;
  speak(message: string): void;
};

const getToolkit = (host: StepperHost): Toolkit => host as unknown as Toolkit;

/** Writes the current snapshot and reports it. */
export async function setSavedSnapshot(host: StepperHost): Promise<void> {
  try {
    const snapshot = host.getSnapshot();
    await host.area?.set(host.persistKey, JSON.stringify(snapshot));
    getToolkit(host).send('save', { at: snapshot.at });
  } catch (error) {
    getToolkit(host).send('error', { code: 'storage', message: String(error) });
  }
}

/** Reads the saved snapshot and restores or offers it, unless the user already moved. */
export async function handleSavedSnapshot(host: StepperHost, interaction: number): Promise<void> {
  try {
    const raw = await host.area?.get(host.persistKey);
    if (!raw || interaction !== host.interactionVersion || !host.isConnected)
      return;
    const snapshot = JSON.parse(raw) as WarStepperSnapshot;
    if (
      host.resume === 'ask' ||
      host.persistence?.restorePlaceholder === 'prompt'
    ) {
      host.offered = snapshot;
      return;
    }
    const url = host.route?.read();
    const urlIndex = url ? host.indexOf(url) : -1;
    const restored = host.restore(snapshot);
    if (urlIndex >= 0) host.activeStep = urlIndex;
    if (!restored) return;
    host.writeUrl('replace');
    getToolkit(host).send('persist-restore', { active: host.current?.id });
    getToolkit(host).speak(host.name(host.activeStep));
  } catch (error) {
    getToolkit(host).send('error', { code: 'storage', message: String(error) });
  }
}
