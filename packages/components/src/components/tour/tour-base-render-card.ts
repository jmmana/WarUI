import { type WarTourStep } from './tour-model.js';
import type { TemplateResult } from 'lit';
import { WarTourBaseRender } from './tour-base-render.js';

/** Card rendering of the tour: the markup is in the `card` feature. */
export abstract class WarTourBaseRenderCard extends WarTourBaseRender {
  private renderCard(step: WarTourStep): TemplateResult {
    return this.renderFeature('card', step) as TemplateResult;
  }
}
