import { featureModule } from '../../base/features.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import { getGridSystemHost } from './grid-system-host.js';
import { GridSystemBaseApi } from './grid-system-base-api.js';

type InteractionFeature = typeof import('./features/interaction.js');

/** Keyboard, pointer, focus and tooltip handling of the grid system; the handlers live in the lazy `interaction` feature. */
export abstract class GridSystemBaseInteraction extends GridSystemBaseApi {
  /** The tooltip text of the hovered or focused cell. */
  protected tipText = '';

  /** Passes a grid event to the interaction feature, loading it on first use. */
  private readonly handleInteraction = (event: Event): void => {
    if (event.type === 'keydown' && !featureModule<InteractionFeature>(this, 'interaction') && /^(Arrow|Home$|End$)/.test((event as KeyboardEvent).key)) {
      if (getGridSystemHost(this).cells().some((cell) => cell.contains(event.target as Node))) event.preventDefault();
    }
    handleFeatureCall<InteractionFeature>(this, 'interaction', (feature) => feature.handleEvent(this as never, event));
  };
}
