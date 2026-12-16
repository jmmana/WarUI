import type { WarButton, WarButtonDevWarning } from '../../components/button/war-button.js';
import { isButtonDevelopment } from './is-button-development.js';
import type * as Development from '../../components/button/features/development.js';
import { featureModule, loadFeature } from '../../base/features.js';

/**
 * Emits a development warning through the development feature, loading it
 * first when needed; `signature` emits it once per host. Nothing in production.
 */
export function emitDevWarning(
  host: WarButton,
  warning: WarButtonDevWarning,
  signature?: string,
): void {
  if (!isButtonDevelopment(host)) return;
  const emit = (module: typeof Development | undefined) =>
    module?.emitWarning(host, warning, signature);
  const loaded = featureModule<typeof Development>(host, 'development');
  if (loaded) emit(loaded);
  else void loadFeature<typeof Development>(host, 'development').then(emit);
}
