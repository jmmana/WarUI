/** Saving a choice and validating it with the server. */
import type { RadioGroupHost } from '../radio-group-host.js';

/** Executes runAsyncValidator for WarRadioGroup. */
export async function handleAsyncValidator(host: RadioGroupHost): Promise<void> {
  const value = host.value;
  host.asyncError = '';
  if (!host.asyncValidator) return;
  const message = await host.asyncValidator(value).catch((error: unknown) => {
    host.emit('error', { source: 'validator', error });
    return '';
  });
  if (value === host.value) host.asyncError = message;
}

/** Executes save for WarRadioGroup. */
export async function applySaveChoice(host: RadioGroupHost, value: string, previous: string): Promise<void> {
  if (!host.saveChoice) return;
  host.busy = true;
  host.errorState = '';
  host.say(host.text('saving'));
  try {
    await host.saveChoice(value);
  } catch (error) {
    host.errorState = error instanceof Error ? error.message : 'save';
    if (!host.controlled) host.value = previous;
    host.emit('error', { source: 'save', error, value });
  } finally {
    host.busy = false;
  }
}

/** Runs both steps for a choice the user just made. */
export function handleChoiceSave(host: RadioGroupHost, value: string, previous: string): void {
  void handleAsyncValidator(host);
  void applySaveChoice(host, value, previous);
}
